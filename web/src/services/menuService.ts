
import { supabase } from '../lib/supabaseClient'
import type { MenuItem } from '../types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export async function fetchMenu(): Promise<MenuItem[]> {
  const { data: sessionData } = await supabase.auth.getSession()
  const accessToken = sessionData.session?.access_token

  const res = await fetch(`${supabaseUrl}/functions/v1/get-menu`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
  })

  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.error ?? 'Failed to fetch menu')

  const items = (json?.items ?? json?.data ?? []) as MenuItem[]
  return items
}
