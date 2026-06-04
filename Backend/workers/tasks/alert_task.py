from app.database import SessionLocal
from app.models.product import Product
from app.models.stock_alert import StockAlert
from workers.celery_app import celery_app

@celery_app.task
def check_low_stock_alerts():
    """
    Background task to scan the inventory for low stock items
    and automatically create active stock alerts.
    """
    db = SessionLocal()
    try:
        products = db.query(Product).filter(Product.is_active == True).all()
        created_alerts_count = 0
        
        # Set a default threshold, e.g., 10 units for trigger
        DEFAULT_THRESHOLD = 15

        for product in products:
            if product.stock_quantity <= DEFAULT_THRESHOLD:
                # Check if there is already an unresolved alert for this product
                existing_alert = db.query(StockAlert).filter(
                    StockAlert.product_id == product.id,
                    StockAlert.is_resolved == False
                ).first()

                if not existing_alert:
                    new_alert = StockAlert(
                        product_id=product.id,
                        threshold=DEFAULT_THRESHOLD,
                        is_resolved=False
                    )
                    db.add(new_alert)
                    created_alerts_count += 1
        
        if created_alerts_count > 0:
            db.commit()
            print(f"Stock check completed. Created {created_alerts_count} new low-stock alerts.")
        else:
            print("Stock check completed. No new low-stock alerts found.")
            
        return f"Successfully created {created_alerts_count} alerts"
        
    except Exception as e:
        db.rollback()
        print(f"Error during stock check task: {e}")
        raise e
    finally:
        db.close()
