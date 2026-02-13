# Realtime Order Management System – Technical Specification

## 1. Architecture Overview

Frontend:
- React (Vite + TypeScript)
- Supabase Client SDK
- Zustand (Cart state)
- React Query (Server state management)

Backend:
- Supabase Postgres
- Supabase Auth (Email/Password)
- Supabase Edge Function (create-order)
- Row Level Security (RLS)
- Supabase Realtime

Deployment:
- Frontend: Vercel / Netlify
- Backend: Supabase Hosted

---

## 2. System Design

Client → Edge Function → Postgres DB

Menu Retrieval:
Client → Supabase select (RLS-protected read)

Order Creation:
Client → Edge Function (REST-style endpoint)
Edge Function:
  - Validates input
  - Fetches actual menu prices
  - Calculates total
  - Inserts order
  - Inserts order_items
  - Returns order ID

Order Status:
Client subscribes to Postgres changes via Supabase Realtime.

---

## 3. Database Design

### Core Entities

1. menu_items
2. order_statuses (lookup table)
3. orders
4. order_items

### Relationships

users (auth.users)
    └── orders
          └── order_items
                └── menu_items

orders
    └── order_statuses

---

## 4. REST API Design

### GET /menu
Returns active menu items.

### POST /orders
Creates new order.

Request:
{
  items: [
    { menu_item_id: string, quantity: number }
  ],
  customer_name: string,
  address: string,
  phone: string
}

Response:
{
  order_id: string
}

### GET /orders/:id
Returns order details.

### PATCH /orders/:id/status
Updates order status (simulated backend update).

---

## 5. Security

- Row Level Security enabled.
- Orders readable only by owner.
- Order items readable only by owner.
- Insert restricted to authenticated user.
- Business logic centralized in Edge Function.

---

## 6. Realtime Strategy

Supabase Realtime subscription on `orders` table.
Client listens for UPDATE events for specific order ID.

---

## 7. Testing Strategy

Backend:
- Order creation validation
- Invalid quantity
- Missing fields
- Status update

Frontend:
- Cart logic
- Form validation
- Order status rendering

---

## 8. Scalability Considerations

- Lookup tables instead of enums
- Price snapshot stored in order_items
- Status progression controlled via lookup table
- is_active flag for menu items
- Separation of concerns (service layer)
