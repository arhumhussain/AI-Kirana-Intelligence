from fastapi import APIRouter
from app.dependencies import DBSession, CurrentStaff
from app.services import report_service

router = APIRouter()

@router.get("/summary")
def get_report_summary(
    db: DBSession,
    current_staff: CurrentStaff,
):
    """Get a high-level summary report for the dashboard."""
    return report_service.get_report_summary(db)
