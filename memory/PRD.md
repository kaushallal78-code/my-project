# CollegeLens — Product Requirements (living doc)

## Original problem statement (abridged)
Full-stack college discovery + career guidance platform for Indian students.
Primary audience: **students after 10th grade through MCA/science aspirants**.
Core: Home + smart search, Search & Filter (with compare checkbox), Side-by-side Comparison (up to 10, same-field only), College Detail, AI Advisor chatbot (Safe/Target/Ambitious picks), Auth + Dashboard, Human Consultants (chat-based for MVP), Admin panel.

## User choices (MVP)
- LLM: was GPT-5.2 → **switched to Claude Sonnet 4.5** (Emergent Universal Key entitlement)
- Auth: JWT (Bearer token)
- Video/Voice with consultants: **skipped** for MVP (chat only)
- Colleges: 40 seeded (Mumbai/Pune MCA focus + Delhi/Chennai science/arts/commerce/MBA)
- Consultants: 6 seeded

## Personas
1. **10th-pass confused student** — needs stream guidance (Science/Commerce/Arts) via mentor chat.
2. **MCA aspirant** — filters by MAH MCA CET, budget ₹X, city Mumbai/Pune, compares top 5.
3. **Parent** — browses detail pages (fees, placement, cutoff), saves favorites.
4. **Admin** — adds/updates/deletes colleges from admin panel.

## Architecture
- Backend: FastAPI + Motor/MongoDB. JWT auth (bcrypt+PyJWT). Emergent LlmChat (Claude Sonnet 4.5) for advisor + consultant auto-reply. All routes under `/api`.
- Frontend: React 19 + React Router + Tailwind + shadcn/ui. Neo-brutalist pastel design (Cabinet Grotesk headings + Figtree body + JetBrains Mono numerals).

## Implemented (2026-04-22)
- ✅ Auth: register, login, me. Admin role + seeded admin.
- ✅ Colleges: list with filters (field/city/exam/max_fees/min_placement/sort), meta, detail, admin CRUD.
- ✅ Compare: same-field validation, <=10 limit, horizontally scrollable sticky-column table.
- ✅ Favorites: add/remove/list (auth).
- ✅ Consultants: list (6), detail, booking, chat thread with LLM auto-reply.
- ✅ AI Advisor chatbot (floating widget) — Claude-powered, grounded in catalog.
- ✅ Admin panel: CRUD UI for colleges.
- ✅ Pages: Home, Search, CollegeDetail, Compare, Dashboard, Login, Register, Consultants, ConsultantChat, Admin.
- ✅ Design: neo-brutalist borders, pastel accents, stagger-in animations, data-testid coverage.

## Backlog
### P1 (next)
- Replace Claude with GPT-5.2 if user adds own OpenAI key (LLM_PROVIDER/LLM_MODEL env vars ready)
- Real video/voice consultant calls (Agora/Twilio/Daily.co integration)
- Real-time consultant side — currently consultant replies come from LLM acting as the consultant persona
- Email/OTP verification on registration
- Forgot password flow

### P2
- Scraper / bulk CSV import for colleges
- Richer college detail: placement trends chart, alumni highlights, hostel info
- Reviews & ratings for colleges
- Consultant dashboard (for consultants to see bookings)
- Session recording / transcript export

### P3
- Mobile app
- Progressive profile → personalized dashboard recommendations
- Push notifications
- Scholarship & loan integrations

## Credentials
- Admin: `admin@collegelens.in` / `Admin@123`
