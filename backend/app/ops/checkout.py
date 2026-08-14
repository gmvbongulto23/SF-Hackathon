from datetime import datetime, timedelta

from app.ops import store
from app.ops.models import CheckoutItem, CheckoutOrderResult, Delivery, Order, OrderStatus


def checkout(items: list[CheckoutItem]) -> tuple[list[CheckoutOrderResult], float]:
    """Creates a real order + delivery per line item and returns a receipt."""
    now = datetime.utcnow()
    results: list[CheckoutOrderResult] = []
    order_total = 0.0

    for item in items:
        supplier = store.suppliers.get(item.supplier_id)
        if supplier is None:
            raise ValueError(f"Unknown supplier_id '{item.supplier_id}'")
        if item.product not in supplier.products_supplied:
            raise ValueError(f"Supplier '{supplier.name}' does not supply '{item.product}'")
        if item.quantity <= 0:
            raise ValueError("quantity must be positive")

        order_id = store.new_id()
        eta = now + timedelta(minutes=45 + supplier.distance_km * 6)
        line_total = round(supplier.price_per_unit * item.quantity, 2)

        store.orders[order_id] = Order(
            id=order_id,
            supplier_id=supplier.id,
            product=item.product,
            quantity=item.quantity,
            order_date=now,
            expected_delivery=eta,
            status=OrderStatus.ON_TIME,
        )
        store.deliveries[order_id] = Delivery(order_id=order_id, eta=eta, status=OrderStatus.ON_TIME)

        results.append(
            CheckoutOrderResult(
                order_id=order_id,
                product=item.product,
                supplier_id=supplier.id,
                supplier_name=supplier.name,
                quantity=item.quantity,
                unit_price=supplier.price_per_unit,
                line_total=line_total,
                eta=eta,
            )
        )
        order_total += line_total

    return results, round(order_total, 2)
