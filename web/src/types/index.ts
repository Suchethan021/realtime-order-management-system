
export type Category = {
  id: string
  name: string
  slug: string
}

export type MenuItem = {
  id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  is_active: boolean
  created_at: string
  category?: Category | null
}

export type CartItem = {
  item: MenuItem
  quantity: number
}

export type OrderStatus = {
  id: string
  code: string
  label: string
  sort_order: number
}

export type Order = {
  id: string
  customer_name: string
  address: string
  phone: string
  total_amount: number
  status_id: string
  created_at: string
  updated_at: string
}

export type OrderItem = {
  id: string
  menu_item_id: string
  quantity: number
  price_snapshot: number
}

