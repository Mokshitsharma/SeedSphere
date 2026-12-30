import React, { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowLeft, ShieldCheck, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../lib/api';

const loadRazorpay = () => new Promise<void>((resolve, reject) => {
  if ((window as any).Razorpay) return resolve();
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve();
  script.onerror = () => reject(new Error('The payment page did not load. Are you online?'));
  document.body.appendChild(script);
});

const CheckoutPage: React.FC = () => {
  const { cart, totalPrice, subtotal, shipping, clearCart, setLastOrder } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const paid = useRef(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const confirm = async (payment: object) => {
    const { orderId, total } = await api<{ orderId: string; total: number }>('/api/verify-payment', { method: 'POST', body: payment });
    setLastOrder({
      ...formData, items: [...cart], total, orderId,
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
    });
    paid.current = true;
    clearCart();
    navigate('/order-success');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    const fail = (err: unknown) => {
      setError((err as Error).message);
      setIsSubmitting(false);
    };
    try {
      const order = await api<any>('/api/create-order', {
        method: 'POST',
        body: { customer: formData, items: cart.map(({ id, quantity }) => ({ id, quantity })) },
      });
      if (order.demoPayment) return await confirm(order.demoPayment); // demo mode: nothing is charged
      await loadRazorpay();
      new (window as any).Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: 'SeedSphere', description: 'Seed order',
        prefill: { name: formData.name, contact: formData.phone }, theme: { color: '#2c5238' },
        handler: (response: object) => void confirm(response).catch(fail),
        modal: { ondismiss: () => setIsSubmitting(false) },
      }).open();
    } catch (err) {
      fail(err);
    }
  };

  if (cart.length === 0 && !paid.current) return <Navigate to="/cart" replace />;

  const fieldClass =
    'w-full px-4 py-3.5 bg-paper border border-linen rounded-lg text-sm text-ink placeholder:text-muted focus:outline-none focus:border-forest transition-colors';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <Link
        to="/cart"
        className="label-caps inline-flex items-center gap-2 text-muted hover:text-forest mb-10 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to cart
      </Link>

      {/* Step rail */}
      <ol className="flex items-center gap-3 mb-12 label-caps">
        <li className="text-muted">Cart</li>
        <li className="h-px w-8 bg-linen-deep" aria-hidden="true" />
        <li className="text-forest">Details</li>
        <li className="h-px w-8 bg-linen-deep" aria-hidden="true" />
        <li className="text-muted">Payment</li>
      </ol>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16">
        {/* ── Form ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-3"
        >
          <h1 className="font-display text-4xl font-semibold text-ink mb-2">
            Where should it go?
          </h1>
          <p className="text-ink-soft mb-10">
            Track the order any time with its number and your phone number.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="name" className="label-caps text-muted block">
                  Full name
                </label>
                <input
                  id="name"
                  required
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Asha Patel"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="phone" className="label-caps text-muted block">
                  Phone
                </label>
                <input
                  id="phone"
                  required
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="98765 43210"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="address" className="label-caps text-muted block">
                Delivery address
              </label>
              <textarea
                id="address"
                required
                name="address"
                rows={4}
                autoComplete="street-address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="House / flat, street, landmark, city"
                className={`${fieldClass} resize-none`}
              />
            </div>

            <div className="space-y-2 sm:max-w-xs">
              <label htmlFor="pincode" className="label-caps text-muted block">
                Pincode
              </label>
              <input
                id="pincode"
                required
                type="text"
                name="pincode"
                inputMode="numeric"
                pattern="[1-9][0-9]{5}"
                title="6-digit pincode"
                autoComplete="postal-code"
                value={formData.pincode}
                onChange={handleInputChange}
                placeholder="452001"
                className={fieldClass}
              />
            </div>

            {error && <p role="alert" className="p-4 rounded-lg bg-bloom-tint text-bloom text-sm">{error}</p>}

            <div className="pt-6">
              <div className="bg-parchment border border-linen rounded-xl p-6 mb-7">
                <h2 className="label-caps text-muted mb-3">Payment</h2>
                <p className="text-sm text-ink-soft leading-relaxed">
                  You'll be taken to <strong className="text-ink">Razorpay</strong> to
                  pay by card, UPI, or net banking. Your order is confirmed only
                  after the payment is verified.
                </p>
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className={`w-full py-4 bg-forest text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg transition-colors flex items-center justify-center gap-2.5 ${
                  isSubmitting ? 'opacity-60 cursor-not-allowed' : 'hover:bg-forest-dark'
                }`}
              >
                {isSubmitting ? (
                  'Processing…'
                ) : (
                  <>
                    <Lock className="h-4 w-4" /> Pay ₹{totalPrice.toFixed(2)}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* ── Summary ─────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="bg-parchment border border-linen rounded-2xl p-8 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-semibold text-ink mb-7">
              Your order
            </h2>

            <ul className="space-y-4 mb-7 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
              {cart.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-paper border border-linen">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 bg-forest text-paper text-[10px] font-semibold rounded-full flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-sm font-medium text-ink line-clamp-1">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted mt-0.5">{item.category}</p>
                  </div>
                  <span className="text-sm font-medium text-ink tabular-nums">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-3.5 text-sm pt-6 border-t border-linen">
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
              <div className="flex justify-between items-baseline pt-4 mt-4 border-t border-linen-deep">
                <dt className="font-display text-lg font-semibold text-ink">Total</dt>
                <dd className="font-display text-2xl font-semibold text-forest tabular-nums">
                  ₹{totalPrice.toFixed(2)}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex items-start gap-3 pt-6 border-t border-linen">
              <ShieldCheck className="h-4 w-4 text-forest shrink-0 mt-0.5" />
              <p className="text-xs text-ink-soft leading-relaxed">
                Payments are processed by Razorpay. Card details never reach
                SeedSphere's servers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
