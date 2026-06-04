from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def get_products(
    db: Session,
    q: Optional[str] = None,
    category: Optional[str] = None,
    low_stock: bool = False,
    low_stock_threshold: int = 10,
    skip: int = 0,
    limit: int = 100,
) -> List[Product]:
    """Retrieve products with optional search and filters.

    - `q`: substring search on product name
    - `category`: exact category match
    - `low_stock`: when true, return products with stock_quantity <= `low_stock_threshold`
    """
    query = db.query(Product)

    filters = []
    if q:
        filters.append(Product.name.ilike(f"%{q}%"))
    if category:
        filters.append(Product.category == category)
    if low_stock:
        filters.append(Product.stock_quantity <= low_stock_threshold)

    if filters:
        query = query.filter(and_(*filters))

    return query.order_by(Product.name).offset(skip).limit(limit).all()

def get_product(db: Session, product_id: int) -> Optional[Product]:
    return db.query(Product).filter(Product.id == product_id).first()

def create_product(db: Session, product_in: ProductCreate) -> Product:
    db_product = Product(**product_in.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, db_product: Product, product_in: ProductUpdate) -> Product:
    update_data = product_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_product, field, value)
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, db_product: Product) -> None:
    db.delete(db_product)
    db.commit()
