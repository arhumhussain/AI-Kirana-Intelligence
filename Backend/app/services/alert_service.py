from typing import List, Optional
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models.stock_alert import StockAlert
from app.models.product import Product
from app.models.sales_record import SalesRecord

def get_alerts(db: Session, unresolved_only: bool = True, skip: int = 0, limit: int = 100) -> List[StockAlert]:
    """
    Get alerts that meet the following criteria:
    1. Product quantity is less than threshold
    2. Product is unsold for 30 days (no sales in last 30 days)
    """
    now = datetime.now(timezone.utc)
    thirty_days_ago = now - timedelta(days=30)
    
    # Subquery to get products unsold for 30+ days
    # (last sale is NULL or last sale is older than 30 days)
    unsold_products = (
        db.query(Product.id)
        .outerjoin(SalesRecord, Product.id == SalesRecord.product_id)
        .filter(
            or_(
                SalesRecord.id == None,  # Never sold
                SalesRecord.timestamp < thirty_days_ago  # Last sale > 30 days ago
            )
        )
        .distinct()
    ).subquery()
    
    query = db.query(StockAlert).join(
        Product, StockAlert.product_id == Product.id
    )
    
    # Filter: stock quantity < threshold AND product is unsold for 30+ days
    query = query.filter(
        and_(
            Product.stock_quantity < StockAlert.threshold,
            Product.id.in_(db.query(unsold_products.c.id))
        )
    )
    
    if unresolved_only:
        query = query.filter(StockAlert.is_resolved == False)
    
    return query.offset(skip).limit(limit).all()

def get_alert(db: Session, alert_id: int) -> Optional[StockAlert]:
    return db.query(StockAlert).filter(StockAlert.id == alert_id).first()

def resolve_alert(db: Session, db_alert: StockAlert) -> StockAlert:
    db_alert.is_resolved = True
    db.commit()
    db.refresh(db_alert)
    return db_alert
