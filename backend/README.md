# Unicuts Salon — Backend API

Modular **Python + FastAPI** backend for the **Unicuts Salon Management System** with SQLAlchemy 2.0 ORM, Alembic migrations, PostgreSQL (Docker) / SQLite support, JWT admin authentication, public booking with slot conflict checks, and admin CRUD + analytics endpoints.

---

## Architecture & Folder Structure

```text
backend/
├── alembic/                 # Alembic migration environment & versioned scripts
├── app/
│   ├── main.py              # FastAPI app factory, CORS middleware, root route
│   ├── core/
│   │   ├── config.py        # pydantic-settings configuration loader
│   │   └── security.py      # bcrypt password hashing & HS256 JWT auth
│   ├── db/
│   │   ├── base.py          # SQLAlchemy DeclarativeBase
│   │   └── session.py       # Engine, SessionLocal, get_db dependency
│   ├── models/
│   │   └── salon.py         # ORM models (services, combos, stylists, bookings, etc.)
│   ├── schemas/             # Pydantic request/response schemas & validators
│   ├── services/
│   │   ├── seed.py          # Idempotent catalog, settings, admin & demo data seeder
│   │   ├── booking_service.py
│   │   └── analytics_service.py
│   └── api/v1/
│       ├── router.py        # /health, /health/db & v1 sub-routers
│       └── endpoints/
│           ├── public.py    # Catalog, slots, bookings, review submission
│           ├── auth.py      # Admin JWT login & /me
│           └── admin.py     # Protected admin dashboard, CRUD, moderation & settings
├── tests/                   # pytest integration suite (isolated SQLite DB per test)
├── docker-compose.yml       # PostgreSQL 16 service for local development
├── alembic.ini
├── requirements.txt
├── .env.example
└── README.md
```

---

## Setup & Run (macOS / Linux)

1. **Create a virtual environment (Python 3.11+ recommended) and install dependencies:**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env
   ```

2. **Start PostgreSQL via Docker (optional: default `.env` points to Docker Postgres; without `.env` it falls back to `sqlite:///./unicuts_dev.db`):**
   ```bash
   docker compose up -d
   ```

3. **Run Alembic migrations and seed initial data:**
   ```bash
   alembic upgrade head
   python -m app.services.seed
   ```

4. **Start the API server:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

   - Root: `http://localhost:8000/`
   - Health: `http://localhost:8000/api/v1/health`
   - DB Readiness: `http://localhost:8000/api/v1/health/db`
   - Swagger UI: `http://localhost:8000/docs`

---

## API Overview (`/api/v1`)

### Public Endpoints
- `GET /api/v1/catalog` — Salon settings, active services, combos, stylists, visible gallery, approved reviews
- `GET /api/v1/services`, `GET /api/v1/combos`, `GET /api/v1/stylists`, `GET /api/v1/gallery`, `GET /api/v1/reviews`
- `POST /api/v1/reviews` — Submit a customer review (starts as `Pending` moderation)
- `GET /api/v1/bookings/slots?date=YYYY-MM-DD&stylist_id=...` — Real-time slot availability
- `POST /api/v1/bookings` — Create appointment (validates Indian mobile, checks stylist slot conflicts)
- `GET /api/v1/bookings/{reference_code}?mobile=...` — Lookup booking status

### Auth & Protected Admin Endpoints (`Authorization: Bearer <token>`)
- `POST /api/v1/auth/login` & `GET /api/v1/auth/me`
- `GET /api/v1/admin/dashboard` & `GET /api/v1/admin/revenue?period=daily|weekly|monthly`
- `GET / PATCH /api/v1/admin/appointments`
- `GET / PATCH /api/v1/admin/customers`
- `GET / POST / PATCH / DELETE /api/v1/admin/staff`
- `GET / POST / PATCH / DELETE /api/v1/admin/services`
- `GET / POST / PATCH / DELETE /api/v1/admin/combos`
- `GET / POST / PATCH / DELETE /api/v1/admin/gallery`
- `GET / PATCH / DELETE /api/v1/admin/reviews`
- `GET / PUT /api/v1/admin/settings`

---

## Running Automated Tests

```bash
pytest -v
```

---

## Production Deployment

1. Set production environment variables:
   - `DEBUG=false`
   - `JWT_SECRET_KEY` (strong random secret — placeholder values are rejected when `DEBUG=false`)
   - `DATABASE_URL` (`postgresql+psycopg://...` pointing to managed PostgreSQL)
   - `FRONTEND_URL` (explicit deployed frontend origin, comma-separated if multiple)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (strong initial admin credentials)
   - `SEED_DEMO_OPERATIONS=false` (ensures sample appointments/customers are omitted)
   - `RATE_LIMIT_ENABLED=true`
2. Build and run with [Dockerfile](Dockerfile) (`start.sh` executes `alembic upgrade head`, `python -m app.services.seed`, and `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}`):
   ```bash
   docker build -t unicuts-backend .
   docker run -p 8000:8000 --env-file .env unicuts-backend
   ```
