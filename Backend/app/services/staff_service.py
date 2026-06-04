from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.staff import Staff
from app.schemas.staff import StaffCreate, StaffUpdate
from app.utils.security import hash_password


def get_staff(db: Session, staff_id: int) -> Optional[Staff]:
    return db.query(Staff).filter(Staff.id == staff_id).first()


def get_staff_by_email(db: Session, email: str) -> Optional[Staff]:
    return db.query(Staff).filter(Staff.email == email).first()


def list_staff(db: Session, skip: int = 0, limit: int = 100) -> List[Staff]:
    return db.query(Staff).order_by(Staff.full_name).offset(skip).limit(limit).all()


def update_staff(db: Session, db_staff: Staff, staff_in: StaffUpdate) -> Staff:
    data = staff_in.model_dump(exclude_unset=True)
    if data.get("password"):
        db_staff.hashed_password = hash_password(data.pop("password"))
    for k, v in data.items():
        setattr(db_staff, k, v)
    db.commit()
    db.refresh(db_staff)
    return db_staff


def create_staff(db: Session, staff_in: StaffCreate) -> Staff:
    # Delegate to auth_service.create_staff or duplicate minimal logic
    from app.utils.security import hash_password
    db_staff = Staff(
        email=staff_in.email,
        hashed_password=hash_password(staff_in.password),
        full_name=staff_in.full_name,
        role=staff_in.role,
        is_active=staff_in.is_active,
    )
    db.add(db_staff)
    db.commit()
    db.refresh(db_staff)
    return db_staff
