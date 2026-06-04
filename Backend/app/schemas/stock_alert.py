from pydantic import BaseModel, ConfigDict
from datetime import datetime

class StockAlertBase(BaseModel):
    product_id: int
    threshold: int
    is_resolved: bool = False

class StockAlertCreate(StockAlertBase):
    pass

class StockAlertRead(StockAlertBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
