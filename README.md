# AuctionHub — Backend

A production-ready REST API built with FastAPI, PostgreSQL, SQLAlchemy, and JWT authentication.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Migrations | Alembic |
| Validation | Pydantic v2 + pydantic-settings |
| Authentication | JWT (access + refresh tokens) + bcrypt |
| Python | 3.11+ |

---

## Project Structure

```
backend/
├── alembic/
│   ├── versions/          # Auto-generated migration files
│   └── env.py             # Alembic environment config
├── app/
│   ├── __init__.py
│   ├── main.py            # FastAPI app entry point, CORS, routers
│   ├── database.py        # SQLAlchemy engine, session, Base
│   ├── auth/
│   │   ├── __init__.py
│   │   ├── models.py      # User model, UserRole enum
│   │   ├── schemas.py     # Pydantic schemas (register, login, response)
│   │   ├── service.py     # Auth logic (hash, verify, JWT, login, register)
│   │   ├── dependencies.py # get_current_user dependency
│   │   └── router.py      # /auth/register, /auth/login, /auth/me
│   ├── auctions/
│   │   ├── __init__.py
│   │   ├── models.py      # Auction model, AuctionStatus, AuctionCategory enums
│   │   ├── schemas.py     # Pydantic schemas (create, update, response)
│   │   ├── service.py     # Auction business logic (CRUD, complete, suspend)
│   │   └── router.py      # /auctions endpoints
│   ├── bids/
│   │   ├── __init__.py
│   │   ├── models.py      # Bid model
│   │   ├── schemas.py     # Pydantic schemas (create, response)
│   │   ├── service.py     # Bid logic (place, validate, history, won)
│   │   └── router.py      # /bids endpoints
│   └── core/
│       ├── __init__.py
│       ├── config.py      # pydantic-settings (reads .env)
│       ├── exceptions.py  # Custom HTTP exceptions (404, 403, 400, 401)
│       └── permissions.py # require_admin dependency
├── alembic.ini
├── requirements.txt
└── .env
```

---

## Setup

### 1. Clone and enter the backend directory

```bash
git clone <your-repo>
cd backend
```

### 2. Create and activate a virtual environment

```bash
python -m venv venv

# Mac / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

`requirements.txt`:

```txt
fastapi==0.115.0
uvicorn[standard]==0.30.6
sqlalchemy==2.0.35
alembic==1.13.3
psycopg2-binary==2.9.9
pydantic==2.9.2
pydantic-settings==2.5.2
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.12
```

### 4. Create the PostgreSQL database

```bash
psql -U postgres
CREATE DATABASE auctionhub;
\q
```

### 5. Create the `.env` file

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/auctionhub
SECRET_KEY=your-super-secret-key-change-this-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
```

### 6. Run Alembic migrations

```bash
alembic init alembic
```

Edit `alembic/env.py` — add these imports and replace `target_metadata`:

```python
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.database import Base
from app.auth.models import User          # noqa: F401
from app.auctions.models import Auction   # noqa: F401
from app.bids.models import Bid           # noqa: F401
from app.core.config import settings

config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)
target_metadata = Base.metadata
```

Then generate and apply:

```bash
alembic revision --autogenerate -m "initial"
alembic upgrade head
```

### 7. Seed the first admin user

Run this once after migrations:

```bash
python - <<'EOF'
from app.database import SessionLocal
from app.auth.models import User, UserRole
from app.auth.service import hash_password

db = SessionLocal()
admin = User(
    email="admin@auction.com",
    full_name="Admin User",
    hashed_password=hash_password("admin123"),
    role=UserRole.ADMIN,
)
db.add(admin)
db.commit()
print(f"Admin created: {admin.email}")
db.close()
EOF
```

### 8. Start the server

```bash
uvicorn app.main:app --reload --port 8000
```

API available at `http://localhost:8000`
Interactive docs at `http://localhost:8000/docs`

---

## API Endpoints

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | None | Register a new user |
| POST | `/auth/login` | None | Login and receive JWT tokens |
| GET | `/auth/me` | User | Get the current logged-in user |

### Auctions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/auctions` | User | List auctions with search, filter, and pagination |
| POST | `/auctions` | User | Create a new auction |
| GET | `/auctions/{id}` | User | Get full auction detail including winner |
| PUT | `/auctions/{id}` | Owner/Admin | Update auction fields |
| DELETE | `/auctions/{id}` | Owner/Admin | Cancel an auction |
| POST | `/auctions/{id}/complete` | Admin | Stop bidding and declare the winner |
| POST | `/auctions/{id}/suspend` | Admin | Suspend an active auction |

### Bids

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/bids` | User | Place a bid on an active auction |
| GET | `/bids/{auction_id}` | User | Get all bids for an auction |
| GET | `/bids/user/history` | User | Get the current user's bid history |
| GET | `/bids/user/won` | User | Get all auctions won by the current user |
| GET | `/bids/user/participated` | User | Get all auctions the current user has bid in |

---

## Auction Status Flow

```
UPCOMING → ACTIVE → COMPLETED
                 ↘ SUSPENDED → ACTIVE
UPCOMING/ACTIVE  → CANCELLED
```

- Only **Admin** can move status to `COMPLETED` via `POST /auctions/{id}/complete`
- `COMPLETED` sets `winner_id`, `winning_bid`, and `completed_at` automatically from the highest bid

---

## Notes

**Route order in `bids/router.py` is critical.**
Static routes must be declared before dynamic ones, or FastAPI will try to parse `user` as an integer `auction_id` and return a 422 error:

```python
# CORRECT — static routes first
@router.get("/user/history", ...)
@router.get("/user/won", ...)
@router.get("/user/participated", ...)
@router.get("/{auction_id}", ...)   # dynamic route last
```

**psycopg2 install fails on Mac:**

```bash
brew install postgresql
pip install psycopg2-binary
```