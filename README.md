realtime-order-management-system/

├── src/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── MenuPage.tsx
│   │   │   ├── CheckoutPage.tsx
│   │   │   ├── OrderDetailsPage.tsx
│   │
│   ├── components/
│   │   ├── menu/
│   │   │   ├── MenuItemCard.tsx
│   │   │   └── MenuList.tsx
│   │   ├── cart/
│   │   │   ├── CartItem.tsx
│   │   │   └── CartSummary.tsx
│   │   ├── order/
│   │   │   └── OrderStatus.tsx
│   │   └── common/
│   │       └── Button.tsx
│   │
│   ├── store/
│   │   └── cartStore.ts
│   │
│   ├── services/
│   │   ├── menuService.ts
│   │   ├── orderService.ts
│   │   └── authService.ts
│   │
│   ├── hooks/
│   │   └── useOrderRealtime.ts
│   │
│   ├── lib/
│   │   ├── supabaseClient.ts
│   │   └── validators.ts
│   │
│   ├── types/
│   │   └── database.ts
│   │
│   └── tests/
│
├── supabase/
│   ├── migrations/
│   │   └── 20260213000001_init.sql
│   │
│   └── functions/
│       └── create-order/
│           └── index.ts
│
├── docs/
│   └── TECHNICAL_SPEC.md
│
└── README.md
