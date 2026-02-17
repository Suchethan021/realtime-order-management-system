import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock the Supabase client module
vi.mock('../lib/supabaseClient', () => ({
    supabase: {
        auth: {
            getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
        },
    },
}))

// Store environment vars for tests
const MOCK_SUPABASE_URL = 'https://test-project.supabase.co'
const MOCK_SUPABASE_ANON_KEY = 'test-anon-key-1234'

// Mock import.meta.env
vi.stubEnv('VITE_SUPABASE_URL', MOCK_SUPABASE_URL)
vi.stubEnv('VITE_SUPABASE_ANON_KEY', MOCK_SUPABASE_ANON_KEY)

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

describe('orderService', () => {
    beforeEach(() => {
        mockFetch.mockReset()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('createOrder', () => {
        it('sends POST with correct payload and headers', async () => {
            const { createOrder } = await import('../services/orderService')

            const payload = {
                customer_name: 'John',
                address: '123 Main St',
                phone: '9876543210',
                items: [{ menu_item_id: 'item-1', quantity: 2 }],
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ order_id: 'order-123' }),
            })

            const result = await createOrder(payload)

            expect(mockFetch).toHaveBeenCalledWith(
                `${MOCK_SUPABASE_URL}/functions/v1/create-order`,
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify(payload),
                }),
            )

            // Check headers
            const callArgs = mockFetch.mock.calls[0]
            const headers = callArgs[1].headers
            expect(headers.apikey).toBe(MOCK_SUPABASE_ANON_KEY)
            expect(headers['Content-Type']).toBe('application/json')

            expect(result).toEqual({ order_id: 'order-123' })
        })

        it('throws on API error', async () => {
            const { createOrder } = await import('../services/orderService')

            mockFetch.mockResolvedValueOnce({
                ok: false,
                json: () => Promise.resolve({ error: 'Missing items' }),
            })

            await expect(
                createOrder({
                    customer_name: 'John',
                    address: '123 Main St',
                    phone: '9876543210',
                    items: [],
                }),
            ).rejects.toThrow('Missing items')
        })
    })

    describe('getOrder', () => {
        it('sends GET request with order ID in query string', async () => {
            const { getOrder } = await import('../services/orderService')

            const mockResponse = {
                order: { id: 'order-123', customer_name: 'Jane', total_amount: 500 },
                items: [{ id: 'oi-1', quantity: 2, price_snapshot: 250 }],
                status: { code: 'ORDER_RECEIVED', label: 'Order Received' },
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockResponse),
            })

            const result = await getOrder('order-123')

            expect(mockFetch).toHaveBeenCalledWith(
                `${MOCK_SUPABASE_URL}/functions/v1/get-order?id=order-123`,
                expect.objectContaining({ method: 'GET' }),
            )

            expect(result.order.id).toBe('order-123')
            expect(result.status.code).toBe('ORDER_RECEIVED')
        })

        it('throws on 404', async () => {
            const { getOrder } = await import('../services/orderService')

            mockFetch.mockResolvedValueOnce({
                ok: false,
                json: () => Promise.resolve({ error: 'Order not found' }),
            })

            await expect(getOrder('nonexistent')).rejects.toThrow('Order not found')
        })
    })

    describe('updateOrderStatus', () => {
        it('sends POST with order_id and status_code', async () => {
            const { updateOrderStatus } = await import('../services/orderService')

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ ok: true, order: { id: 'order-123' } }),
            })

            const result = await updateOrderStatus('order-123', 'PREPARING')

            expect(mockFetch).toHaveBeenCalledWith(
                `${MOCK_SUPABASE_URL}/functions/v1/update-order-status`,
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ order_id: 'order-123', status_code: 'PREPARING' }),
                }),
            )

            expect(result.ok).toBe(true)
        })

        it('throws on invalid status code', async () => {
            const { updateOrderStatus } = await import('../services/orderService')

            mockFetch.mockResolvedValueOnce({
                ok: false,
                json: () => Promise.resolve({ error: 'Invalid status_code' }),
            })

            await expect(
                updateOrderStatus('order-123', 'INVALID_STATUS'),
            ).rejects.toThrow('Invalid status_code')
        })

        it('sends correct headers including apikey', async () => {
            const { updateOrderStatus } = await import('../services/orderService')

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ ok: true }),
            })

            await updateOrderStatus('order-123', 'DELIVERED')

            const callArgs = mockFetch.mock.calls[0]
            const headers = callArgs[1].headers
            expect(headers.apikey).toBe(MOCK_SUPABASE_ANON_KEY)
            expect(headers['Content-Type']).toBe('application/json')
        })
    })
})

describe('menuService', () => {
    beforeEach(() => {
        mockFetch.mockReset()
    })

    it('fetchMenu calls the get-menu edge function via GET', async () => {
        const mockItems = [
            { id: 'item-1', name: 'Pizza', price: 299 },
            { id: 'item-2', name: 'Burger', price: 199 },
        ]

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: () => Promise.resolve({ items: mockItems }),
        })

        const { fetchMenu } = await import('../services/menuService')
        const result = await fetchMenu()

        expect(mockFetch).toHaveBeenCalledWith(
            `${MOCK_SUPABASE_URL}/functions/v1/get-menu`,
            expect.objectContaining({ method: 'GET' }),
        )

        expect(result).toHaveLength(2)
        expect(result[0].name).toBe('Pizza')
    })

    it('fetchMenu throws on error', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            json: () => Promise.resolve({ error: 'Service unavailable' }),
        })

        const { fetchMenu } = await import('../services/menuService')
        await expect(fetchMenu()).rejects.toThrow('Service unavailable')
    })
})
