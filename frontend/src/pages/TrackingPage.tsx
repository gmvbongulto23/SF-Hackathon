import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiGet } from '../api/client'
import { ApiError, type OrderTracking, type TrackingStage } from '../api/types'
import { ErrorState } from '../components/ErrorState'
import { LoadingState } from '../components/LoadingState'

type State = { status: 'loading' } | { status: 'success'; data: OrderTracking } | { status: 'error'; message: string }

const STAGES: { key: TrackingStage; label: string }[] = [
  { key: 'preparing', label: 'Supplier' },
  { key: 'distribution_center', label: 'Distribution Center' },
  { key: 'out_for_delivery', label: 'Your Business' },
]

const STAGE_ORDER: TrackingStage[] = ['preparing', 'distribution_center', 'out_for_delivery', 'delivered']

function stageReached(current: TrackingStage, target: TrackingStage): boolean {
  return STAGE_ORDER.indexOf(current) >= STAGE_ORDER.indexOf(target)
}

const STAGE_MESSAGE: Record<TrackingStage, string> = {
  preparing: 'Your order is being packed with care.',
  distribution_center: 'Your order is on its way to the distribution center.',
  out_for_delivery: 'Your order is on its way to you!',
  delivered: 'All done! Enjoy your fresh ingredients.',
}

export function TrackingPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const [state, setState] = useState<State>({ status: 'loading' })

  const load = useCallback(() => {
    if (!orderId) return
    apiGet<OrderTracking>(`/ops/orders/${orderId}/tracking`)
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        const message = error instanceof ApiError ? error.message : 'Unable to reach the backend API.'
        setState({ status: 'error', message })
      })
  }, [orderId])

  useEffect(() => {
    load()
    const interval = setInterval(load, 15000)
    return () => clearInterval(interval)
  }, [load])

  if (state.status === 'loading') {
    return <LoadingState label="Loading tracking…" />
  }

  if (state.status === 'error') {
    return <ErrorState message={state.message} onRetry={load} />
  }

  const { data } = state
  const isDelivered = data.stage === 'delivered'

  return (
    <section className="ops-section">
      <p className="tracking-eyebrow">Live Delivery Tracking</p>
      <h2>{isDelivered ? 'Order Delivered!' : 'Your Order is Moving'}</h2>
      {!isDelivered && (
        <p className="tracking-eta">
          {data.minutes_remaining >= 60
            ? `About ${Math.round(data.minutes_remaining / 60)}h away`
            : `~${data.minutes_remaining} min remaining`}
        </p>
      )}

      <div className="tracking-stages">
        {STAGES.map((stage) => {
          const reached = stageReached(data.stage, stage.key)
          return (
            <div key={stage.key} className={`tracking-stage${reached ? ' tracking-stage-reached' : ''}`}>
              <div className="tracking-stage-circle">{reached ? '✓' : ''}</div>
              <span>{stage.label}</span>
            </div>
          )
        })}
      </div>

      <div className="tracking-status-card">
        <strong>{data.product}</strong> from {data.supplier_name} — {data.quantity} units
        <p>{STAGE_MESSAGE[data.stage]}</p>
        {data.delay_info && <p className="state-error">{data.delay_info}</p>}
      </div>
    </section>
  )
}
