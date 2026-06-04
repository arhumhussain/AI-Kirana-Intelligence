import time
import os
from datetime import datetime
from app.database import SessionLocal
from app.models.sales_record import SalesRecord
from workers.celery_app import celery_app

@celery_app.task
def generate_sales_csv_report():
    """
    Background task to generate a consolidated CSV sales report file
    """
    print("Starting sales report generation...")
    # Simulate a heavy processing delay
    time.sleep(5)
    
    db = SessionLocal()
    try:
        sales = db.query(SalesRecord).order_by(SalesRecord.timestamp.desc()).all()
        
        # Ensure a reports output directory exists in our workspace
        reports_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "artifacts", "reports")
        os.makedirs(reports_dir, exist_ok=True)
        
        filename = f"sales_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
        filepath = os.path.join(reports_dir, filename)
        
        with open(filepath, "w", encoding="utf-8") as f:
            f.write("Sale ID,Product ID,Quantity Sold,Unit Price,Total Amount,Timestamp\n")
            for sale in sales:
                f.write(f"{sale.id},{sale.product_id},{sale.quantity_sold},{sale.unit_price},{sale.total_amount},{sale.timestamp}\n")
                
        print(f"Sales report generated successfully at: {filepath}")
        return f"Report saved at {filepath}"
    except Exception as e:
        print(f"Failed to generate sales report: {e}")
        raise e
    finally:
        db.close()
