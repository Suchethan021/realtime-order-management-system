
import { useEffect } from 'react'

import { supabase } from '../lib/supabaseClient'

export function useOrderRealtime(orderId: string | undefined, onUpdated: () => void) {
  useEffect(() => {
    if (!orderId) return

    const channel = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        () => {
          onUpdated()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [orderId, onUpdated])
}

