# AuctionHub — Full Stack

A production-ready auction platform with a FastAPI backend and React frontend.

---

## Tech Stack

### Backend

| Layer | Technology |
|---|---|
| Framework | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Migrations | Alembic |
| Validation | Pydantic v2 + pydantic-settings |
| Authentication | JWT (access + refresh tokens) + bcrypt |
| Python | 3.11+ |

### Frontend

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Bundler | Vite |
| Routing | React Router v6 |
| Styling | CSS variables + inline styles |
| State | React Context API |
| HTTP | Fetch API |
| Fonts | Inter + Space Grotesk |

---

## Project Structure

### Backend

```
backend/
├── alembic/
│   ├── versions/
│   └── env.py
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── database.py
│   ├── auth/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── service.py
│   │   ├── dependencies.py
│   │   └── router.py
│   ├── auctions/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── service.py
│   │   └── router.py
│   ├── bids/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── service.py
│   │   └── router.py
│   └── core/
│       ├── __init__.py
│       ├── config.py
│       ├── exceptions.py
│       └── permissions.py
├── alembic.ini
├── requirements.txt
└── .env
```

### Frontend

```
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── global.css
    ├── api/
    │   └── client.js
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ToastContext.jsx
    ├── components/
    │   ├── ui/
    │   │   ├── Button.jsx
    │   │   ├── Input.jsx
    │   │   ├── Select.jsx
    │   │   ├── Badge.jsx
    │   │   ├── Modal.jsx
    │   │   └── Spinner.jsx
    │   ├── layout/
    │   │   ├── Sidebar.jsx
    │   │   └── Layout.jsx
    │   └── auctions/
    │       ├── AuctionCard.jsx
    │       ├── AuctionFilters.jsx
    │       ├── AuctionDetailModal.jsx
    │       ├── CreateAuctionModal.jsx
    │       ├── BidList.jsx
    │       └── CountdownTimer.jsx
    └── pages/
        ├── AuthPage.jsx
        ├── AuctionsPage.jsx
        ├── ActivityPage.jsx
        ├── BidsPage.jsx
        └── AdminPage.jsx
```

---

## Backend Setup

### 1. Create and activate a virtual environment

```bash
cd backend
python -m venv venv
```

Mac / Linux:

```bash
source venv/bin/activate
```

Windows:

```bash
venv\Scripts\activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

requirements.txt:

```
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

### 3. Create the PostgreSQL database

```bash
psql -U postgres
```

```sql
CREATE DATABASE auctionhub;
\q
```

### 4. Create the .env file

```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/auctionhub
SECRET_KEY=your-super-secret-key-change-this-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
```

### 5. Initialize Alembic

```bash
alembic init alembic
```

Replace the contents of alembic/env.py with:

```python
import sys
import os
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.database import Base
from app.auth.models import User          # noqa: F401
from app.auctions.models import Auction   # noqa: F401
from app.bids.models import Bid           # noqa: F401
from app.core.config import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline():
    url = config.get_main_option("sqlalchemy.url")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

Generate and apply migrations:

```bash
alembic revision --autogenerate -m "initial"
alembic upgrade head
```

### 6. Seed the first admin user

Create seed_admin.py in the backend/ root:

```python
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
print("Admin created:", admin.email)
db.close()
```

Run it once:

```bash
python seed_admin.py
```

### 7. Start the backend server

```bash
uvicorn app.main:app --reload --port 8000
```

API base: http://localhost:8000

Swagger docs: http://localhost:8000/docs

---

## Frontend Setup

### 1. Create the Vite + React project

```bash
npm create vite@latest frontend -- --template react
cd frontend
```

When prompted Use ESLint or Oxlint, select No (Oxlint).

### 2. Install dependencies

```bash
npm install react-router-dom
```

### 3. Create folder structure

```bash
mkdir -p src/styles src/api src/context src/components/ui src/components/layout src/components/auctions src/pages
```

### 4. Remove Vite boilerplate

```bash
rm src/App.css src/index.css src/assets/react.svg public/vite.svg
```

### 5. source files

create each file in this order:

```
vite.config.js
index.html
src/main.jsx
src/App.jsx
src/styles/global.css
src/api/client.js
src/context/AuthContext.jsx
src/context/ToastContext.jsx
src/components/ui/Button.jsx
src/components/ui/Input.jsx
src/components/ui/Select.jsx
src/components/ui/Badge.jsx
src/components/ui/Modal.jsx
src/components/ui/Spinner.jsx
src/components/layout/Sidebar.jsx
src/components/layout/Layout.jsx
src/components/auctions/CountdownTimer.jsx
src/components/auctions/AuctionCard.jsx
src/components/auctions/AuctionFilters.jsx
src/components/auctions/BidList.jsx
src/components/auctions/CreateAuctionModal.jsx
src/components/auctions/AuctionDetailModal.jsx
src/pages/AuthPage.jsx
src/pages/AuctionsPage.jsx
src/pages/ActivityPage.jsx
src/pages/BidsPage.jsx
src/pages/AdminPage.jsx
```

### 6. Start the frontend

```bash
npm run dev
```

Frontend: http://localhost:5173

---

## Running Both Together

Open two terminals:

Terminal 1 — Backend:

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

Terminal 2 — Frontend:

```bash
cd frontend
npm run dev
```

---

## API Endpoints

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /auth/register | None | Register a new user |
| POST | /auth/login | None | Login and receive JWT tokens |
| GET | /auth/me | User | Get the current logged-in user |

### Auctions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /auctions | User | List auctions with search, filter, and pagination |
| POST | /auctions | User | Create a new auction |
| GET | /auctions/{id} | User | Get full auction detail including winner |
| PUT | /auctions/{id} | Owner/Admin | Update auction fields |
| DELETE | /auctions/{id} | Owner/Admin | Cancel an auction |
| POST | /auctions/{id}/complete | Admin | Stop bidding and declare the winner |
| POST | /auctions/{id}/suspend | Admin | Suspend an active auction |

### Bids

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /bids | User | Place a bid on an active auction |
| GET | /bids/{auction_id} | User | Get all bids for an auction |
| GET | /bids/user/history | User | Get the current user's bid history |
| GET | /bids/user/won | User | Get all auctions won by the current user |
| GET | /bids/user/participated | User | Get all auctions the current user has bid in |

---

## Auction Status Flow

```
UPCOMING  -->  ACTIVE  -->  COMPLETED
                    \-->  SUSPENDED  -->  ACTIVE
UPCOMING / ACTIVE   -->  CANCELLED
```

- Only Admin can finalize via POST /auctions/{id}/complete
- Completing automatically sets winner_id, winning_bid, and completed_at from the highest bid

---

## Default Admin Credentials

```
Email:    admin@auction.com
Password: admin123
```

Change these immediately in production.

---

## Important Notes

### Route order in bids/router.py

Static routes must come before dynamic ones. If /{auction_id} is declared first, FastAPI parses the word "user" as an integer and returns a 422 error.

Correct order:

```python
@router.get("/user/history", ...)
@router.get("/user/won", ...)
@router.get("/user/participated", ...)
@router.get("/{auction_id}", ...)
```

### Login returns 422

FastAPI expects login as form data not JSON. The frontend client.js sends it correctly as application/x-www-form-urlencoded using URLSearchParams with .toString().

### psycopg2 fails on Mac

```bash
brew install postgresql
pip install psycopg2-binary
```

### alembic upgrade head fails

Make sure all three model files are imported in alembic/env.py before running migrations. Missing imports means Alembic cannot detect the tables.

### CORS error in browser

Make sure allow_origins in app/main.py includes http://localhost:5173.