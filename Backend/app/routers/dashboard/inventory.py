from typing import List, Optional
from fastapi import APIRouter, HTTPException, status, Query

from app.dependencies import DBSession, CurrentStaff, ManagerPlus
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate
from app.services import inventory_service

router = APIRouter()


@router.get("/", response_model=List[ProductRead])
def list_products(
    db: DBSession,
    current_staff: CurrentStaff,
    q: Optional[str] = Query(None, description="Search query for product name"),
    category: Optional[str] = Query(None, description="Filter by category"),
    low_stock: bool = Query(False, description="Return only low-stock products"),
    skip: int = 0,
    limit: int = 100,
):
    """Retrieve products with optional search and filters."""
    return inventory_service.get_products(db, q=q, category=category, low_stock=low_stock, skip=skip, limit=limit)

@router.post("/", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    product_in: ProductCreate,
    db: DBSession,
    current_staff: ManagerPlus,
):
    """Create a new product."""
    return inventory_service.create_product(db, product_in)

@router.get("/{product_id}", response_model=ProductRead)
def get_product(
    product_id: int,
    db: DBSession,
    current_staff: CurrentStaff,
):
    """Get a specific product by ID."""
    product = inventory_service.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.patch("/{product_id}", response_model=ProductRead)
def update_product(
    product_id: int,
    product_in: ProductUpdate,
    db: DBSession,
    current_staff: ManagerPlus,
):
    """Update a product."""
    product = inventory_service.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return inventory_service.update_product(db, product, product_in)

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: DBSession,
    current_staff: ManagerPlus,
):
    """Delete a product."""
    product = inventory_service.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    inventory_service.delete_product(db, product)
