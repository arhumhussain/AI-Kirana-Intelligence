from typing import List
from fastapi import APIRouter, HTTPException, status

from app.dependencies import DBSession, CurrentStaff
from app.schemas.sales_record import SalesRecordCreate, SalesRecordRead
from app.services import sales_service

router = APIRouter()

@router.get("/", response_model=List[SalesRecordRead])
def list_sales(
    db: DBSession,
    current_staff: CurrentStaff,
    skip: int = 0,
    limit: int = 100,
):
    """Retrieve all sales records."""
    return sales_service.get_sales(db, skip=skip, limit=limit)

@router.post("/", response_model=SalesRecordRead, status_code=status.HTTP_201_CREATED)
def record_sale(
    sale_in: SalesRecordCreate,
    db: DBSession,
    current_staff: CurrentStaff,
):
    """Record a new sale and deduct from stock."""
    try:
        return sales_service.create_sale(db, sale_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
