# API Reference — AI-Kirana-Intelligence

Base URL: `/api/v1`

Authentication
--------------
- The API uses JWT-based auth for protected endpoints.
- Obtain a token with `POST /auth/login` and include it on subsequent requests using the header `Authorization: Bearer <token>`.

Example (login):
```
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "s3cr3t"
}

Response 200:
{
  "access_token": "eyJ...",
  "token_type": "bearer"
}
```

Errors
------
- Standard HTTP status codes. Validation errors return `400` with details. Unauthorized requests return `401`.

Endpoints
---------

Auth
- `POST /auth/login` — obtain JWT
- `POST /auth/register` — create staff account (payload depends on `app/schemas/auth.py`)

Inventory (Products)
- `GET /inventory/` — list products. Supports pagination, search, and filters (category, low-stock).
  - Query params: `q`, `page`, `per_page`, `category`, `low_stock=true`
- `POST /inventory/` — create product. Payload: `name`, `price`, `stock_quantity`, `category`, `unit`, `image_url`.
- `GET /inventory/{id}` — get product details.
- `PUT /inventory/{id}` — update product fields.
- `DELETE /inventory/{id}` — delete product.

Sales
- `GET /sales/` — list sales records. Query params: `start_date`, `end_date`, `product_id`, `staff_id`, `page`, `per_page`.
- `POST /sales/` — create a sale. Payload: `product_id`, `quantity_sold`, `unit_price`, `total_amount`.

Suppliers
- `GET /suppliers/` — list suppliers
- `POST /suppliers/` — create supplier
- `GET /suppliers/{id}` — supplier detail
- `PUT /suppliers/{id}` — update

Alerts
- `GET /alerts/` — list stock alerts (low stock, critical). Optional `acknowledged` filter.

Reports
- `GET /reports/` — generate or list available reports (see `app/services/report_service.py`).

Analytics — Inventory Summary
- `GET /analytics/inventory-insights` — comprehensive inventory summary for visualization.
  - Query params:
    - `period_days` (int, default=30): window for the summary (min 7, max 365)
    - `top_k` (int, default=10): number of top-selling products to return
    - `dead_k` (int, default=10): number of dead/unsold products to return
    - `deadstock_days` (int, default=60): days since last sale to consider a product dead

  - Response (InventorySummary):
```json
{
  "period_days": 30,
  "generated_at": "2026-05-24T12:00:00Z",
  "total_sales": 1234,
  "total_revenue": 45678.90,
  "monthly_trend": [
    {"date": "2026-04-25", "sales": 20, "revenue": 800.0},
    {"date": "2026-04-26", "sales": 25, "revenue": 950.0}
  ],
  "dead_products": [
    {"product_id": 12, "name": "Expired Milk", "days_unsold": 120, "stock_quantity": 30}
  ],
  "top_products": [
    {"product_id": 3, "name": "Sugar 5kg", "quantity_sold": 250, "revenue": 12500.0}
  ]
}
```

Chatbot (RAG)
- `POST /chat/` — interact with AI assistant. Body: `{"message": "..."}`. Response: `{"reply": "..."}`. The backend may include sources or metadata in advanced responses.

Voice (optional)
- If implemented, `POST /voice` or `POST /voice/upload` accepts multipart `audio/*` and returns an upload record or transcription job id.

Usage examples
--------------

Curl: get inventory insights
```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8000/api/v1/analytics/inventory-insights?period_days=30&top_k=10&dead_k=10"
```

Create a sale (example)
```bash
curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"product_id": 3, "quantity_sold": 2, "unit_price": 50, "total_amount": 100}' \
  http://localhost:8000/api/v1/sales/
```

Notes for frontend implementers
------------------------------
- Prefer server-side pagination for large lists; use `page`/`per_page` and include total counts for UI.
- For `inventory-insights` request the query params shown and expect `monthly_trend` to contain `period_days` entries (one per day).
- Protect sensitive endpoints with JWT and use `CurrentStaff` dependency for role checks.
- Use OpenAPI docs (FastAPI `/docs`) for live schema inspection during development.

Where to find schemas
---------------------
- Pydantic schemas are under `app/schemas/` (e.g., `app/schemas/product.py`, `app/schemas/sales_record.py`, `app/schemas/analytics.py`). Use them as the source of truth for request/response shapes.

If you want, I can also generate a Postman collection or OpenAPI export trimmed for frontend usage.
