"""
Analytics — API_Contracts.md section 7

GET /api/analytics/{artisan_id} ->
{
  "total_views": 214,
  "total_inquiries": 18,
  "total_orders": 6,
  "trending_categories": ["pottery", "textiles"],
  "monthly_sales": [{ "month": "June", "sales": 3200 }, ...]
}

FLAGGED GAP (see chat message): nothing in API_Contracts.md ever
increments a "view" or "inquiry" counter — there's no endpoint for the
app to call when a buyer views a product or sends an inquiry. So:
  - total_orders, trending_categories, and monthly_sales are computed
    for real from the products/orders already stored in Firestore.
  - total_views / total_inquiries are returned as 0 for now, since
    there is currently no data source for them.
If you want these to be real numbers, we need to add tracking
endpoints (e.g. POST /api/products/{id}/view) — tell me and I'll add
them rather than inventing fake counters here.
"""

from collections import Counter, defaultdict

from fastapi import APIRouter

from firebase_setup import db

router = APIRouter()

PRODUCTS_COLLECTION = "products"
ORDERS_COLLECTION = "orders"

MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]


@router.get("/api/analytics/{artisan_id}")
def get_analytics(artisan_id: str):
    products = list(
        db.collection(PRODUCTS_COLLECTION)
        .where("artisan_id", "==", artisan_id)
        .get()
    )
    product_docs = [p.to_dict() for p in products]
    product_ids = {p["product_id"] for p in product_docs if "product_id" in p}

    orders = list(
        db.collection(ORDERS_COLLECTION)
        .where("artisan_id", "==", artisan_id)
        .get()
    )
    order_docs = [o.to_dict() for o in orders]

    total_orders = len(order_docs)

    category_counts = Counter(p.get("category") for p in product_docs if p.get("category"))
    trending_categories = [cat for cat, _ in category_counts.most_common()]

    monthly_totals = defaultdict(float)
    for order in order_docs:
        created_at = order.get("created_at", "")
        product = next((p for p in product_docs if p.get("product_id") == order.get("product_id")), None)
        price = (product or {}).get("price_final", 0)
        quantity = order.get("quantity", 1)

        month_label = None
        if created_at:
            try:
                month_index = int(created_at[5:7]) - 1
                month_label = MONTH_NAMES[month_index]
            except (ValueError, IndexError):
                month_label = None

        if month_label:
            monthly_totals[month_label] += price * quantity

    monthly_sales = [{"month": m, "sales": s} for m, s in monthly_totals.items()]

    return {
        "total_views": 0,  # no tracking endpoint exists yet - see module docstring
        "total_inquiries": 0,  # no tracking endpoint exists yet - see module docstring
        "total_orders": total_orders,
        "trending_categories": trending_categories,
        "monthly_sales": monthly_sales,
    }
