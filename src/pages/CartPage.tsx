import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ArrowRight, ArrowLeft, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import CartRecommendations from '../components/CartRecommendations';

const CartPage: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems, subtotal, shipping } =
    useCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-6">
          <span className="label-caps text-muted">Your order</span>
          <div className="rule-hair flex-grow" />
          <span className="label-caps text-muted">
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </span>
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink">Cart</h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16">
        {/* ── Lines ───────────────────────────────────────── */}
        <div className="lg:col-span-2">
          {cart.length === 0 ? (
            <div className="border border-dashed border-linen-deep rounded-2xl py-24 px-8 text-center">
              <ShoppingBag className="h-8 w-8 text-linen-deep mx-auto mb-5" />
              <h2 className="font-display text-xl font-semibold text-ink mb-2">
                Nothing in the cart yet
              </h2>
              <p className="text-sm text-ink-soft max-w-xs mx-auto leading-relaxed mb-7">
                Browse the catalogue and add a few varieties to get started.
              </p>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-forest text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:bg-forest-dark transition-colors"
              >
                Browse seeds <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="border-t border-linen">
                <AnimatePresence mode="popLayout">
                  {cart.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="group flex flex-col sm:flex-row sm:items-center gap-5 py-6 border-b border-linen"
                    >
                      <Link
                        to={`/product/${item.id}`}
                        className="w-full sm:w-24 h-32 sm:h-24 rounded-lg overflow-hidden shrink-0 bg-parchment border border-linen"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                      </Link>

                      <div className="flex-grow min-w-0">
                        <span className="label-caps text-muted">{item.category}</span>
                        <Link
                          to={`/product/${item.id}`}
                          className="block font-display text-lg font-semibold text-ink hover:text-forest transition-colors mt-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-muted mt-1">
                          ₹{item.price.toFixed(2)} each
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                        <div className="flex items-center border border-linen rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-2.5 text-ink-soft hover:bg-parchment transition-colors"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-9 text-center text-sm font-semibold text-ink tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-2.5 text-ink-soft hover:bg-parchment transition-colors"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-lg font-semibold text-ink w-24 text-right tabular-nums">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </span>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="p-2 text-linen-deep hover:text-bloom transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <Link
                to="/products"
                className="label-caps inline-flex items-center gap-2 text-muted hover:text-forest transition-colors mt-8"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Continue shopping
              </Link>
            </>
          )}
        </div>

        {/* ── Summary ─────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="bg-parchment border border-linen rounded-2xl p-8 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-semibold text-ink mb-7">Summary</h2>

            <dl className="space-y-3.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-medium text-ink tabular-nums">
                  ₹{subtotal.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Shipping</dt>
                <dd className="font-medium tabular-nums">
                  {shipping === 0 ? (
                    <span className="label-caps text-forest">Free</span>
                  ) : (
                    <span className="text-ink">₹{shipping.toFixed(2)}</span>
                  )}
                </dd>
              </div>

              {subtotal > 0 && shipping > 0 && (
                <p className="text-xs text-clay leading-relaxed pt-1">
                  Add ₹{(FREE_SHIPPING_ABOVE - subtotal).toFixed(2)} more to qualify for free
                  delivery.
                </p>
              )}

              <div className="flex justify-between items-baseline pt-4 mt-4 border-t border-linen-deep">
                <dt className="font-display text-lg font-semibold text-ink">Total</dt>
                <dd className="font-display text-2xl font-semibold text-forest tabular-nums">
                  ₹{totalPrice.toFixed(2)}
                </dd>
              </div>
            </dl>

            <Link
              to={cart.length > 0 ? '/checkout' : '#'}
              onClick={(e) => cart.length === 0 && e.preventDefault()}
              aria-disabled={cart.length === 0}
              className={`w-full mt-8 py-4 text-sm font-semibold tracking-[0.1em] uppercase rounded-lg transition-colors flex items-center justify-center gap-2.5 ${
                cart.length > 0
                  ? 'bg-forest hover:bg-forest-dark text-paper'
                  : 'bg-linen text-muted cursor-not-allowed'
              }`}
            >
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="label-caps text-center text-muted mt-6">
              Secure payment via Razorpay
            </p>
          </div>
        </div>
      </div>

      <CartRecommendations />
    </div>
  );
};

export default CartPage;
