# Realtime Order Management System

A real-time order management system built with React, TypeScript, and Supabase.

## Project Structure

### Frontend (`/web`)

```
src/
├── app/                    # App configuration and routing
│   ├── router.tsx          # Application routes
│   └── providers.tsx       # Global providers (themes, auth, etc.)
│
├── pages/                  # Page components
│   ├── MenuPage.tsx        # Menu listing page
│   ├── CheckoutPage.tsx    # Checkout process
│   └── OrderDetailsPage.tsx # Order details and tracking
│
├── components/             # Reusable UI components
│   ├── menu/               # Menu-related components
│   ├── cart/               # Shopping cart components
│   ├── order/              # Order-related components
│   └── common/             # Shared components (buttons, inputs, etc.)
│
├── store/                  # State management
│   └── cartStore.ts        # Shopping cart state
│
├── services/               # API and business logic
│   ├── menuService.ts      # Menu data operations
│   ├── orderService.ts     # Order processing
│   └── authService.ts      # Authentication
│
├── hooks/                  # Custom React hooks
│   └── useOrderRealtime.ts # Real-time order updates
│
├── lib/                    # Third-party library configurations
│   ├── supabaseClient.ts   # Supabase client setup
│   └── validators.ts       # Data validation utilities
│
├── types/                  # TypeScript type definitions
│   └── index.ts            # Shared type definitions
│
└── tests/                  # Test files
```

### Backend (`/supabase`)

```
supabase/
├── migrations/             # Database migrations
│   └── 20260213000001_init.sql  # Initial database schema
│
└── functions/              # Edge functions
    └── create-order/       # Order creation function
        └── index.ts
```

## Getting Started

1. Install dependencies:
   ```bash
   cd web
   npm install
   ```

2. Set up environment variables (create `.env` file in `/web`):
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Documentation

- [Technical Specifications](/docs/TECHNICAL_SPEC.md)

