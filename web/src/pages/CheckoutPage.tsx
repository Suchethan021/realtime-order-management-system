
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'

import { createOrder } from '../services/orderService'
import { useCartStore } from '../store/cartStore'
import { validateCheckoutForm, type CheckoutValidation } from '../lib/validators'

export function CheckoutPage() {
  const navigate = useNavigate()
  const cart = useCartStore(useShallow((s) => Object.values(s.items)))
  const clear = useCartStore((s) => s.clear)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const remove = useCartStore((s) => s.remove)

  const totalAmount = useMemo(() => {
    return cart.reduce((acc, c) => acc + Number(c.item.price) * c.quantity, 0)
  }, [cart])

  const [customerName, setCustomerName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [validation, setValidation] = useState<CheckoutValidation | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = validateCheckoutForm({
      customer_name: customerName,
      phone,
      address,
    })
    setValidation(result)
    if (!result.valid || cart.length === 0) return
    void submitOrder()
  }

  async function submitOrder() {
    setError(null)
    setSubmitting(true)
    try {
      const payload = {
        customer_name: customerName.trim(),
        address: address.trim(),
        phone: phone.trim(),
        items: cart.map((c) => ({
          menu_item_id: c.item.id,
          quantity: c.quantity,
        })),
      }
      const { order_id } = await createOrder(payload)
      clear()
      navigate(`/orders/${order_id}`)
    } catch {
      setError('Failed to place order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Header */}
      <header className="gradient-header">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍕</span>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              Checkout
            </h1>
          </div>
          <Link
            to="/"
            className="rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/30"
          >
            ← Back to Menu
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Cart Summary */}
          <div className="lg:col-span-3 animate-fade-in-up">
            <div className="card p-5">
              <h2 className="text-lg font-bold text-gray-900">
                Your Order ({cart.length} item{cart.length !== 1 ? 's' : ''})
              </h2>

              {cart.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-4xl">🛒</p>
                  <p className="mt-3 font-medium text-gray-600">
                    Your cart is empty
                  </p>
                  <Link
                    to="/"
                    className="mt-3 inline-block text-sm font-semibold hover:underline"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    Browse menu →
                  </Link>
                </div>
              ) : (
                <div className="mt-4 divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {cart.map((c) => (
                    <div
                      key={c.item.id}
                      className="flex items-center gap-4 py-4 animate-fade-in"
                    >
                      {c.item.image_url ? (
                        <img
                          src={c.item.image_url}
                          alt={c.item.name}
                          className="h-16 w-16 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg text-2xl"
                          style={{ background: 'var(--color-surface-alt)' }}
                        >
                          🍽️
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">
                          {c.item.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          ₹{Number(c.item.price).toFixed(0)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            setQuantity(c.item.id, c.quantity - 1)
                          }
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border text-sm font-bold transition-colors hover:bg-gray-100"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-semibold text-sm">
                          {c.quantity}
                        </span>
                        <button
                          onClick={() =>
                            setQuantity(c.item.id, c.quantity + 1)
                          }
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border text-sm font-bold transition-colors hover:bg-gray-100"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <p className="w-16 text-right font-bold text-gray-900">
                        ₹{(Number(c.item.price) * c.quantity).toFixed(0)}
                      </p>

                      <button
                        onClick={() => remove(c.item.id)}
                        className="cursor-pointer text-gray-400 transition-colors hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-4">
                    <span className="text-lg font-bold text-gray-900">
                      Total
                    </span>
                    <span
                      className="text-xl font-bold"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      ₹{totalAmount.toFixed(0)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Form */}
          <div className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <form onSubmit={handleSubmit} className="card p-5">
              <h2 className="text-lg font-bold text-gray-900">
                Delivery Details
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="mb-1 block text-sm font-medium text-gray-700"
                  >
                    Full Name
                  </label>
                  <input
                    id="customer-name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="John Doe"
                    className={`input-field ${validation?.errors.customer_name ? 'error' : ''
                      }`}
                  />
                  {validation?.errors.customer_name && (
                    <p className="mt-1 text-xs animate-slide-down" style={{ color: 'var(--color-error)' }}>
                      {validation.errors.customer_name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1 block text-sm font-medium text-gray-700"
                  >
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className={`input-field ${validation?.errors.phone ? 'error' : ''
                      }`}
                  />
                  {validation?.errors.phone && (
                    <p className="mt-1 text-xs animate-slide-down" style={{ color: 'var(--color-error)' }}>
                      {validation.errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="mb-1 block text-sm font-medium text-gray-700"
                  >
                    Delivery Address
                  </label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Main Street, Apt 4B, City"
                    rows={3}
                    className={`input-field resize-none ${validation?.errors.address ? 'error' : ''
                      }`}
                  />
                  {validation?.errors.address && (
                    <p className="mt-1 text-xs animate-slide-down" style={{ color: 'var(--color-error)' }}>
                      {validation.errors.address}
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <div
                  className="mt-4 rounded-lg p-3 text-sm font-medium animate-slide-down"
                  style={{ background: 'rgba(239,68,68,.1)', color: 'var(--color-error)' }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={cart.length === 0 || submitting}
                className="mt-5 w-full cursor-pointer rounded-lg px-4 py-3 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50"
                style={{ background: cart.length > 0 ? 'var(--color-primary)' : '#94a3b8' }}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="opacity-25"
                      />
                      <path
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        className="opacity-75"
                      />
                    </svg>
                    Placing Order…
                  </span>
                ) : (
                  `Place Order – ₹${totalAmount.toFixed(0)}`
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
