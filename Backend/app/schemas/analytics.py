from pydantic import BaseModel, field_validator
from typing import List, Dict, Optional
from datetime import date, datetime


class MonthlyPoint(BaseModel):
    date: date
    sales: int
    revenue: float
    
    @field_validator('revenue', mode='before')
    @classmethod
    def round_revenue(cls, v):
        if isinstance(v, (int, float)):
            return round(v, 2)
        return v


class DeadProduct(BaseModel):
    product_id: int
    name: str
    days_unsold: Optional[int]
    stock_quantity: int


class TopProduct(BaseModel):
    product_id: int
    name: str
    quantity_sold: int
    revenue: float
    
    @field_validator('revenue', mode='before')
    @classmethod
    def round_revenue(cls, v):
        if isinstance(v, (int, float)):
            return round(v, 2)
        return v


class InventorySummary(BaseModel):
    period_days: int
    generated_at: datetime
    total_sales: int
    total_revenue: float
    monthly_trend: List[MonthlyPoint]
    dead_products: List[DeadProduct]
    top_products: List[TopProduct]
    
    @field_validator('total_revenue', mode='before')
    @classmethod
    def round_total_revenue(cls, v):
        if isinstance(v, (int, float)):
            return round(v, 2)
        return v


class InventoryInsights(InventorySummary):
    # Backwards-compatible alias: keep InventoryInsights name for router response_model
    pass
