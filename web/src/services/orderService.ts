import type { Order, OrderItem, OrderStatus } from '../types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export type CreateOrderPayload = {
  customer_name: string
  address: string
  phone: string
  items: { menu_item_id: string; quantity: number }[]
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  return {
    'Content-Type': 'application/json',
    apikey: supabaseAnonKey,
  }
}

export async function createOrder(payload: CreateOrderPayload): Promise<{ order_id: string }> {
  const headers = await getAuthHeaders()
  const res = await fetch(`${supabaseUrl}/functions/v1/create-order`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.error ?? 'Failed to create order')
  return json as { order_id: string }
}

export async function getOrder(id: string): Promise<{ order: Order; items: OrderItem[]; status: OrderStatus }> {
  const headers = await getAuthHeaders()
  const res = await fetch(
    `${supabaseUrl}/functions/v1/get-order?id=${encodeURIComponent(id)}`,
    { method: 'GET', headers },
  )
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.error ?? 'Failed to fetch order')
  return json as { order: Order; items: OrderItem[]; status: OrderStatus }
}

export async function updateOrderStatus(order_id: string, status_code: string) {
  const headers = await getAuthHeaders()
  const res = await fetch(`${supabaseUrl}/functions/v1/update-order-status`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ order_id, status_code }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.error ?? 'Failed to update order status')
  return json
}
