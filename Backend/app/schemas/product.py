from pydantic import BaseModel, ConfigDict, field_validator
from typing import Optional
from datetime import datetime

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    stock_quantity: int = 0
    category: Optional[str] = None
    unit: str = "unit"
    image_url: Optional[str] = None
    is_active: bool = True
    
    @field_validator('price', mode='before')
    @classmethod
    def round_price(cls, v):
        if isinstance(v, (int, float)):
            return round(v, 2)
        return v

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None
    
    @field_validator('price', mode='before')
    @classmethod
    def round_price(cls, v):
        if isinstance(v, (int, float)) and v is not None:
            return round(v, 2)
        return v

class ProductRead(ProductBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
