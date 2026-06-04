from typing import List

from fastapi import APIRouter, HTTPException, status

from app.dependencies import DBSession, CurrentStaff, ManagerPlus
from app.schemas.supplier import SupplierCreate, SupplierRead
from app.services import supplier_service

router = APIRouter()

@router.get("/", response_model=List[SupplierRead])
def list_suppliers(
    db: DBSession,
    current_staff: CurrentStaff,
    skip: int = 0,
    limit: int = 100,
):
    """Retrieve all suppliers."""
    return supplier_service.get_suppliers(db, skip=skip, limit=limit)

@router.post("/", response_model=SupplierRead, status_code=status.HTTP_201_CREATED)
def create_supplier(
    supplier_in: SupplierCreate,
    db: DBSession,
    current_staff: ManagerPlus,
):
    """Create a new supplier."""
    return supplier_service.create_supplier(db, supplier_in)

@router.get("/{supplier_id}", response_model=SupplierRead)
def get_supplier(
    supplier_id: int,
    db: DBSession,
    current_staff: CurrentStaff,
):
    """Get a specific supplier."""
    supplier = supplier_service.get_supplier(db, supplier_id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return supplier

@router.delete("/{supplier_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_supplier(
    supplier_id: int,
    db: DBSession,
    current_staff: ManagerPlus,
):
    """Delete a supplier."""
    supplier = supplier_service.get_supplier(db, supplier_id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    supplier_service.delete_supplier(db, supplier)
