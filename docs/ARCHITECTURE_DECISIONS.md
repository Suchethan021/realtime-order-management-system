# Architecture Decisions

This document explains the reasoning behind key architectural choices made for the Realtime Order Management System.

---

## 1. Why Supabase as Backend?

Decision:
Use Supabase (Postgres + Edge Functions + Realtime) instead of building a custom backend server (e.g., FastAPI or Express).

Reasoning:
- The assignment allows using a "simple database".
- Supabase provides managed Postgres with minimal infrastructure overhead.
- Built-in realtime support simplifies status update simulation.
- Edge Functions allow implementing REST-style endpoints.
- Reduces deployment complexity while still demonstrating backend design.

Tradeoff:
- Less control than a full backend framework.
- Requires understanding RLS and Supabase policies.

Conclusion:
Supabase balances backend demonstration with simplicity and fast delivery.

---

## 2. Why No Authentication?

Decision:
Do not implement user authentication.

Reasoning:
- The assignment does not require login or user accounts.
- Order placement only requires name, address, and phone number.
- Introducing authentication would increase complexity without improving evaluation score.
- The focus should remain on:
  - API design
  - Validation
  - Real-time updates
  - Testing

Real-world parallel:
Many food delivery apps support guest checkout.

Conclusion:
Authentication is intentionally excluded to reduce scope and focus on core system design.

---

## 3. Why Use Lookup Tables Instead of Enums?

Decision:
Use `order_statuses` table instead of database enums.

Reasoning:
- Lookup tables are more flexible and scalable.
- New statuses can be added without altering schema.
- Allows ordering of statuses using `sort_order`.
- Supports potential localization or admin configuration in future.

Conclusion:
Lookup tables demonstrate scalable database design.

---

## 4. Why Store price_snapshot in order_items?

Decision:
Store `price_snapshot` at time of order creation.

Reasoning:
- Menu prices may change later.
- Orders must preserve historical accuracy.
- Prevents inconsistencies in total calculations.

Conclusion:
This ensures data integrity and reflects production-grade design thinking.

---

## 5. Why Use an Edge Function for Order Creation?

Decision:
Centralize order creation logic in an Edge Function.

Reasoning:
- Prevents trusting frontend-calculated totals.
- Allows server-side validation.
- Enables consistent business logic enforcement.
- Keeps frontend clean and focused on UI.

Responsibilities of Edge Function:
- Validate request body
- Fetch actual menu prices
- Calculate total
- Insert order
- Insert order_items
- Return order ID

Conclusion:
Separating business logic improves maintainability and security.

---

## 6. Why Separate Service Layer in Frontend?

Decision:
Frontend components do not directly call Supabase.

Reasoning:
- Encourages separation of concerns.
- Makes testing easier.
- Improves maintainability.
- Allows swapping backend implementation later.

Structure:
UI → Service → Supabase Client

Conclusion:
This improves code quality and scalability.

---

## 7. Real-Time Strategy

Decision:
Use Supabase Realtime subscription on the `orders` table.

Reasoning:
- Requirement encourages real-time updates.
- Supabase logical replication simplifies implementation.
- Minimal backend complexity required.

Status update simulation:
- Implemented through backend-triggered updates.

Conclusion:
Realtime adds production-like behavior with low overhead.

---

## 8. Why Not In-Memory Database?

Decision:
Use Postgres instead of in-memory storage.

Reasoning:
- Demonstrates schema design ability.
- Supports relational integrity.
- Allows realistic data modeling.
- Enables future scalability.

Conclusion:
Postgres improves credibility and backend demonstration.

---

## 9. Testing Philosophy

Decision:
Adopt TDD for API endpoints and key frontend logic.

Backend tests:
- Validation
- Invalid quantities
- Missing fields
- Status transitions

Frontend tests:
- Cart behavior
- Checkout validation
- Order status rendering

Conclusion:
Testing validates correctness and improves reliability.
