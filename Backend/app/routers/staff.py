from typing import List
from fastapi import APIRouter, Depends, HTTPException, status

from app.dependencies import DBSession, CurrentStaff, AdminOnly
from app.schemas.staff import StaffRead, StaffUpdate
from app.services import staff_service

router = APIRouter()


@router.get("/", response_model=StaffRead)
def get_my_profile(current_staff: CurrentStaff):
    """Return the current authenticated staff profile (GET /settings)."""
    return current_staff


@router.patch("/", response_model=StaffRead)
def update_my_profile(
    staff_in: StaffUpdate,
    db: DBSession,
    current_staff: CurrentStaff,
):
    """Update own profile (PATCH /settings). Cannot escalate role unless admin."""
    if staff_in.role and current_staff.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient privileges to change role")

    updated = staff_service.update_staff(db, current_staff, staff_in)
    return updated


@router.get("/users", response_model=List[StaffRead])
def list_users(
    db: DBSession,
    admin: AdminOnly,
    skip: int = 0,
    limit: int = 100,
):
    """Admin: list users (GET /settings/users)."""
    return staff_service.list_staff(db, skip=skip, limit=limit)


@router.patch("/users/{user_id}", response_model=StaffRead)
def update_user(
    user_id: int,
    staff_in: StaffUpdate,
    db: DBSession,
    admin: AdminOnly,
):
    """Admin: update another user's profile including role and active state (PATCH /settings/users/{user_id})."""
    target = staff_service.get_staff(db, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    updated = staff_service.update_staff(db, target, staff_in)
    return updated
