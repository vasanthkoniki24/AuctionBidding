from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.security import decode_access_token
from app.core.exceptions import CredentialsException
from app.auth.models import User

bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Resolve the current authenticated user from a Bearer JWT token."""
    token = credentials.credentials
    payload = decode_access_token(token)

    if not payload:
        raise CredentialsException()

    user_id = payload.get("sub")
    if not user_id:
        raise CredentialsException()

    # Bulletproofed ID conversion
    try:
        user = db.query(User).filter(User.id == int(user_id)).first()
    except ValueError:
        raise CredentialsException()

    if not user or not user.is_active:
        raise CredentialsException()

    return user


def get_current_user_ws(token: str, db: Session) -> User | None:
    """
    Resolve user from a raw JWT string for WebSocket connections
    (used by Account 3 — no HTTP headers available over WS handshake).
    """
    payload = decode_access_token(token)
    if not payload:
        return None
        
    user_id = payload.get("sub")
    if not user_id:
        return None
        
    # Bulletproofed ID conversion for WebSockets
    try:
        user = db.query(User).filter(User.id == int(user_id)).first()
    except ValueError:
        return None
        
    if not user or not user.is_active:
        return None
        
    return user