"""
FastAPI dependency-injection providers.

Import and use these with `Depends()` in route handlers.
"""
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.staff import Staff
from app.schemas.auth import TokenData
from app.utils.security import decode_access_token

# ---------------------------------------------------------------------------
# Security scheme — simple Bearer token input instead of OAuth2 Form
# ---------------------------------------------------------------------------

security = HTTPBearer()

# ---------------------------------------------------------------------------
# Typed aliases (keeps route signatures concise)
# ---------------------------------------------------------------------------

DBSession = Annotated[Session, Depends(get_db)]


# ---------------------------------------------------------------------------
# Current-user resolver
# ---------------------------------------------------------------------------

def _get_current_staff(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)], 
    db: DBSession
) -> Staff:
    """
    Decode the bearer token and return the matching Staff row.
    """
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    email: str | None = payload.get("sub")
    role: str | None = payload.get("role")
    if email is None:
        raise credentials_exception

    token_data = TokenData(email=email, role=role)

    staff = db.query(Staff).filter(Staff.email == token_data.email).first()
    if staff is None:
        raise credentials_exception

    if not staff.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact your administrator.",
        )

    return staff


# ---------------------------------------------------------------------------
# Public dependency — any authenticated staff member
# ---------------------------------------------------------------------------

CurrentStaff = Annotated[Staff, Depends(_get_current_staff)]


# ---------------------------------------------------------------------------
# Role-gated dependency factory
# ---------------------------------------------------------------------------

def require_role(*allowed_roles: str):
    """
    Return a FastAPI dependency that allows only staff with one of the
    specified roles.

    Usage::

        @router.delete("/products/{id}")
        def delete_product(
            id: int,
            staff: Annotated[Staff, Depends(require_role("admin", "manager"))],
            db: DBSession,
        ): ...
    """
    def _check(current_staff: CurrentStaff) -> Staff:
        if current_staff.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access restricted to: {', '.join(allowed_roles)}",
            )
        return current_staff

    return _check


# Convenience aliases for common role checks
AdminOnly    = Annotated[Staff, Depends(require_role("admin"))]
ManagerPlus  = Annotated[Staff, Depends(require_role("admin", "manager"))]
