from app.ops import logic, store
from app.ops.models import Supplier

QUICK_REPLIES = ["Find egg suppliers", "Track my delivery", "Best flour deals"]


def _format_supplier_line(supplier: Supplier) -> str:
    return f"{supplier.name} (★{supplier.rating:g}, {supplier.distance_km:g}km) — ${supplier.price_per_unit:g}/{supplier.unit}"


def _suppliers_for(product: str) -> list[Supplier]:
    return [s for s in store.suppliers.values() if product in s.products_supplied]


def respond(message: str) -> tuple[str, list[str]]:
    text = message.lower()

    if "egg" in text:
        suppliers = sorted(_suppliers_for("eggs"), key=lambda s: -s.rating)
        if not suppliers:
            return "I couldn't find any egg suppliers right now.", QUICK_REPLIES
        lines = "\n".join(f"- {_format_supplier_line(s)}" for s in suppliers)
        return f"Here are egg suppliers near you:\n{lines}", QUICK_REPLIES

    if "flour" in text:
        suppliers = sorted(_suppliers_for("flour"), key=lambda s: s.price_per_unit)
        if not suppliers:
            return "I couldn't find any flour suppliers right now.", QUICK_REPLIES
        best = suppliers[0]
        return (
            f"{best.name} has the best flour price at ${best.price_per_unit:g}/{best.unit}. "
            "Orders over 50kg usually get a 10% bulk discount. Shall I check availability?",
            QUICK_REPLIES,
        )

    if "milk" in text:
        suppliers = sorted(_suppliers_for("milk"), key=lambda s: -s.rating)
        if not suppliers:
            return "I couldn't find any milk suppliers right now.", QUICK_REPLIES
        lines = "\n".join(f"- {_format_supplier_line(s)}" for s in suppliers)
        return f"Here are milk suppliers near you:\n{lines}", QUICK_REPLIES

    if "track" in text or "deliver" in text:
        active_orders = sorted(
            store.orders.values(),
            key=lambda o: store.deliveries[o.id].eta if o.id in store.deliveries else o.expected_delivery,
        )
        if not active_orders:
            return "You don't have any active orders right now.", QUICK_REPLIES
        order = active_orders[0]
        delivery = store.deliveries.get(order.id)
        eta = delivery.eta if delivery else order.expected_delivery
        minutes = max(int(logic.hours_until(eta) * 60), 0)
        if minutes <= 0:
            return f"Your latest order ({order.product}) has arrived!", QUICK_REPLIES
        return f"Your latest order ({order.product}) is on its way. Estimated arrival: {minutes} min.", QUICK_REPLIES

    if "restock" in text or "shortage" in text or "low" in text:
        low_items = [item for item in store.inventory.values() if logic.is_below_minimum(item)]
        if not low_items:
            return "Everything's well stocked right now — no restocking needed.", QUICK_REPLIES
        lines = "\n".join(
            f"- {item.product}: {item.current_quantity:g} left (min {item.minimum_required_quantity:g})"
            for item in low_items
        )
        return f"These items need restocking:\n{lines}", QUICK_REPLIES

    if "price" in text or "deal" in text or "cheap" in text:
        cheapest = min(store.suppliers.values(), key=lambda s: s.price_per_unit, default=None)
        if cheapest is None:
            return "I don't have pricing info right now.", QUICK_REPLIES
        return (
            f"Best current deal: {cheapest.name} at ${cheapest.price_per_unit:g}/{cheapest.unit} "
            f"for {cheapest.products_supplied[0]}.",
            QUICK_REPLIES,
        )

    if "thank" in text:
        return "You're welcome! Let me know if you need anything else.", QUICK_REPLIES

    return (
        "Could you be more specific — are you asking about ordering, tracking, or finding suppliers?",
        QUICK_REPLIES,
    )
