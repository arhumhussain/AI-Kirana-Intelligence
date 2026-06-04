from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class StaffBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "staff"
    is_active: bool = True

class StaffCreate(StaffBase):
    password: str

class StaffRead(StaffBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StaffUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None
