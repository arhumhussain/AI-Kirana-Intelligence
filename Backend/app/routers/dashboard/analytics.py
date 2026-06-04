from typing import Optional

from fastapi import APIRouter, Query

from app.dependencies import DBSession, CurrentStaff
from app.schemas.analytics import InventorySummary
from app.services import analytics_service

router = APIRouter()


@router.get("/inventory-insights", response_model=InventorySummary)
def get_inventory_insights(
    db: DBSession,
    current_staff: CurrentStaff,
    period_days: int = Query(30, ge=7, le=365, description="Days window for summary/trend"),
    top_k: int = Query(10, ge=1, le=100, description="Top K products to return"),
    deadstock_days: int = Query(30, ge=7, le=365, description="Days threshold for dead stock (unsold product)"),
    dead_k: int = Query(10, ge=1, le=100, description="Number of dead products to return"),
):
    """Get comprehensive inventory summary (sales, revenue, monthly trend, dead and top products)."""
    return analytics_service.build_inventory_summary(
        db, period_days=period_days, top_k=top_k, deadstock_days=deadstock_days, dead_k=dead_k
    )
