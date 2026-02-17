
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useState } from 'react'

import { fetchMenu } from '../services/menuService'
import { useCartStore } from '../store/cartStore'

function SkeletonCard() {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="skeleton h-44 w-full rounded-b-none" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-9 w-full mt-3" />
      </div>
    </div>
  )
}

export function MenuPage() {
  const add = useCartStore((s) => s.add)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const cartItems = useCartStore((s) => s.items)
  const totalItems = useCartStore((s) =>
    Object.values(s.items).reduce((acc, i) => acc + i.quantity, 0),
  )

  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['menu'],
    queryFn: fetchMenu,
  })

  const categories = Array.from(
    new Set((data ?? []).map((item) => item.category?.name ?? 'Other')),
  )

  const filtered = activeCategory
    ? (data ?? []).filter(
      (item) => (item.category?.name ?? 'Other') === activeCategory,
    )
    : data ?? []

  const byCategory = filtered.reduce<Record<string, typeof data>>((acc, item) => {
    const key = item.category?.name ?? 'Other'
    acc[key] = acc[key] ?? []
    acc[key]!.push(item)
    return acc
  }, {})

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Header */}
      <header className="gradient-header sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍕</span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight sm:text-2xl">
                QuickBite
              </h1>
              <p className="hidden text-xs text-white/80 sm:block">
                Fresh food, delivered fast
              </p>
            </div>
          </div>

          <Link
            to="/checkout"
            id="checkout-link"
            className="relative flex items-center gap-2 rounded-full bg-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/30 hover:scale-105 active:scale-95"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            Cart
            {totalItems > 0 && (
              <span
                className="animate-bounce-once absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold"
                style={{ color: 'var(--color-primary)' }}
              >
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Category Pills */}
        {categories.length > 1 && (
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 animate-fade-in" style={{ scrollbarWidth: 'none' }}>
            <button
              onClick={() => setActiveCategory(null)}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all ${activeCategory === null
                  ? 'text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              style={
                activeCategory === null
                  ? { background: 'var(--color-primary)' }
                  : {}
              }
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all ${activeCategory === cat
                    ? 'text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                style={
                  activeCategory === cat
                    ? { background: 'var(--color-primary)' }
                    : {}
                }
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="animate-fade-in rounded-xl bg-red-50 p-6 text-center">
            <p className="text-lg font-semibold text-red-600">
              Failed to load menu
            </p>
            <p className="mt-1 text-sm text-red-500">
              Please check your connection and try again.
            </p>
          </div>
        )}

        {/* Menu Sections */}
        <div className="space-y-10">
          {Object.entries(byCategory).map(([category, items]) => (
            <section key={category} className="animate-fade-in-up">
              <h2
                className="mb-4 text-lg font-bold tracking-tight"
                style={{ color: 'var(--color-text)' }}
              >
                {category}
              </h2>
              <div className="stagger grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {(items ?? []).map((item) => {
                  const inCart = cartItems[item.id]?.quantity ?? 0
                  return (
                    <div
                      key={item.id}
                      className="card overflow-hidden animate-fade-in-up"
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-44 w-full object-cover transition-transform duration-300 hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="flex h-44 items-center justify-center text-4xl"
                          style={{ background: 'var(--color-surface-alt)' }}
                        >
                          🍽️
                        </div>
                      )}

                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-gray-900">
                              {item.name}
                            </p>
                            {item.description && (
                              <p className="mt-0.5 text-sm text-gray-500 line-clamp-2">
                                {item.description}
                              </p>
                            )}
                          </div>
                          <span
                            className="shrink-0 rounded-full px-3 py-1 text-sm font-bold"
                            style={{
                              background: 'rgba(249,115,22,.1)',
                              color: 'var(--color-primary)',
                            }}
                          >
                            ₹{Number(item.price).toFixed(0)}
                          </span>
                        </div>

                        {inCart > 0 ? (
                          <div className="mt-3 flex items-center justify-between rounded-lg p-1" style={{ background: 'var(--color-surface-alt)' }}>
                            <button
                              onClick={() =>
                                setQuantity(item.id, inCart - 1)
                              }
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-lg font-bold transition-all hover:bg-gray-200 active:scale-90"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="min-w-[2rem] text-center font-bold text-gray-900">
                              {inCart}
                            </span>
                            <button
                              onClick={() => add(item)}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-lg font-bold transition-all hover:bg-gray-200 active:scale-90"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => add(item)}
                            id={`add-to-cart-${item.id}`}
                            className="mt-3 w-full cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[.97]"
                            style={{ background: 'var(--color-primary)' }}
                          >
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Empty state */}
        {!isLoading && !error && (data ?? []).length === 0 && (
          <div className="animate-fade-in py-20 text-center">
            <p className="text-5xl">🍽️</p>
            <p className="mt-4 text-lg font-semibold text-gray-700">
              No menu items available
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Check back later for delicious options!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
