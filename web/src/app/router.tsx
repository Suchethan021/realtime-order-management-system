
import { createBrowserRouter } from 'react-router-dom'

import { CheckoutPage } from '../pages/CheckoutPage'
import { MenuPage } from '../pages/MenuPage'
import { OrderDetailsPage } from '../pages/OrderDetailsPage'

export const router = createBrowserRouter([
  { path: '/', element: <MenuPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/orders/:id', element: <OrderDetailsPage /> },
])

