# Realtime Order Management System

A production-grade food delivery order management system with real-time order tracking, built with React, TypeScript, Supabase, and Tailwind CSS.

## Live Demo

[Hosted on Vercel →](#) _(link to be updated after deployment)_

---

## Features

- **Menu Browsing** – Food items displayed with images, descriptions, prices, and category filters
- **Shopping Cart** – Add items, adjust quantities, remove items with live total
- **Checkout** – Validated delivery form (name, phone, address) with inline error handling
- **Order Tracking** – Visual timeline stepper showing real-time status progression
- **Real-Time Updates** – Supabase Realtime subscriptions for instant order status changes
- **Simulated Status Updates** – Advance order status through the delivery pipeline for demo

---

## Tech Stack

| Layer     | Technology                           |
| --------- | ------------------------------------ |
| Frontend  | React 19, TypeScript, Vite           |
| Styling   | Tailwind CSS v4                      |
| State     | Zustand (cart), React Query (server) |
| Backend   | Supabase (Postgres, Edge Functions)  |
| Realtime  | Supabase Realtime (Postgres changes) |
| Testing   | Vitest, React Testing Library        |

---

## Project Structure

```
web/src/
├── app/                    # Providers, router
├── pages/                  # MenuPage, CheckoutPage, OrderDetailsPage
├── store/                  # Zustand cart store
├── services/               # API service layer (menu, orders)
├── hooks/                  # useOrderRealtime hook
├── lib/                    # Supabase client, validators
├── types/                  # TypeScript types
└── tests/                  # Unit & integration tests

supabase/
├── migrations/             # SQL schema migrations
├── functions/              # Edge functions (REST API)
│   ├── create-order/       # POST /orders
│   ├── get-menu/           # GET /menu
│   ├── get-order/          # GET /orders/:id
│   └── update-order-status/# PATCH /orders/:id/status
└── seed.sql                # Sample menu data
```

---

## Architecture

```
Client (React + Vite)
  │
  ├── GET  /menu           → get-menu Edge Function → Postgres
  ├── POST /orders         → create-order Edge Function → Postgres
  ├── GET  /orders/:id     → get-order Edge Function → Postgres
  ├── PATCH /orders/:id    → update-order-status Edge Function → Postgres
  │
  └── Supabase Realtime    ← Postgres UPDATE events (orders table)
```

**Key Design Decisions:**
- **No authentication** – Guest checkout as allowed by requirements
- **Edge Functions** – Server-side validation, price calculations, business logic
- **Lookup tables** – Order statuses stored as a table (not enums) for flexibility
- **Price snapshots** – Order items store price at time of order for data integrity
- **Service layer** – Frontend uses service functions, never directly calls Supabase

See [Architecture Decisions](docs/ARCHITECTURE_DECISIONS.md) for full rationale.

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
cd web
npm install
```

### Environment Variables

Create `web/.env`:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development Server

```bash
cd web
npm run dev
```

Open http://localhost:5173

### Run Tests

```bash
cd web
npm test
```

### Production Build

```bash
cd web
npm run build
```

---

## API Endpoints

| Method | Endpoint                | Description           |
| ------ | ----------------------- | --------------------- |
| GET    | `/functions/v1/get-menu`| Fetch active menu     |
| POST   | `/functions/v1/create-order` | Place new order  |
| GET    | `/functions/v1/get-order?id=` | Get order details |
| PATCH  | `/functions/v1/update-order-status` | Update status |

---

## Testing

28 tests covering:
- **Cart Store** – Add, remove, quantity updates, totals, clear, edge cases
- **Validators** – Customer name, phone number, address, combined form validation

```bash
npm test

# Output:
# ✓ src/tests/validators.test.ts (16 tests)
# ✓ src/tests/cartStore.test.ts (12 tests)
# Test Files  2 passed (2)
#      Tests  28 passed (28)
```

---

## Deployment

### Frontend (Vercel)
1. Connect GitHub repo to Vercel
2. Set root directory to `web`
3. Add environment variables
4. Deploy

### Backend (Supabase)
1. Create Supabase project
2. Run migrations in order
3. Execute seed.sql for sample data
4. Deploy Edge Functions via Supabase CLI

---

## Documentation

- [Technical Specification](docs/TECHNICAL_SPEC.md)
- [Architecture Decisions](docs/ARCHITECTURE_DECISIONS.md)
- [Task Breakdown](docs/TASK_BREAKDOWN.md)
