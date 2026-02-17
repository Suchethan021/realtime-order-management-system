
import { create } from 'zustand'

import type { CartItem, MenuItem } from '../types'

type CartState = {
  items: Record<string, CartItem>
  add: (item: MenuItem) => void
  remove: (menuItemId: string) => void
  setQuantity: (menuItemId: string, quantity: number) => void
  clear: () => void
  totalItems: () => number
  totalAmount: () => number
  asList: () => CartItem[]
}

export const useCartStore = create<CartState>((set, get) => ({
  items: {},
  add: (item) =>
    set((state) => {
      const existing = state.items[item.id]
      const nextQty = (existing?.quantity ?? 0) + 1
      return {
        items: {
          ...state.items,
          [item.id]: { item, quantity: nextQty },
        },
      }
    }),
  remove: (menuItemId) =>
    set((state) => {
      const next = { ...state.items }
      delete next[menuItemId]
      return { items: next }
    }),
  setQuantity: (menuItemId, quantity) =>
    set((state) => {
      const existing = state.items[menuItemId]
      if (!existing) return state
      if (quantity <= 0) {
        const next = { ...state.items }
        delete next[menuItemId]
        return { items: next }
      }
      return {
        items: {
          ...state.items,
          [menuItemId]: { ...existing, quantity },
        },
      }
    }),
  clear: () => set({ items: {} }),
  totalItems: () => Object.values(get().items).reduce((acc, i) => acc + i.quantity, 0),
  totalAmount: () =>
    Object.values(get().items).reduce((acc, i) => acc + Number(i.item.price) * i.quantity, 0),
  asList: () => Object.values(get().items),
}))

