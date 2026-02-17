import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type MenuItemRow = {
  id: string
  price: number
  is_active: boolean
}

type CreateOrderItem = {
  menu_item_id: string
  quantity: number
}

type CreateOrderBody = {
  customer_name: string
  address: string
  phone: string
  items: CreateOrderItem[]
}

function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

function normalizePhone(value: string): string {
  return value.trim().replace(/[\s\-()]/g, '')
}

function isValidPhone(value: string): boolean {
  const digits = normalizePhone(value)
  return /^\+?\d{10,15}$/.test(digits)
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let body: CreateOrderBody
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const customerName = String(body.customer_name ?? '').trim()
  const address = String(body.address ?? '').trim()
  const phone = String(body.phone ?? '').trim()

  if (!customerName || !address || !phone) {
    return new Response(JSON.stringify({ error: 'Missing required fields: customer_name, address, phone' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (customerName.length < 2 || customerName.length > 100) {
    return new Response(JSON.stringify({ error: 'customer_name must be between 2 and 100 characters' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (address.length < 5 || address.length > 300) {
    return new Response(JSON.stringify({ error: 'address must be between 5 and 300 characters' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!isValidPhone(phone)) {
    return new Response(JSON.stringify({ error: 'phone must be a valid phone number (10-15 digits)' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return new Response(JSON.stringify({ error: 'items must be a non-empty array' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (body.items.length > 50) {
    return new Response(JSON.stringify({ error: 'items must contain 50 or fewer items' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  for (const item of body.items) {
    const qty = (item as any)?.quantity
    if (!item?.menu_item_id || typeof item.menu_item_id !== 'string' || !isValidUuid(item.menu_item_id)) {
      return new Response(JSON.stringify({ error: 'Each item must have a valid UUID menu_item_id' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (typeof qty !== 'number' || !Number.isInteger(qty) || qty <= 0 || qty > 50) {
      return new Response(JSON.stringify({ error: 'Each item must have menu_item_id and quantity > 0' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  const { data: statusRow, error: statusError } = await supabase
    .from('order_statuses')
    .select('id')
    .eq('code', 'ORDER_RECEIVED')
    .single()

  if (statusError || !statusRow) {
    return new Response(JSON.stringify({ error: 'Failed to resolve ORDER_RECEIVED status' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const uniqueIds = Array.from(new Set(body.items.map((i) => i.menu_item_id)))

  const { data: menuItems, error: menuError } = await supabase
    .from('menu_items')
    .select('id, price, is_active')
    .in('id', uniqueIds)

  if (menuError || !menuItems) {
    return new Response(JSON.stringify({ error: 'Failed to fetch menu items' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const typedMenuItems = menuItems as unknown as MenuItemRow[]
  const menuById = new Map(typedMenuItems.map((m) => [m.id, m]))

  let totalAmount = 0
  const orderItemsPayload: { menu_item_id: string; quantity: number; price_snapshot: number }[] = []

  for (const item of body.items) {
    const menu = menuById.get(item.menu_item_id)
    if (!menu || menu.is_active !== true) {
      return new Response(JSON.stringify({ error: `Invalid or inactive menu_item_id: ${item.menu_item_id}` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const price = Number(menu.price)
    if (!Number.isFinite(price) || price <= 0) {
      return new Response(JSON.stringify({ error: `Invalid price for menu_item_id: ${item.menu_item_id}` }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    totalAmount += price * item.quantity
    orderItemsPayload.push({ menu_item_id: item.menu_item_id, quantity: item.quantity, price_snapshot: price })
  }

  if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
    return new Response(JSON.stringify({ error: 'Invalid order total_amount' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (totalAmount > 1_000_000) {
    return new Response(JSON.stringify({ error: 'Order total_amount exceeds allowed maximum' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const { data: orderRow, error: orderError } = await supabase
    .from('orders')
    .insert({
      customer_name: customerName,
      address,
      phone: normalizePhone(phone),
      status_id: statusRow.id,
      total_amount: totalAmount,
    })
    .select('id')
    .single()

  if (orderError || !orderRow) {
    return new Response(JSON.stringify({ error: 'Failed to create order' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const { error: itemsError } = await supabase.from('order_items').insert(
    orderItemsPayload.map((i) => ({
      order_id: orderRow.id,
      menu_item_id: i.menu_item_id,
      quantity: i.quantity,
      price_snapshot: i.price_snapshot,
    })),
  )

  if (itemsError) {
    return new Response(JSON.stringify({ error: 'Failed to create order items' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  return new Response(JSON.stringify({ order_id: orderRow.id }), {
    status: 201,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
