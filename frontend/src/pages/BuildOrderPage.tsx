import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiGet, apiPost } from '../api/client'
import { ApiError, type CheckoutItem, type CheckoutResponse, type Supplier } from '../api/types'
import { ErrorState } from '../components/ErrorState'
import { LoadingState } from '../components/LoadingState'
import { SupplierCard } from '../components/SupplierCard'

type State = { status: 'loading' } | { status: 'success'; data: Supplier[] } | { status: 'error'; message: string }

interface CartLine {
  supplierId: string
  quantity: number
}

export function BuildOrderPage() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [cart, setCart] = useState<Record<string, CartLine>>({})
  const [checkingOut, setCheckingOut] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<CheckoutResponse | null>(null)

  const load = useCallback(() => {
    setState({ status: 'loading' })
    apiGet<Supplier[]>('/ops/suppliers')
      .then((data) => {
        setState({ status: 'success', data })
        const initialCart: Record<string, CartLine> = {}
        const byProduct = new Map<string, Supplier[]>()
        for (const supplier of data) {
          for (const product of supplier.products_supplied) {
            byProduct.set(product, [...(byProduct.get(product) ?? []), supplier])
          }
        }
        for (const [product, suppliers] of byProduct) {
          const best = [...suppliers].sort((a, b) => b.rating - a.rating)[0]
          initialCart[product] = { supplierId: best.id, quantity: 0 }
        }
        setCart(initialCart)
      })
      .catch((error: unknown) => {
        const message = error instanceof ApiError ? error.message : 'Unable to reach the backend API.'
        setState({ status: 'error', message })
      })
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const productsMap = useMemo(() => {
    const map = new Map<string, Supplier[]>()
    if (state.status !== 'success') return map
    for (const supplier of state.data) {
      for (const product of supplier.products_supplied) {
        map.set(product, [...(map.get(product) ?? []), supplier])
      }
    }
    return map
  }, [state])

  const suppliersById = useMemo(() => {
    const map = new Map<string, Supplier>()
    if (state.status === 'success') {
      for (const supplier of state.data) map.set(supplier.id, supplier)
    }
    return map
  }, [state])

  const orderTotal = useMemo(() => {
    let total = 0
    for (const [, line] of Object.entries(cart)) {
      if (line.quantity <= 0) continue
      const supplier = suppliersById.get(line.supplierId)
      if (supplier) total += supplier.price_per_unit * line.quantity
    }
    return total
  }, [cart, suppliersById])

  if (state.status === 'loading') {
    return <LoadingState label="Loading suppliers…" />
  }

  if (state.status === 'error') {
    return <ErrorState message={state.message} onRetry={load} />
  }

  const setQuantity = (product: string, quantity: number) => {
    setCart((prev) => ({ ...prev, [product]: { ...prev[product], quantity: Math.max(0, quantity) } }))
  }

  const setSupplier = (product: string, supplierId: string) => {
    setCart((prev) => ({ ...prev, [product]: { ...prev[product], supplierId } }))
  }

  const handleCheckout = async () => {
    const items: CheckoutItem[] = Object.entries(cart)
      .filter(([, line]) => line.quantity > 0)
      .map(([product, line]) => ({ product, supplier_id: line.supplierId, quantity: line.quantity }))

    if (items.length === 0) return

    setCheckingOut(true)
    setCheckoutError(null)
    try {
      const response = await apiPost<CheckoutResponse>('/ops/checkout', { items })
      setReceipt(response)
    } catch (error: unknown) {
      setCheckoutError(error instanceof ApiError ? error.message : 'Checkout failed. Please try again.')
    } finally {
      setCheckingOut(false)
    }
  }

  if (receipt) {
    return (
      <section className="ops-section">
        <h2>Order confirmed</h2>
        <p className="recommendation-reason">Order total: ${receipt.order_total.toFixed(2)}</p>
        <ul className="recommendation-list">
          {receipt.orders.map((order) => (
            <li key={order.order_id} className="recommendation">
              <div className="recommendation-header">
                <strong>
                  {order.quantity}× {order.product} from {order.supplier_name}
                </strong>
              </div>
              <p className="recommendation-reason">Line total: ${order.line_total.toFixed(2)}</p>
              <Link to={`/tracking/${order.order_id}`}>
                <button type="button">Track this order</button>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const hasItems = Object.values(cart).some((line) => line.quantity > 0)

  return (
    <section className="ops-section">
      <h2>Build Your Order</h2>
      <div className="order-builder-grid">
        {[...productsMap.entries()].map(([product, suppliers]) => {
          const line = cart[product]
          const sorted = [...suppliers].sort((a, b) => b.rating - a.rating)
          const selectedSupplier = suppliersById.get(line?.supplierId ?? '')
          return (
            <div key={product} className="order-builder-product">
              <div className="order-builder-product-header">
                <strong className="order-builder-product-name">{product}</strong>
                {selectedSupplier && (
                  <span className="order-builder-product-price">
                    ${selectedSupplier.price_per_unit}/{selectedSupplier.unit}
                  </span>
                )}
              </div>
              <div className="supplier-grid supplier-grid-compact">
                {sorted.map((supplier) => (
                  <SupplierCard
                    key={supplier.id}
                    supplier={supplier}
                    selected={line?.supplierId === supplier.id}
                    onSelect={() => setSupplier(product, supplier.id)}
                  />
                ))}
              </div>
              <div className="quantity-stepper">
                <button type="button" onClick={() => setQuantity(product, (line?.quantity ?? 0) - 1)}>
                  −
                </button>
                <span>{line?.quantity ?? 0}</span>
                <button type="button" onClick={() => setQuantity(product, (line?.quantity ?? 0) + 1)}>
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="order-total-bar">
        <span>Order Total</span>
        <strong>${orderTotal.toFixed(2)}</strong>
      </div>

      {checkoutError && <p className="state-error">{checkoutError}</p>}

      <button type="button" disabled={!hasItems || checkingOut} onClick={handleCheckout}>
        {checkingOut ? 'Placing order…' : 'Continue to Checkout →'}
      </button>
    </section>
  )
}
