from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class SupplierBase(BaseModel):
    name: str
    contact_person: Optional[str] = None
    # Use a permissive string for stored contact emails because some legacy
    # supplier records include non-standard addresses (apostrophes, etc.).
    # Validation/normalization can be applied at input time if stricter
    # checks are desired.
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class SupplierCreate(SupplierBase):
    pass

class SupplierRead(SupplierBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
