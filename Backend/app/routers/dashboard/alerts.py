from typing import List

from fastapi import APIRouter, HTTPException

from app.dependencies import DBSession, CurrentStaff
from app.schemas.stock_alert import StockAlertRead
from app.services import alert_service

router = APIRouter()

@router.get("/", response_model=List[StockAlertRead])
def list_alerts(
    db: DBSession,
    current_staff: CurrentStaff,
    unresolved_only: bool = True,
    skip: int = 0,
    limit: int = 100,
):
    """Retrieve stock alerts."""
    return alert_service.get_alerts(db, unresolved_only, skip=skip, limit=limit)

@router.patch("/{alert_id}/resolve", response_model=StockAlertRead)
def resolve_alert(
    alert_id: int,
    db: DBSession,
    current_staff: CurrentStaff,
):
    """Mark an alert as resolved."""
    alert = alert_service.get_alert(db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert_service.resolve_alert(db, alert)
