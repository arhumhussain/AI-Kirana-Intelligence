from sqlalchemy.orm import Session
from app.models.staff import Staff
from app.schemas.staff import StaffCreate
from app.utils.security import hash_password, verify_password

def authenticate_staff(db: Session, email: str, password: str) -> Staff | None:
    staff = db.query(Staff).filter(Staff.email == email).first()
    if not staff or not verify_password(password, staff.hashed_password):
        return None
    return staff

def create_staff(db: Session, staff_in: StaffCreate) -> Staff:
    hashed_pw = hash_password(staff_in.password)
    db_staff = Staff(
        email=staff_in.email,
        hashed_password=hashed_pw,
        full_name=staff_in.full_name,
        role=staff_in.role,
        is_active=staff_in.is_active,
    )
    db.add(db_staff)
    db.commit()
    db.refresh(db_staff)
    return db_staff
