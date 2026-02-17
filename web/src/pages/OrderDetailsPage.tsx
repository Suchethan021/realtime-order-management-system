
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { getOrder, updateOrderStatus } from '../services/orderService'
import { useOrderRealtime } from '../hooks/useOrderRealtime'

const statusFlow = [
  { code: 'ORDER_RECEIVED', label: 'Order Received', icon: '📋', description: 'We got your order!' },
  { code: 'PREPARING', label: 'Preparing', icon: '👨‍🍳', description: 'Chef is cooking your food' },
  { code: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: '🛵', description: 'On its way to you' },
  { code: 'DELIVERED', label: 'Delivered', icon: '✅', description: 'Enjoy your meal!' },
]

const CANCEL_WINDOW_SECONDS = 60

function formatTimestamp(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function useCancelCountdown(createdAt: string | undefined, statusCode: string) {
  const [secondsLeft, setSecondsLeft] = useState<number>(0)

  useEffect(() => {
    if (!createdAt || statusCode !== 'ORDER_RECEIVED') {
      setSecondsLeft(0)
      return
    }

    function computeRemaining() {
      const elapsed = (Date.now() - new Date(createdAt!).getTime()) / 1000
      return Math.max(0, Math.ceil(CANCEL_WINDOW_SECONDS - elapsed))
    }

    setSecondsLeft(computeRemaining())

    const timer = setInterval(() => {
      const remaining = computeRemaining()
      setSecondsLeft(remaining)
      if (remaining <= 0) clearInterval(timer)
    }, 1000)

    return () => clearInterval(timer)
  }, [createdAt, statusCode])

  return secondsLeft
}

export function OrderDetailsPage() {
  const { id } = useParams()
  const [cancelling, setCancelling] = useState(false)
  const [simulating, setSimulating] = useState(false)

  const query = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      if (!id) throw new Error('Missing order id')
      return getOrder(id)
    },
    enabled: Boolean(id),
    refetchInterval: false,
  })

  const refetch = useCallback(() => {
    void query.refetch()
  }, [query])

  useOrderRealtime(id, refetch)

  const currentStatusCode = query.data?.status?.code ?? ''
  const currentIdx = statusFlow.findIndex((s) => s.code === currentStatusCode)
  const isDelivered = currentStatusCode === 'DELIVERED'
  const isCancelled = currentStatusCode === 'CANCELLED'

  const cancelSecondsLeft = useCancelCountdown(
    query.data?.order.created_at,
    currentStatusCode,
  )
  const canCancel = cancelSecondsLeft > 0 && currentStatusCode === 'ORDER_RECEIVED'

  const nextStatusCode = useMemo(() => {
    if (currentIdx < 0) return 'PREPARING'
    return statusFlow[Math.min(currentIdx + 1, statusFlow.length - 1)]?.code ?? 'DELIVERED'
  }, [currentIdx])

  async function simulateNextStatus() {
    if (!id || isDelivered || isCancelled || simulating) return
    setSimulating(true)
    try {
      await updateOrderStatus(id, nextStatusCode)
      await query.refetch()
    } catch (err) {
      console.error('Simulate status failed:', err)
    } finally {
      setSimulating(false)
    }
  }

  async function handleCancel() {
    if (!id || !canCancel || cancelling) return
    setCancelling(true)
    try {
      await updateOrderStatus(id, 'CANCELLED')
      await query.refetch()
    } catch (err) {
      console.error('Cancel failed:', err)
    } finally {
      setCancelling(false)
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
              Order Tracking
            </h1>
          </div>
          <Link
            to="/"
            className="rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/30"
          >
            ← New Order
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        {query.isLoading && (
          <div className="space-y-4">
            <div className="skeleton h-48 w-full" />
            <div className="skeleton h-32 w-full" />
          </div>
        )}
        {query.error && (
          <div className="animate-fade-in rounded-xl bg-red-50 p-6 text-center">
            <p className="text-lg font-semibold text-red-600">
              Failed to load order
            </p>
            <p className="mt-1 text-sm text-red-500">
              The order may not exist or there was a network error.
            </p>
          </div>
        )}

        {query.data && (
          <div className="space-y-6 animate-fade-in-up">
            {/* Order ID + Timestamps Card */}
            <div className="card p-5">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500">
                  {isCancelled ? 'Order Cancelled ❌' : 'Order Placed Successfully! 🎉'}
                </p>
                <p className="mt-1 font-mono text-xs text-gray-400">
                  {query.data.order.id}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-6 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <span>📅</span>
                  <span className="font-medium text-gray-700">Placed:</span>
                  <span>{formatTimestamp(query.data.order.created_at)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>🔄</span>
                  <span className="font-medium text-gray-700">Updated:</span>
                  <span>{formatTimestamp(query.data.order.updated_at)}</span>
                </div>
              </div>
            </div>

            {/* Cancel Window */}
            {canCancel && (
              <div
                className="card p-4 animate-slide-down"
                style={{ border: '1.5px solid var(--color-error)', background: 'rgba(239,68,68,.04)' }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Changed your mind?
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      You can cancel within{' '}
                      <span className="font-bold" style={{ color: 'var(--color-error)' }}>
                        {cancelSecondsLeft}s
                      </span>
                    </p>
                    {/* Progress bar */}
                    <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-linear"
                        style={{
                          width: `${(cancelSecondsLeft / CANCEL_WINDOW_SECONDS) * 100}%`,
                          background: 'var(--color-error)',
                        }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="shrink-0 cursor-pointer rounded-lg px-4 py-2 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
                    style={{ background: 'var(--color-error)' }}
                  >
                    {cancelling ? 'Cancelling…' : '✕ Cancel Order'}
                  </button>
                </div>
              </div>
            )}

            {/* Status Timeline */}
            <div className="card p-6">
              <h2 className="mb-6 text-lg font-bold text-gray-900">
                Order Status
              </h2>

              {isCancelled ? (
                <div
                  className="rounded-lg p-4 text-center animate-scale-in"
                  style={{ background: 'rgba(239,68,68,.08)', color: 'var(--color-error)' }}
                >
                  <p className="text-2xl">❌</p>
                  <p className="mt-1 font-bold">Order Cancelled</p>
                  <p className="text-sm">This order has been cancelled.</p>
                </div>
              ) : (
                <>
                  <div className="relative">
                    {statusFlow.map((step, idx) => {
                      const isComplete = currentIdx >= idx
                      const isCurrent = currentIdx === idx
                      return (
                        <div
                          key={step.code}
                          className="relative flex gap-4 pb-8 last:pb-0"
                        >
                          {/* Vertical line */}
                          {idx < statusFlow.length - 1 && (
                            <div
                              className="absolute left-5 top-10 h-full w-0.5 -translate-x-1/2"
                              style={{
                                background: isComplete
                                  ? 'var(--color-primary)'
                                  : 'var(--color-border)',
                              }}
                            />
                          )}

                          {/* Circle / Icon */}
                          <div
                            className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg transition-all ${isCurrent ? 'status-pulse' : ''
                              }`}
                            style={{
                              background: isComplete
                                ? 'var(--color-primary)'
                                : 'var(--color-surface-alt)',
                              border: isComplete
                                ? 'none'
                                : '2px solid var(--color-border)',
                            }}
                          >
                            {isComplete ? (
                              <span className="text-base">{step.icon}</span>
                            ) : (
                              <span className="text-sm text-gray-400">
                                {idx + 1}
                              </span>
                            )}
                          </div>

                          {/* Text */}
                          <div className="pt-1.5">
                            <p
                              className={`font-semibold ${isComplete ? 'text-gray-900' : 'text-gray-400'
                                }`}
                            >
                              {step.label}
                            </p>
                            <p
                              className={`mt-0.5 text-sm ${isComplete ? 'text-gray-600' : 'text-gray-300'
                                }`}
                            >
                              {step.description}
                            </p>
                            {isCurrent && (
                              <span
                                className="mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white animate-scale-in"
                                style={{ background: 'var(--color-primary)' }}
                              >
                                Current
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Simulate Button */}
                  {!isDelivered && (
                    <button
                      onClick={simulateNextStatus}
                      disabled={simulating}
                      id="simulate-status-btn"
                      className="mt-6 w-full cursor-pointer rounded-lg border-2 border-dashed px-4 py-3 text-sm font-semibold transition-all hover:border-solid disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        borderColor: 'var(--color-primary)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      {simulating ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                            <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" className="opacity-75" />
                          </svg>
                          Updating…
                        </span>
                      ) : (
                        <>
                          ⚡ Simulate: Advance to{' '}
                          {statusFlow.find((s) => s.code === nextStatusCode)?.label ?? 'Next'}
                        </>
                      )}
                    </button>
                  )}

                  {isDelivered && (
                    <div
                      className="mt-6 rounded-lg p-4 text-center animate-scale-in"
                      style={{
                        background: 'rgba(34,197,94,.1)',
                        color: 'var(--color-success)',
                      }}
                    >
                      <p className="text-2xl">🎉</p>
                      <p className="mt-1 font-bold">Order Delivered!</p>
                      <p className="text-sm">Thank you for your order. Enjoy your meal!</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Order Items */}
            <div className="card p-5">
              <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

              <div className="mt-4 space-y-3">
                {query.data.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-700">
                      Item ×{item.quantity}
                    </span>
                    <span className="font-semibold text-gray-900">
                      ₹{(Number(item.price_snapshot) * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}

                <div
                  className="flex items-center justify-between border-t pt-3"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <span className="text-base font-bold text-gray-900">
                    Total
                  </span>
                  <span
                    className="text-lg font-bold"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    ₹{Number(query.data.order.total_amount).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="card p-5">
              <h2 className="text-lg font-bold text-gray-900">
                Delivery Details
              </h2>
              <div className="mt-3 space-y-2 text-sm text-gray-600">
                <p>
                  <span className="font-medium text-gray-800">Name:</span>{' '}
                  {query.data.order.customer_name}
                </p>
                <p>
                  <span className="font-medium text-gray-800">Phone:</span>{' '}
                  {query.data.order.phone}
                </p>
                <p>
                  <span className="font-medium text-gray-800">Address:</span>{' '}
                  {query.data.order.address}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
