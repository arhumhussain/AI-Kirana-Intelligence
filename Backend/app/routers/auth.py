from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.config import settings
from app.dependencies import DBSession
from app.models.staff import Staff
from app.schemas.auth import Token, LoginRequest
from app.schemas.staff import StaffCreate, StaffRead
from app.services import auth_service
from app.utils.security import create_access_token

router = APIRouter()

@router.post("/login", response_model=Token)
def login_for_access_token(
    login_data: LoginRequest,
    db: DBSession,
):
    """
    Authenticate a staff member and return a JWT access token.
    Accepts JSON body: {"email": "...", "password": "..."}
    """
    staff = auth_service.authenticate_staff(db, login_data.email, login_data.password)
    if not staff:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not staff.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": staff.email, "role": staff.role},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/register", response_model=StaffRead, status_code=status.HTTP_201_CREATED)
def register_staff(staff_in: StaffCreate, db: DBSession):
    """
    Register a new staff member (admin/manager/staff).
    In production, this should be protected or removed if users are created internally.
    """
    existing_staff = db.query(Staff).filter(Staff.email == staff_in.email).first()
    if existing_staff:
        raise HTTPException(
            status_code=400,
            detail="The staff with this email already exists in the system",
        )
    
    return auth_service.create_staff(db, staff_in)
