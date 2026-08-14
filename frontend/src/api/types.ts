export interface HealthResponse {
  status: string
  service: string
  version: string
}

export interface InventoryView {
  product: string
  current_quantity: number
  avg_usage_per_hour: number
  minimum_required_quantity: number
  estimated_remaining_hours: number
  status: 'healthy' | 'at_risk' | 'critical'
}

export interface OrderView {
  id: string
  supplier_name: string
  product: string
  quantity: number
  expected_delivery: string
  current_eta: string
  status: 'on_time' | 'delayed' | 'at_risk' | 'delivered'
  delay_info: string | null
}

export interface Recommendation {
  id: string
  product: string
  order_id: string | null
  severity: string
  message: string
  reason: string
  backup_supplier_id: string | null
  status: 'pending' | 'accepted'
  created_at: string
  accepted_at: string | null
}

export interface Supplier {
  id: string
  name: string
  products_supplied: string[]
  reliability_status: 'reliable' | 'inconsistent'
  contact_info: string
  rating: number
  distance_km: number
  tags: string[]
  price_per_unit: number
  unit: string
}

export interface DashboardResponse {
  delivery_summary: Record<string, number>
  inventory: InventoryView[]
  orders: OrderView[]
  recommendations: Recommendation[]
}

export interface CheckoutItem {
  product: string
  supplier_id: string
  quantity: number
}

export interface CheckoutOrderResult {
  order_id: string
  product: string
  supplier_id: string
  supplier_name: string
  quantity: number
  unit_price: number
  line_total: number
  eta: string
}

export interface CheckoutResponse {
  orders: CheckoutOrderResult[]
  order_total: number
}

export type TrackingStage = 'preparing' | 'distribution_center' | 'out_for_delivery' | 'delivered'

export interface OrderTracking {
  order_id: string
  product: string
  supplier_name: string
  quantity: number
  stage: TrackingStage
  progress: number
  minutes_remaining: number
  eta: string
  status: string
  delay_info: string | null
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}

export interface ChatResponse {
  reply: string
  quick_replies: string[]
}

export type ApiErrorKind = 'config' | 'network' | 'timeout' | 'http' | 'parse'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(message: string, kind: ApiErrorKind, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}
