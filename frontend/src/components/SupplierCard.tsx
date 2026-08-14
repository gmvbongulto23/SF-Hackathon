import type { Supplier } from '../api/types'

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating)
  return (
    <span className="supplier-stars" aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(full)}
      {'☆'.repeat(5 - full)}
    </span>
  )
}

interface SupplierCardProps {
  supplier: Supplier
  selected?: boolean
  onSelect?: () => void
}

export function SupplierCard({ supplier, selected, onSelect }: SupplierCardProps) {
  const isSelectable = onSelect !== undefined
  return (
    <div
      className={`supplier-card${selected ? ' supplier-card-selected' : ''}${isSelectable ? ' supplier-card-selectable' : ''}`}
      onClick={onSelect}
      role={isSelectable ? 'button' : undefined}
      tabIndex={isSelectable ? 0 : undefined}
    >
      <div className="supplier-card-header">
        <strong>{supplier.name}</strong>
        <Stars rating={supplier.rating} />
      </div>
      <div className="supplier-card-meta">
        <span>{supplier.distance_km}km</span>
        {supplier.tags.map((tag) => (
          <span key={tag} className="supplier-tag">
            {tag}
          </span>
        ))}
      </div>
      <div className="supplier-card-footer">
        <span className="supplier-card-price">
          ${supplier.price_per_unit}/{supplier.unit}
        </span>
        <span
          className={`status-pill ${supplier.reliability_status === 'reliable' ? 'status-healthy' : 'status-at_risk'}`}
        >
          {supplier.reliability_status}
        </span>
      </div>
    </div>
  )
}
