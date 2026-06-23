import enum
from datetime import datetime, timezone  # Added timezone here
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum
from sqlalchemy.orm import relationship
from app.database import Base


class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    USER = "USER"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.USER)
    is_active = Column(Boolean, default=True)
    
    # Updated to use timezone-aware datetime with lambda functions
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships (back_populates targets defined in Account 2 & 3 models)
    auctions = relationship("Auction", back_populates="creator", foreign_keys="Auction.created_by")
    bids = relationship("Bid", back_populates="bidder", foreign_keys="Bid.user_id")

    def __repr__(self):
        return f"<User {self.email} ({self.role})>"