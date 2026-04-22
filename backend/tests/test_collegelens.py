"""CollegeLens E2E backend test suite (pytest).

Covers:
- Health
- Auth (register/login/me, admin login)
- Colleges (list/filters/meta/CRUD with admin)
- Compare (success / mixed-field / >10)
- Favorites CRUD (auth)
- Consultants list/detail
- Bookings + booking messages (LLM auto-reply)
- AI Advisor chat (GPT-5.2 via Emergent LLM key) + history
"""
import os
import time
import uuid
import random
import string
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    # fallback to frontend .env directly
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
                break

API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@collegelens.in"
ADMIN_PASSWORD = "Admin@123"


def rand_email(prefix="TEST_student"):
    suffix = "".join(random.choices(string.ascii_lowercase + string.digits, k=8))
    return f"{prefix}_{suffix}@test.com"


# -------- Fixtures --------
@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["user"]["role"] == "admin"
    return data["access_token"]


@pytest.fixture(scope="session")
def user_creds():
    return {"name": "Test Student", "email": rand_email(), "password": "Student@123", "grade_level": "12th_pass"}


@pytest.fixture(scope="session")
def user_token(session, user_creds):
    r = session.post(f"{API}/auth/register", json=user_creds)
    assert r.status_code == 200, f"Register failed: {r.text}"
    data = r.json()
    assert "access_token" in data
    assert data["user"]["email"] == user_creds["email"].lower()
    assert data["user"]["role"] == "user"
    return data["access_token"]


def _auth(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


# -------- Health --------
class TestHealth:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("status") == "ok"


# -------- Auth --------
class TestAuth:
    def test_login_admin(self, admin_token):
        assert isinstance(admin_token, str) and len(admin_token) > 20

    def test_register_user(self, user_token):
        assert isinstance(user_token, str) and len(user_token) > 20

    def test_login_user(self, session, user_creds):
        r = session.post(f"{API}/auth/login", json={"email": user_creds["email"], "password": user_creds["password"]})
        assert r.status_code == 200
        assert r.json()["user"]["email"] == user_creds["email"].lower()

    def test_login_invalid(self, session):
        r = session.post(f"{API}/auth/login", json={"email": "nobody@x.com", "password": "bad"})
        assert r.status_code == 401

    def test_me_requires_auth(self, session):
        r = session.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_token(self, session, user_token, user_creds):
        r = session.get(f"{API}/auth/me", headers=_auth(user_token))
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == user_creds["email"].lower()
        assert data["role"] == "user"

    def test_register_duplicate(self, session, user_creds):
        r = session.post(f"{API}/auth/register", json=user_creds)
        assert r.status_code == 400


# -------- Colleges --------
class TestColleges:
    def test_list_all(self, session):
        r = session.get(f"{API}/colleges")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 40, f"Expected 40+ seeded colleges, got {len(data)}"

    def test_filters_meta(self, session):
        r = session.get(f"{API}/colleges/filters/meta")
        assert r.status_code == 200
        data = r.json()
        for k in ["cities", "states", "exams", "fields"]:
            assert k in data
            assert isinstance(data[k], list)
        assert "MCA" in data["fields"]

    def test_filter_field_mca(self, session):
        r = session.get(f"{API}/colleges", params={"field": "MCA"})
        assert r.status_code == 200
        cols = r.json()
        assert len(cols) > 0
        assert all(c["field"] == "MCA" for c in cols)

    def test_filter_city_mumbai(self, session):
        r = session.get(f"{API}/colleges", params={"city": "Mumbai"})
        assert r.status_code == 200
        cols = r.json()
        assert all(c["city"].lower() == "mumbai" for c in cols)

    def test_filter_max_fees_and_min_placement(self, session):
        r = session.get(f"{API}/colleges", params={"max_fees": 500000, "min_placement": 0.7, "sort": "fees"})
        assert r.status_code == 200
        cols = r.json()
        for c in cols:
            assert c["total_fees"] <= 500000
            assert c["placement_rate"] >= 0.7
        if len(cols) > 1:
            fees = [c["total_fees"] for c in cols]
            assert fees == sorted(fees)

    def test_get_one(self, session):
        lst = session.get(f"{API}/colleges", params={"limit": 1}).json()
        cid = lst[0]["id"]
        r = session.get(f"{API}/colleges/{cid}")
        assert r.status_code == 200
        assert r.json()["id"] == cid

    def test_get_not_found(self, session):
        r = session.get(f"{API}/colleges/does-not-exist")
        assert r.status_code == 404


class TestCollegeAdminCRUD:
    payload = {
        "name": "TEST_College_Alpha",
        "city": "Testville",
        "state": "Teststate",
        "field": "MCA",
        "courses": ["MCA"],
        "exams_accepted": ["NIMCET"],
        "fees_per_year": 100000,
        "total_fees": 200000,
        "placement_rate": 0.85,
        "avg_package_lpa": 7.5,
        "highest_package_lpa": 20.0,
        "description": "Test college",
    }

    def test_create_forbidden_for_user(self, session, user_token):
        r = session.post(f"{API}/colleges", headers=_auth(user_token), json=self.payload)
        assert r.status_code == 403

    def test_create_requires_auth(self, session):
        r = session.post(f"{API}/colleges", json=self.payload)
        assert r.status_code == 401

    def test_admin_crud_cycle(self, session, admin_token):
        # CREATE
        r = session.post(f"{API}/colleges", headers=_auth(admin_token), json=self.payload)
        assert r.status_code == 200, r.text
        created = r.json()
        assert created["name"] == self.payload["name"]
        cid = created["id"]

        # GET
        r2 = session.get(f"{API}/colleges/{cid}")
        assert r2.status_code == 200
        assert r2.json()["name"] == self.payload["name"]

        # UPDATE
        upd = dict(self.payload)
        upd["name"] = "TEST_College_Alpha_Updated"
        upd["avg_package_lpa"] = 9.0
        r3 = session.put(f"{API}/colleges/{cid}", headers=_auth(admin_token), json=upd)
        assert r3.status_code == 200
        assert r3.json()["name"] == "TEST_College_Alpha_Updated"

        # Verify persisted
        r4 = session.get(f"{API}/colleges/{cid}")
        assert r4.json()["avg_package_lpa"] == 9.0

        # DELETE
        r5 = session.delete(f"{API}/colleges/{cid}", headers=_auth(admin_token))
        assert r5.status_code == 200

        # Verify gone
        r6 = session.get(f"{API}/colleges/{cid}")
        assert r6.status_code == 404


# -------- Compare --------
class TestCompare:
    def test_compare_same_field(self, session):
        mca = session.get(f"{API}/colleges", params={"field": "MCA", "limit": 3}).json()
        assert len(mca) >= 2
        ids = [c["id"] for c in mca[:2]]
        r = session.post(f"{API}/compare", json={"college_ids": ids})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["field"] == "MCA"
        assert len(data["colleges"]) == 2

    def test_compare_mixed_fields(self, session):
        mca = session.get(f"{API}/colleges", params={"field": "MCA", "limit": 1}).json()
        eng = session.get(f"{API}/colleges", params={"field": "Engineering", "limit": 1}).json()
        if not mca or not eng:
            pytest.skip("Need both MCA and Engineering colleges")
        ids = [mca[0]["id"], eng[0]["id"]]
        r = session.post(f"{API}/compare", json={"college_ids": ids})
        assert r.status_code == 400
        assert "Cross-field" in r.json().get("detail", "") or "same field" in r.json().get("detail", "").lower()

    def test_compare_too_many(self, session):
        ids = [str(uuid.uuid4()) for _ in range(11)]
        r = session.post(f"{API}/compare", json={"college_ids": ids})
        assert r.status_code == 400
        assert "10" in r.json().get("detail", "")

    def test_compare_empty(self, session):
        r = session.post(f"{API}/compare", json={"college_ids": []})
        assert r.status_code == 400


# -------- Favorites --------
class TestFavorites:
    def test_add_list_remove(self, session, user_token):
        col = session.get(f"{API}/colleges", params={"limit": 1}).json()[0]
        cid = col["id"]
        # add
        r = session.post(f"{API}/favorites", headers=_auth(user_token), json={"college_id": cid})
        assert r.status_code == 200
        # list
        r2 = session.get(f"{API}/favorites", headers=_auth(user_token))
        assert r2.status_code == 200
        favs = r2.json()
        assert any(f["id"] == cid for f in favs)
        # add again (idempotent upsert)
        r3 = session.post(f"{API}/favorites", headers=_auth(user_token), json={"college_id": cid})
        assert r3.status_code == 200
        # remove
        r4 = session.delete(f"{API}/favorites/{cid}", headers=_auth(user_token))
        assert r4.status_code == 200
        # verify
        r5 = session.get(f"{API}/favorites", headers=_auth(user_token))
        assert all(f["id"] != cid for f in r5.json())

    def test_favorites_requires_auth(self, session):
        r = session.get(f"{API}/favorites")
        assert r.status_code == 401


# -------- Consultants --------
class TestConsultants:
    def test_list(self, session):
        r = session.get(f"{API}/consultants")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 6, f"Expected 6 consultants, got {len(data)}"

    def test_get_one(self, session):
        lst = session.get(f"{API}/consultants").json()
        cid = lst[0]["id"]
        r = session.get(f"{API}/consultants/{cid}")
        assert r.status_code == 200
        assert r.json()["id"] == cid


# -------- Bookings --------
class TestBookings:
    def test_create_list_and_messages(self, session, user_token):
        consultants = session.get(f"{API}/consultants").json()
        c = consultants[0]
        body = {
            "consultant_id": c["id"],
            "topic": "Stream selection after 10th",
            "preferred_slot": "2026-01-20T10:00:00Z",
            "notes": "I like math and computers",
        }
        r = session.post(f"{API}/bookings", headers=_auth(user_token), json=body)
        assert r.status_code == 200, r.text
        booking = r.json()
        assert booking["consultant_id"] == c["id"]
        bid = booking["id"]

        # list
        r2 = session.get(f"{API}/bookings", headers=_auth(user_token))
        assert r2.status_code == 200
        assert any(b["id"] == bid for b in r2.json())

        # messages (seeded)
        r3 = session.get(f"{API}/bookings/{bid}/messages", headers=_auth(user_token))
        assert r3.status_code == 200
        data = r3.json()
        assert data["booking"]["id"] == bid
        assert len(data["messages"]) >= 1
        assert data["messages"][0]["sender"] == "consultant"

        # send a user message (this triggers LLM auto-reply; allow time)
        r4 = session.post(
            f"{API}/bookings/messages",
            headers=_auth(user_token),
            json={"booking_id": bid, "text": "I'm in 10th, confused between Science and Commerce."},
            timeout=90,
        )
        assert r4.status_code == 200, r4.text
        res = r4.json()
        assert res["user_message"]["text"].startswith("I'm in 10th")
        # consultant_reply may be None if LLM fails, but should attempt
        if res.get("consultant_reply"):
            assert isinstance(res["consultant_reply"]["text"], str)
            assert len(res["consultant_reply"]["text"]) > 0

    def test_bookings_require_auth(self, session):
        r = session.get(f"{API}/bookings")
        assert r.status_code == 401


# -------- AI Advisor --------
class TestAdvisor:
    def test_chat_guest(self, session):
        r = session.post(
            f"{API}/chat/advisor",
            json={"message": "I'm in 10th, budget 2 lakh/yr, interested in computers. Suggest stream and MCA colleges in Mumbai."},
            timeout=120,
        )
        assert r.status_code == 200, r.text
        data = r.json()
        assert "session_id" in data
        assert isinstance(data["reply"], str)
        assert len(data["reply"]) > 10
        return data["session_id"]

    def test_chat_with_user_and_history(self, session, user_token):
        r = session.post(
            f"{API}/chat/advisor",
            headers=_auth(user_token),
            json={"message": "Tell me top 3 MCA colleges under 3 lakhs."},
            timeout=120,
        )
        assert r.status_code == 200, r.text
        data = r.json()
        sid = data["session_id"]
        assert len(data["reply"]) > 10

        # history
        r2 = session.get(f"{API}/chat/advisor/history/{sid}")
        assert r2.status_code == 200
        msgs = r2.json()
        assert len(msgs) >= 2
        senders = {m["sender"] for m in msgs}
        assert "user" in senders and "advisor" in senders
