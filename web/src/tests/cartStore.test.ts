import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from '../store/cartStore'
import type { MenuItem } from '../types'

const mockItem: MenuItem = {
    id: 'item-1',
    name: 'Margherita Pizza',
    description: 'Classic cheese pizza',
    price: 299,
    image_url: null,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    category: { id: 'cat-1', name: 'Pizza', slug: 'pizza' },
}

const mockItem2: MenuItem = {
    id: 'item-2',
    name: 'Chicken Burger',
    description: 'Juicy chicken burger',
    price: 199,
    image_url: null,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    category: { id: 'cat-2', name: 'Burger', slug: 'burger' },
}

describe('cartStore', () => {
    beforeEach(() => {
        useCartStore.getState().clear()
    })

    it('starts with an empty cart', () => {
        const state = useCartStore.getState()
        expect(state.asList()).toHaveLength(0)
        expect(state.totalItems()).toBe(0)
        expect(state.totalAmount()).toBe(0)
    })

    it('adds an item to the cart', () => {
        useCartStore.getState().add(mockItem)
        const state = useCartStore.getState()
        expect(state.asList()).toHaveLength(1)
        expect(state.items['item-1']?.quantity).toBe(1)
    })

    it('increments quantity when adding the same item again', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.add(mockItem)
        const state = useCartStore.getState()
        expect(state.items['item-1']?.quantity).toBe(2)
        expect(state.asList()).toHaveLength(1)
    })

    it('removes an item from the cart', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.add(mockItem2)
        store.remove('item-1')
        const state = useCartStore.getState()
        expect(state.asList()).toHaveLength(1)
        expect(state.items['item-1']).toBeUndefined()
        expect(state.items['item-2']?.quantity).toBe(1)
    })

    it('sets quantity of an item', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.setQuantity('item-1', 5)
        expect(useCartStore.getState().items['item-1']?.quantity).toBe(5)
    })

    it('removes item when quantity is set to 0', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.setQuantity('item-1', 0)
        expect(useCartStore.getState().items['item-1']).toBeUndefined()
        expect(useCartStore.getState().asList()).toHaveLength(0)
    })

    it('removes item when quantity is set to negative', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.setQuantity('item-1', -1)
        expect(useCartStore.getState().items['item-1']).toBeUndefined()
    })

    it('does nothing when setting quantity for non-existent item', () => {
        useCartStore.getState().setQuantity('non-existent', 5)
        expect(useCartStore.getState().asList()).toHaveLength(0)
    })

    it('clears the entire cart', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.add(mockItem2)
        store.clear()
        const state = useCartStore.getState()
        expect(state.asList()).toHaveLength(0)
        expect(state.totalItems()).toBe(0)
        expect(state.totalAmount()).toBe(0)
    })

    it('calculates totalItems correctly', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.add(mockItem)
        store.add(mockItem2)
        expect(useCartStore.getState().totalItems()).toBe(3)
    })

    it('calculates totalAmount correctly', () => {
        const store = useCartStore.getState()
        store.add(mockItem) // 299
        store.add(mockItem) // 299
        store.add(mockItem2) // 199
        // 299 * 2 + 199 * 1 = 797
        expect(useCartStore.getState().totalAmount()).toBe(797)
    })

    it('returns items as a list', () => {
        const store = useCartStore.getState()
        store.add(mockItem)
        store.add(mockItem2)
        const list = useCartStore.getState().asList()
        expect(list).toHaveLength(2)
        expect(list.map((i) => i.item.id).sort()).toEqual(['item-1', 'item-2'])
    })
})
