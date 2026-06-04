from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.product import Product
from app.models.sales_record import SalesRecord
from app.models.supplier import Supplier
from app.models.stock_alert import StockAlert

def retrieve_business_context(db: Session, query: str) -> str:
    """
    Retrieve relevant database data based on keywords in the query to act as RAG context.
    """
    query_lower = query.lower()
    context_parts = []

    # 1. Product/Inventory keywords
    if any(k in query_lower for k in ["product", "inventory", "stock", "item", "qty", "quantity"]):
        products = db.query(Product).all()
        prod_details = []
        for p in products:
            status = "Active" if p.is_active else "Inactive"
            prod_details.append(
                f"- ID: {p.id}, Name: {p.name}, Price: ${p.price}, Stock: {p.stock_quantity} {p.unit}, Category: {p.category}, Status: {status}"
            )
        context_parts.append("### INVENTORY & PRODUCTS:\n" + "\n".join(prod_details))

    # 2. Sales/Revenue keywords
    if any(k in query_lower for k in ["sale", "revenue", "sold", "transaction", "payment", "money"]):
        sales = db.query(SalesRecord).order_by(SalesRecord.timestamp.desc()).limit(15).all()
        sales_details = []
        for s in sales:
            sales_details.append(
                f"- Sale ID: {s.id}, Product ID: {s.product_id}, Qty Sold: {s.quantity_sold}, Price: ${s.unit_price}, Total: ${s.total_amount}, Date: {s.timestamp.strftime('%Y-%m-%d %H:%M')}"
            )
        context_parts.append("### RECENT SALES HISTORY:\n" + "\n".join(sales_details))

    # 3. Supplier keywords
    if any(k in query_lower for k in ["supplier", "vendor", "distributor", "contact", "phone"]):
        suppliers = db.query(Supplier).all()
        sup_details = []
        for s in suppliers:
            sup_details.append(
                f"- Supplier ID: {s.id}, Name: {s.name}, Contact Person: {s.contact_person}, Email: {s.email}, Phone: {s.phone}, Address: {s.address}"
            )
        context_parts.append("### SUPPLIER DIRECTORY:\n" + "\n".join(sup_details))

    # 4. Stock alert keywords
    if any(k in query_lower for k in ["alert", "threshold", "low stock", "warning", "resolve"]):
        alerts = db.query(StockAlert).filter(StockAlert.is_resolved == False).all()
        alert_details = []
        for a in alerts:
            prod_name = db.query(Product.name).filter(Product.id == a.product_id).scalar() or f"Product {a.product_id}"
            alert_details.append(
                f"- Alert ID: {a.id}, Product: {prod_name} (ID: {a.product_id}), Min Threshold: {a.threshold}, Created: {a.created_at.strftime('%Y-%m-%d')}"
            )
        if alert_details:
            context_parts.append("### UNRESOLVED STOCK ALERTS:\n" + "\n".join(alert_details))
        else:
            context_parts.append("### UNRESOLVED STOCK ALERTS:\n- No active low stock alerts.")

    # 5. Default high-level summary if no specific keyword matched or as fallback
    total_products = db.query(Product).count()
    total_suppliers = db.query(Supplier).count()
    total_revenue = db.query(func.sum(SalesRecord.total_amount)).scalar() or 0.0
    active_alerts = db.query(StockAlert).filter(StockAlert.is_resolved == False).count()
    
    summary = (
        f"### STORE SUMMARY OVERVIEW:\n"
        f"- Total products: {total_products}\n"
        f"- Total suppliers: {total_suppliers}\n"
        f"- Total revenue generated: ${total_revenue:.2f}\n"
        f"- Active low-stock alerts: {active_alerts}\n"
    )
    context_parts.insert(0, summary)

    return "\n\n".join(context_parts)
