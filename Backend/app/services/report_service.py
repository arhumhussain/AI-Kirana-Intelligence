from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.product import Product
from app.models.sales_record import SalesRecord
from app.models.supplier import Supplier

def get_report_summary(db: Session) -> dict:
    total_products = db.query(Product).count()
    total_suppliers = db.query(Supplier).count()
    
    total_revenue_result = db.query(func.sum(SalesRecord.total_amount)).scalar()
    total_revenue = round(float(total_revenue_result) if total_revenue_result else 0.0, 2)
    
    low_stock_count = db.query(Product).filter(Product.stock_quantity < 10).count()
    
    return {
        "total_products": total_products,
        "total_suppliers": total_suppliers,
        "total_revenue": total_revenue,
        "low_stock_alerts": low_stock_count,
    }
