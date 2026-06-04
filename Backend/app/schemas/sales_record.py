from pydantic import BaseModel, ConfigDict, field_validator
from datetime import datetime

class SalesRecordBase(BaseModel):
    product_id: int
    quantity_sold: int
    unit_price: float
    total_amount: float
    
    @field_validator('unit_price', 'total_amount', mode='before')
    @classmethod
    def round_prices(cls, v):
        if isinstance(v, (int, float)):
            return round(v, 2)
        return v

class SalesRecordCreate(SalesRecordBase):
    pass

class SalesRecordRead(SalesRecordBase):
    id: int
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
