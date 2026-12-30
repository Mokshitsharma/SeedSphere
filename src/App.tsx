/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { checkAdmin } from './lib/api';
import React, { lazy, Suspense, useEffect, useState } from 'react';

// Pages
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import WishlistPage from './pages/WishlistPage';
import TrackOrderPage from './pages/TrackOrderPage';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

/** Only hides the page: the server checks the sign-in on every admin request. */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => onAuthStateChanged(auth, () => void checkAdmin().then(setAllowed)), []);

  if (allowed === null) return null;
  return allowed ? <>{children}</> : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <CartProvider>
      <WishlistProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="product/:id" element={<ProductDetailPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="track" element={<TrackOrderPage />} />
              <Route path="order-success" element={<OrderSuccessPage />} />
            </Route>
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <Suspense fallback={null}><AdminDashboard /></Suspense>
                </ProtectedRoute>
              } 
            />
          </Routes>
        </Router>
      </WishlistProvider>
    </CartProvider>
  );
}

