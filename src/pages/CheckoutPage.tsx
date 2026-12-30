import React, { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowLeft, CreditCard, ShieldCheck, Lock } from 'lucide-react';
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
  const { cart, totalPrice, clearCart, setLastOrder } = useCart();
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
        prefill: { name: formData.name, contact: formData.phone }, theme: { color: '#059669' },
        handler: (response: object) => void confirm(response).catch(fail),
        modal: { ondismiss: () => setIsSubmitting(false) },
      }).open();
    } catch (err) {
      fail(err);
    }
  };

  if (cart.length === 0 && !paid.current) return <Navigate to="/cart" replace />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-stone-500 hover:text-emerald-600 font-bold mb-12 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Cart
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Checkout Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-stone-900 mb-8">Shipping Details</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-stone-500">Full Name</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Asha Verma"
                  className="w-full px-6 py-4 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-stone-500">Phone Number</label>
                <input
                  required
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="98765 43210"
                  className="w-full px-6 py-4 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-stone-500">Shipping Address</label>
              <textarea
                required
                name="address"
                rows={4}
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Street address, Apartment, Suite, etc."
                className="w-full px-6 py-4 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-stone-500">Pincode</label>
              <input
                required
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                inputMode="numeric"
                pattern="[1-9][0-9]{5}"
                title="6-digit pincode"
                placeholder="452001"
                className="w-full px-6 py-4 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>

            {error && <p role="alert" className="p-4 rounded-2xl bg-rose-50 text-rose-700">{error}</p>}

            <div className="pt-6">
              <div className="bg-stone-100 rounded-3xl p-8 border border-stone-200 mb-8">
                <div className="flex items-center gap-4 mb-4 text-stone-900 font-bold">
                  <CreditCard className="h-5 w-5 text-emerald-600" />
                  Payment Method
                </div>
                <p className="text-sm text-stone-500 leading-relaxed">
                  Pay by UPI, card or net banking through <strong>Razorpay</strong>.
                </p>
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className={`w-full py-5 bg-stone-900 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-stone-900/20 ${
                  isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-stone-800'
                }`}
              >
                {isSubmitting ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Lock className="h-5 w-5" /> Pay & Place Order
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-[40px] p-10 border border-stone-200 sticky top-28">
            <h2 className="text-2xl font-bold text-stone-900 mb-8">Order Summary</h2>
            <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-stone-100">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-bold text-stone-900 line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-stone-400 mt-1">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-stone-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-stone-100">
              <div className="flex justify-between text-stone-500 font-medium">
                <span>Subtotal</span>
                <span>₹{(totalPrice - (totalPrice > 500 ? 0 : 50)).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-500 font-medium">
                <span>Shipping</span>
                <span className="text-emerald-600 font-bold">{totalPrice > 500 ? 'FREE' : '₹50.00'}</span>
              </div>
              <div className="pt-4 flex justify-between items-center">
                <span className="text-xl font-bold text-stone-900">Total</span>
                <span className="text-2xl font-bold text-emerald-700">₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
              <p className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider leading-tight">
                Your data is protected by industry-standard encryption.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
