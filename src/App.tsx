/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { checkAdmin } from './lib/api';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';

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
const AdminOnly = ({ children }: { children: React.ReactNode }) => {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  useEffect(() => onAuthStateChanged(auth, () => void checkAdmin().then(setAllowed)), []);

  if (allowed === null) return null;
  if (allowed) return <>{children}</>;
  return (
    <main className="min-h-screen bg-paper paper-grain flex flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">Shop admin</h1>
      <p className="text-ink-soft">
        {auth.currentUser ? `${auth.currentUser.email} is not an admin of this shop.` : 'Sign in with an admin account.'}
      </p>
      {error && <p role="alert" className="text-bloom">{error}</p>}
      <button
        onClick={() =>
          (auth.currentUser ? signOut(auth) : signInWithPopup(auth, new GoogleAuthProvider())).catch(() => setError('The sign-in did not work. Try again.'))
        }
        className="px-8 py-4 bg-forest hover:bg-forest-dark text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg transition-colors"
      >
        {auth.currentUser ? 'Use another account' : 'Sign in with Google'}
      </button>
    </main>
  );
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
            <Route path="/admin" element={<AdminOnly><Suspense fallback={null}><AdminDashboard /></Suspense></AdminOnly>} />
          </Routes>
        </Router>
      </WishlistProvider>
    </CartProvider>
  );
}

