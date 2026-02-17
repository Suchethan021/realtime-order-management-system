import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type OrderItemRow = {
  id: string
  menu_item_id: string
  quantity: number
  price_snapshot: number
}

type OrderRow = {
  id: string
  customer_name: string
  address: string
  phone: string
  total_amount: number
  status_id: string
  created_at: string
  updated_at: string
}

function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) {
    return new Response(JSON.stringify({ error: 'Missing query param: id' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!isValidUuid(id)) {
    return new Response(JSON.stringify({ error: 'id must be a valid UUID' }), {
      status: 400,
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

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, customer_name, address, phone, total_amount, status_id, created_at, updated_at')
    .eq('id', id)
    .single()

  if (orderError || !order) {
    return new Response(JSON.stringify({ error: 'Order not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('id, menu_item_id, quantity, price_snapshot')
    .eq('order_id', id)

  if (itemsError) {
    return new Response(JSON.stringify({ error: 'Failed to fetch order items' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const { data: status, error: statusError } = await supabase
    .from('order_statuses')
    .select('id, code, label, sort_order')
    .eq('id', (order as unknown as OrderRow).status_id)
    .single()

  if (statusError || !status) {
    return new Response(JSON.stringify({ error: 'Failed to resolve order status' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  return new Response(
    JSON.stringify({ order: order as unknown as OrderRow, items: (items ?? []) as unknown as OrderItemRow[], status }),
    {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    },
  )
})
