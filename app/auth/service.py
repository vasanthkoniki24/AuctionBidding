from sqlalchemy.orm import Session
from app.auth.models import User
from app.auth.schemas import UserCreate, UserLogin
from app.core.security import hash_password, verify_password, create_access_token
from app.core.exceptions import ConflictException, BadRequestException


def register_user(db: Session, user_data: UserCreate) -> User:
    """Register a new user. Raises ConflictException if email is taken."""
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise ConflictException("A user with this email already exists")

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


def login_user(db: Session, login_data: UserLogin) -> dict:
    """Authenticate user credentials and return a signed JWT."""
    user = db.query(User).filter(User.email == login_data.email).first()

    if not user or not verify_password(login_data.password, user.password_hash):
        raise BadRequestException("Invalid email or password")

    if not user.is_active:
        raise BadRequestException("This account has been deactivated")

    token = create_access_token(data={
        "sub": str(user.id),
        "email": user.email,
        "role": user.role.value if hasattr(user.role, "value") else user.role
    })

    return {"access_token": token, "token_type": "bearer", "user": user}