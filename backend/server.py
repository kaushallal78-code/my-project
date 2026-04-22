from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, status
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

from emergentintegrations.llm.chat import LlmChat, UserMessage

from seed_data import SEED_COLLEGES, SEED_CONSULTANTS

# ---------- Setup ----------
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("collegelens")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="CollegeLens API")
api = APIRouter(prefix="/api")

JWT_ALGO = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
LLM_PROVIDER = os.environ.get("LLM_PROVIDER", "anthropic")
LLM_MODEL = os.environ.get("LLM_MODEL", "claude-sonnet-4-5-20250929")


# ---------- Helpers ----------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def get_current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    token = auth[7:] if auth.startswith("Bearer ") else None
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


def clean_doc(doc: dict) -> dict:
    doc.pop("_id", None)
    doc.pop("password_hash", None)
    return doc


# ---------- Models ----------
class RegisterIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    email: EmailStr
    password: str
    grade_level: Optional[str] = None  # e.g. "10th_pass", "12th_pass", "graduate"


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    grade_level: Optional[str] = None
    created_at: str


class CollegeIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    city: str
    state: str
    field: Literal["MCA", "Science", "Engineering", "Commerce", "Arts", "Management"]
    courses: List[str]
    exams_accepted: List[str]
    fees_per_year: int
    total_fees: int
    placement_rate: float
    avg_package_lpa: float
    highest_package_lpa: float
    cutoff_percentile: Optional[float] = None
    established_year: Optional[int] = None
    image_url: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None


class CollegeOut(CollegeIn):
    id: str


class CompareRequest(BaseModel):
    college_ids: List[str]


class FavoriteIn(BaseModel):
    college_id: str


class ChatIn(BaseModel):
    message: str
    session_id: Optional[str] = None


class BookingIn(BaseModel):
    consultant_id: str
    topic: str
    preferred_slot: str  # ISO string
    notes: Optional[str] = ""


class MessageIn(BaseModel):
    booking_id: str
    text: str


# ---------- Auth routes ----------
@api.post("/auth/register")
async def register(body: RegisterIn):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "name": body.name.strip(),
        "email": email,
        "password_hash": hash_password(body.password),
        "role": "user",
        "grade_level": body.grade_level or "unspecified",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(dict(user_doc))
    token = create_access_token(user_id, email, "user")
    return {
        "access_token": token,
        "user": {k: v for k, v in user_doc.items() if k != "password_hash"},
    }


@api.post("/auth/login")
async def login(body: LoginIn):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"], user["role"])
    user = clean_doc(user)
    return {"access_token": token, "user": user}


@api.get("/auth/me")
async def auth_me(user: dict = Depends(get_current_user)):
    return user


# ---------- Colleges ----------
@api.get("/colleges", response_model=List[CollegeOut])
async def list_colleges(
    q: Optional[str] = None,
    city: Optional[str] = None,
    state: Optional[str] = None,
    field: Optional[str] = None,
    exam: Optional[str] = None,
    max_fees: Optional[int] = None,
    min_placement: Optional[float] = None,
    sort: Optional[str] = "placement",
    limit: int = 100,
):
    filt: dict = {}
    if q:
        filt["name"] = {"$regex": q, "$options": "i"}
    if city:
        filt["city"] = {"$regex": f"^{city}$", "$options": "i"}
    if state:
        filt["state"] = {"$regex": f"^{state}$", "$options": "i"}
    if field:
        filt["field"] = field
    if exam:
        filt["exams_accepted"] = {"$in": [exam]}
    if max_fees is not None:
        filt["total_fees"] = {"$lte": max_fees}
    if min_placement is not None:
        filt["placement_rate"] = {"$gte": min_placement}
    sort_key = {"placement": "placement_rate", "fees": "total_fees", "package": "avg_package_lpa"}.get(sort, "placement_rate")
    direction = 1 if sort == "fees" else -1
    cursor = db.colleges.find(filt, {"_id": 0}).sort(sort_key, direction).limit(limit)
    return await cursor.to_list(length=limit)


@api.get("/colleges/filters/meta")
async def filter_meta():
    cities = await db.colleges.distinct("city")
    states = await db.colleges.distinct("state")
    exams = await db.colleges.distinct("exams_accepted")
    fields = await db.colleges.distinct("field")
    return {"cities": sorted(cities), "states": sorted(states), "exams": sorted(exams), "fields": sorted(fields)}


@api.get("/colleges/{college_id}", response_model=CollegeOut)
async def get_college(college_id: str):
    doc = await db.colleges.find_one({"id": college_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="College not found")
    return doc


@api.post("/colleges", response_model=CollegeOut, dependencies=[Depends(require_admin)])
async def create_college(body: CollegeIn):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    await db.colleges.insert_one(dict(doc))
    doc.pop("_id", None)
    return doc


@api.put("/colleges/{college_id}", response_model=CollegeOut, dependencies=[Depends(require_admin)])
async def update_college(college_id: str, body: CollegeIn):
    data = body.model_dump()
    result = await db.colleges.update_one({"id": college_id}, {"$set": data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="College not found")
    doc = await db.colleges.find_one({"id": college_id}, {"_id": 0})
    return doc


@api.delete("/colleges/{college_id}", dependencies=[Depends(require_admin)])
async def delete_college(college_id: str):
    result = await db.colleges.delete_one({"id": college_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="College not found")
    return {"ok": True}


# ---------- Compare ----------
@api.post("/compare")
async def compare(body: CompareRequest):
    if not body.college_ids:
        raise HTTPException(status_code=400, detail="No colleges selected")
    if len(body.college_ids) > 10:
        raise HTTPException(status_code=400, detail="Cannot compare more than 10 colleges")
    cursor = db.colleges.find({"id": {"$in": body.college_ids}}, {"_id": 0})
    colleges = await cursor.to_list(length=10)
    if len(colleges) != len(body.college_ids):
        raise HTTPException(status_code=404, detail="Some colleges not found")
    fields = {c["field"] for c in colleges}
    if len(fields) > 1:
        raise HTTPException(
            status_code=400,
            detail=f"Cross-field comparison not allowed. Selected fields: {', '.join(fields)}. Please compare colleges of the same field.",
        )
    order = {cid: i for i, cid in enumerate(body.college_ids)}
    colleges.sort(key=lambda c: order[c["id"]])
    return {"field": list(fields)[0], "colleges": colleges}


# ---------- Favorites ----------
@api.get("/favorites")
async def list_favorites(user: dict = Depends(get_current_user)):
    favs = await db.favorites.find({"user_id": user["id"]}, {"_id": 0}).to_list(200)
    if not favs:
        return []
    ids = [f["college_id"] for f in favs]
    colleges = await db.colleges.find({"id": {"$in": ids}}, {"_id": 0}).to_list(200)
    return colleges


@api.post("/favorites")
async def add_favorite(body: FavoriteIn, user: dict = Depends(get_current_user)):
    await db.favorites.update_one(
        {"user_id": user["id"], "college_id": body.college_id},
        {"$set": {"user_id": user["id"], "college_id": body.college_id, "created_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
    )
    return {"ok": True}


@api.delete("/favorites/{college_id}")
async def remove_favorite(college_id: str, user: dict = Depends(get_current_user)):
    await db.favorites.delete_one({"user_id": user["id"], "college_id": college_id})
    return {"ok": True}


# ---------- Consultants ----------
@api.get("/consultants")
async def list_consultants():
    return await db.consultants.find({}, {"_id": 0}).to_list(100)


@api.get("/consultants/{consultant_id}")
async def get_consultant(consultant_id: str):
    doc = await db.consultants.find_one({"id": consultant_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Consultant not found")
    return doc


# ---------- Bookings + Chat with consultant ----------
@api.post("/bookings")
async def create_booking(body: BookingIn, user: dict = Depends(get_current_user)):
    consultant = await db.consultants.find_one({"id": body.consultant_id}, {"_id": 0})
    if not consultant:
        raise HTTPException(status_code=404, detail="Consultant not found")
    booking_id = str(uuid.uuid4())
    doc = {
        "id": booking_id,
        "user_id": user["id"],
        "user_name": user["name"],
        "consultant_id": body.consultant_id,
        "consultant_name": consultant["name"],
        "topic": body.topic,
        "preferred_slot": body.preferred_slot,
        "notes": body.notes or "",
        "status": "confirmed",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.bookings.insert_one(dict(doc))
    # Seed first message from consultant
    await db.consultant_messages.insert_one({
        "id": str(uuid.uuid4()),
        "booking_id": booking_id,
        "sender": "consultant",
        "sender_name": consultant["name"],
        "text": f"Hi {user['name']}! I've received your booking on '{body.topic}'. I'll walk you through stream selection, colleges and career path. Tell me a bit about your interests and favourite subjects to get started.",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    doc.pop("_id", None)
    return doc


@api.get("/bookings")
async def list_my_bookings(user: dict = Depends(get_current_user)):
    return await db.bookings.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)


@api.get("/bookings/{booking_id}/messages")
async def get_booking_messages(booking_id: str, user: dict = Depends(get_current_user)):
    booking = await db.bookings.find_one({"id": booking_id, "user_id": user["id"]}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    msgs = await db.consultant_messages.find({"booking_id": booking_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    return {"booking": booking, "messages": msgs}


@api.post("/bookings/messages")
async def send_booking_message(body: MessageIn, user: dict = Depends(get_current_user)):
    booking = await db.bookings.find_one({"id": body.booking_id, "user_id": user["id"]}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    msg = {
        "id": str(uuid.uuid4()),
        "booking_id": body.booking_id,
        "sender": "user",
        "sender_name": user["name"],
        "text": body.text,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.consultant_messages.insert_one(dict(msg))
    msg.pop("_id", None)

    # Auto-reply from consultant using LLM (career guidance context)
    try:
        consultant = await db.consultants.find_one({"id": booking["consultant_id"]}, {"_id": 0})
        system = (
            f"You are {consultant['name']}, an expert Indian career consultant specialising in {', '.join(consultant.get('expertise', []))}. "
            "You are chatting with a student (often a 10th-pass student confused about streams). "
            "Provide warm, structured guidance covering: stream selection (Science/Commerce/Arts), 11th-12th path, entrance exams, "
            "degree colleges based on budget and location (Indian context), postgraduate options, and job prospects. "
            "Be concise (<=150 words), actionable, and empathetic."
        )
        chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=f"booking-{body.booking_id}", system_message=system).with_model(LLM_PROVIDER, LLM_MODEL)
        # Provide brief context of user's booking topic + notes
        reply = await chat.send_message(UserMessage(text=f"Student booking topic: {booking['topic']}. Student notes: {booking.get('notes','')}. Latest message from student: {body.text}"))
        reply_msg = {
            "id": str(uuid.uuid4()),
            "booking_id": body.booking_id,
            "sender": "consultant",
            "sender_name": consultant["name"],
            "text": reply,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.consultant_messages.insert_one(dict(reply_msg))
        reply_msg.pop("_id", None)
        return {"user_message": msg, "consultant_reply": reply_msg}
    except Exception as e:
        logger.exception("Consultant reply failed")
        return {"user_message": msg, "consultant_reply": None, "error": str(e)}


# ---------- AI Chatbot advisor ----------
@api.post("/chat/advisor")
async def chat_advisor(body: ChatIn, request: Request):
    # Optional auth — works for guests too
    user = None
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        try:
            payload = jwt.decode(auth[7:], JWT_SECRET, algorithms=[JWT_ALGO])
            user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        except Exception:
            user = None

    session_id = body.session_id or str(uuid.uuid4())

    # Fetch a short catalogue summary for grounding
    sample = await db.colleges.find({}, {"_id": 0, "name": 1, "city": 1, "field": 1, "total_fees": 1, "placement_rate": 1, "exams_accepted": 1}).limit(40).to_list(40)
    catalog = "\n".join(
        f"- {c['name']} ({c['city']}, {c['field']}) — Total fees ₹{c['total_fees']}, Placement {c['placement_rate']*100:.0f}%, Exams: {', '.join(c['exams_accepted'])}"
        for c in sample
    )

    system = (
        "You are CollegeLens Advisor, a friendly and highly knowledgeable college-discovery assistant for Indian students. "
        "Always open with or confirm the criteria: target course (e.g. MCA), expected entrance score, budget (INR), preferred city/state. "
        "Recommend Top 3-5 colleges split as Safe / Target / Ambitious with a one-line reason each. "
        "Use ONLY colleges from the provided catalog when suggesting specific names. If no suitable match exists, say so clearly. "
        "If the student is in 10th, first help them pick a stream (Science/Commerce/Arts) based on their interests before college suggestions. "
        "Keep responses under 180 words, use short paragraphs and bullet points.\n\n"
        f"CATALOG:\n{catalog}"
    )

    chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=session_id, system_message=system).with_model(LLM_PROVIDER, LLM_MODEL)
    try:
        reply = await chat.send_message(UserMessage(text=body.message))
    except Exception as e:
        logger.exception("Advisor chat failed")
        raise HTTPException(status_code=500, detail=f"Advisor temporarily unavailable: {e}")

    # Persist history
    now = datetime.now(timezone.utc).isoformat()
    await db.advisor_messages.insert_many([
        {"id": str(uuid.uuid4()), "session_id": session_id, "user_id": user["id"] if user else None, "sender": "user", "text": body.message, "created_at": now},
        {"id": str(uuid.uuid4()), "session_id": session_id, "user_id": user["id"] if user else None, "sender": "advisor", "text": reply, "created_at": now},
    ])
    return {"session_id": session_id, "reply": reply}


@api.get("/chat/advisor/history/{session_id}")
async def advisor_history(session_id: str):
    msgs = await db.advisor_messages.find({"session_id": session_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    return msgs


# ---------- Health ----------
@api.get("/")
async def root():
    return {"service": "CollegeLens API", "status": "ok"}


# ---------- Startup ----------
@app.on_event("startup")
async def startup_event():
    # Indexes
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.colleges.create_index("id", unique=True)
    await db.consultants.create_index("id", unique=True)
    await db.favorites.create_index([("user_id", 1), ("college_id", 1)], unique=True)

    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@collegelens.in").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing_admin = await db.users.find_one({"email": admin_email})
    if not existing_admin:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "CollegeLens Admin",
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "grade_level": "staff",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info(f"Seeded admin: {admin_email}")
    else:
        # keep password in sync
        if not verify_password(admin_password, existing_admin["password_hash"]):
            await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password), "role": "admin"}})

    # Seed colleges
    count = await db.colleges.count_documents({})
    if count < len(SEED_COLLEGES):
        for c in SEED_COLLEGES:
            await db.colleges.update_one({"id": c["id"]}, {"$set": c}, upsert=True)
        logger.info(f"Seeded {len(SEED_COLLEGES)} colleges")

    # Seed consultants
    ccount = await db.consultants.count_documents({})
    if ccount < len(SEED_CONSULTANTS):
        for c in SEED_CONSULTANTS:
            await db.consultants.update_one({"id": c["id"]}, {"$set": c}, upsert=True)
        logger.info(f"Seeded {len(SEED_CONSULTANTS)} consultants")


@app.on_event("shutdown")
async def shutdown_event():
    client.close()


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
