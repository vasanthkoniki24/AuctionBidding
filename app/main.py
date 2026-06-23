import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base

# Routers
from app.auth.router import router as auth_router
from app.auctions.router import router as auctions_router
from app.bids.router import router as bids_router
from app.websocket.router import router as websocket_router

# Import all models so SQLAlchemy registers every table
from app.auth.models import User        # noqa: F401
from app.auctions.models import Auction # noqa: F401
from app.bids.models import Bid         # noqa: F401

# Task
from app.tasks.auction_closer import close_expired_auctions

Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Launch the background task
    closer_task = asyncio.create_task(close_expired_auctions())
    yield
    # Shutdown: Cancel the task gracefully
    closer_task.cancel()

app = FastAPI(
    title=settings.APP_NAME,
    description="Real-time auction platform with live bidding via WebSockets",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan  # <-- Added lifespan handler
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(auctions_router)
app.include_router(bids_router)
app.include_router(websocket_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "message": f"{settings.APP_NAME} API is running",
        "version": "1.0.0"
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}