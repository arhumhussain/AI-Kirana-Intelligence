from typing import List, Optional
from datetime import date, timedelta, datetime, timezone

from sqlalchemy.orm import Session
from sqlalchemy import func, and_, desc
from app.schemas.analytics import (
    InventorySummary,
    MonthlyPoint,
    DeadProduct,
    TopProduct,
)
from app.models.product import Product
from app.models.sales_record import SalesRecord


def build_inventory_summary(
    db: Session,
    period_days: int = 30,
    top_k: int = 10,
    deadstock_days: int = 30,
    dead_k: int = 10,
) -> InventorySummary:
    """Build a comprehensive inventory summary for the given period.

    - `period_days`: window for sales/revenue and monthly trend (last N days)
    - `top_k`: number of top products to return
    - `deadstock_days`: days since last sale to consider a product dead (default: 30 days)
    """
    now = datetime.now(timezone.utc)
    start_dt = now - timedelta(days=period_days)

    # Total sales count and revenue in the period
    totals_q = (
        db.query(
            func.coalesce(func.sum(SalesRecord.quantity_sold), 0).label("total_sales"),
            func.coalesce(func.sum(SalesRecord.total_amount), 0.0).label("total_revenue"),
        )
        .filter(SalesRecord.timestamp >= start_dt)
    ).one()

    total_sales = int(totals_q.total_sales or 0)
    total_revenue = round(float(totals_q.total_revenue or 0.0), 2)

    # Monthly/daily trend: produce one point per day in range
    day_points: List[MonthlyPoint] = []
    for i in range(period_days):
        day_start = (start_dt + timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        day_totals = (
            db.query(
                func.coalesce(func.sum(SalesRecord.quantity_sold), 0).label("sales"),
                func.coalesce(func.sum(SalesRecord.total_amount), 0.0).label("revenue"),
            )
            .filter(and_(SalesRecord.timestamp >= day_start, SalesRecord.timestamp < day_end))
        ).one()
        day_point = MonthlyPoint(
            date=day_start.date(),
            sales=int(day_totals.sales or 0),
            revenue=round(float(day_totals.revenue or 0.0), 2),
        )
        day_points.append(day_point)

    # Top products in period
    top_q = (
        db.query(
            SalesRecord.product_id,
            func.coalesce(func.sum(SalesRecord.quantity_sold), 0).label("quantity_sold"),
            func.coalesce(func.sum(SalesRecord.total_amount), 0.0).label("revenue"),
        )
        .filter(SalesRecord.timestamp >= start_dt)
        .group_by(SalesRecord.product_id)
        .order_by(desc("quantity_sold"))
        .limit(top_k)
    ).all()

    top_products: List[TopProduct] = []
    if top_q:
        product_ids = [r.product_id for r in top_q]
        products = {p.id: p for p in db.query(Product).filter(Product.id.in_(product_ids)).all()}
        for r in top_q:
            prod = products.get(r.product_id)
            top_products.append(
                TopProduct(
                    product_id=r.product_id,
                    name=prod.name if prod is not None else "Unknown",
                    quantity_sold=int(r.quantity_sold or 0),
                    revenue=round(float(r.revenue or 0.0), 2),
                )
            )

    # Dead products: no sales in the last `deadstock_days`
    dead_cutoff = now - timedelta(days=deadstock_days)
    # Subquery: last sale per product
    last_sale_subq = (
        db.query(
            SalesRecord.product_id.label("product_id"),
            func.max(SalesRecord.timestamp).label("last_sale_ts"),
        )
        .group_by(SalesRecord.product_id)
    ).subquery()

    # Left join products to last_sale_subq to find products with last_sale_ts < dead_cutoff or NULL
    prod_alias = Product
    dead_rows = (
        db.query(prod_alias.id, prod_alias.name, prod_alias.stock_quantity, prod_alias.created_at, last_sale_subq.c.last_sale_ts)
        .outerjoin(last_sale_subq, prod_alias.id == last_sale_subq.c.product_id)
        .filter(prod_alias.is_active == True)
        .filter(
            (last_sale_subq.c.last_sale_ts == None) | (last_sale_subq.c.last_sale_ts < dead_cutoff)
        )
        .all()
    )

    dead_products_temp: List[tuple] = []  # (days_unsold_value, DeadProduct)
    for row in dead_rows:
        last_sale = row.last_sale_ts
        created_at = getattr(row, "created_at", None)
        if last_sale is None:
            # If never sold, compute days unsold since product creation when available
            if created_at is not None:
                days_unsold_val = (now - created_at).days
                days_unsold_optional = days_unsold_val
            else:
                # Fallback to a large number to surface never-sold items
                days_unsold_val = 10 ** 9
                days_unsold_optional = days_unsold_val
        else:
            days_unsold_val = (now - last_sale).days
            days_unsold_optional = days_unsold_val
        dp = DeadProduct(
            product_id=row.id,
            name=row.name,
            days_unsold=days_unsold_optional,
            stock_quantity=int(row.stock_quantity or 0),
        )
        dead_products_temp.append((days_unsold_val, dp))

    # Sort by days_unsold_value descending (most stale first) and take top `dead_k`
    dead_products_sorted = sorted(dead_products_temp, key=lambda x: x[0], reverse=True)
    dead_products = [item[1] for item in dead_products_sorted[:dead_k]]

    summary = InventorySummary(
        period_days=period_days,
        generated_at=now,
        total_sales=total_sales,
        total_revenue=total_revenue,
        monthly_trend=day_points,
        dead_products=dead_products,
        top_products=top_products,
    )

    return summary
