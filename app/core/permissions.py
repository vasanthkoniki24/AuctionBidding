from fastapi import Depends
from app.auth.dependencies import get_current_user
from app.auth.models import User, UserRole
from app.core.exceptions import ForbiddenException

def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Allow only Admin role."""
    if current_user.role != UserRole.ADMIN:
        raise ForbiddenException("Admin access required")
    return current_user

def require_user(current_user: User = Depends(get_current_user)) -> User:
    """Allow any authenticated user (Admin or User)."""
    return current_user