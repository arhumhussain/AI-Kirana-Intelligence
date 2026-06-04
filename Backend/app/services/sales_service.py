from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.sales_record import SalesRecord
from app.models.product import Product
from app.schemas.sales_record import SalesRecordCreate
from fastapi import HTTPException

def get_sales(db: Session, skip: int = 0, limit: int = 100) -> List[SalesRecord]:
    return db.query(SalesRecord).order_by(SalesRecord.timestamp.desc()).offset(skip).limit(limit).all()

def create_sale(db: Session, sale_in: SalesRecordCreate) -> SalesRecord:
    product = db.query(Product).filter(Product.id == sale_in.product_id).first()
    if not product:
        raise ValueError("Product not found")
        
    if product.stock_quantity < sale_in.quantity_sold:
        raise ValueError("Not enough stock")
        
    product.stock_quantity -= sale_in.quantity_sold
    
    db_sale = SalesRecord(**sale_in.model_dump())
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)
    return db_sale
