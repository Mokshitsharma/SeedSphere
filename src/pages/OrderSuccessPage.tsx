import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Check, Package, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const OrderSuccessPage: React.FC = () => {
  const { lastOrder } = useCart();

  if (!lastOrder) {
    return <Navigate to="/" />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
      {/* Confirmation */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-14"
      >
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center justify-center w-16 h-16 bg-forest text-paper rounded-full mb-8"
        >
          <Check className="h-7 w-7" strokeWidth={2.5} />
        </motion.div>

        <span className="label-caps text-clay block mb-4">Order confirmed</span>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink mb-5 leading-tight">
          Thank you, {lastOrder.name.split(' ')[0]}.
        </h1>
        <p className="text-ink-soft text-lg leading-relaxed max-w-md mx-auto">
          Your seeds are being packed. We'll text tracking details to{' '}
          {lastOrder.phone} once they're on the way.
        </p>
      </motion.div>

      {/* Receipt */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-parchment border border-linen rounded-2xl overflow-hidden"
      >
        <dl className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-linen border-b border-linen">
          <div className="p-6">
            <dt className="label-caps text-muted mb-1.5">Order</dt>
            <dd className="text-sm font-medium text-ink break-all">
              {lastOrder.orderId}
            </dd>
          </div>
          <div className="p-6">
            <dt className="label-caps text-muted mb-1.5">Date</dt>
            <dd className="text-sm font-medium text-ink">{lastOrder.date}</dd>
          </div>
          <div className="p-6 col-span-2 sm:col-span-1 border-t sm:border-t-0 border-linen">
            <dt className="label-caps text-muted mb-1.5">Total paid</dt>
            <dd className="font-display text-lg font-semibold text-forest tabular-nums">
              ₹{lastOrder.total.toFixed(2)}
            </dd>
          </div>
        </dl>

        <div className="p-8 sm:p-10">
          {/* Items */}
          <h2 className="label-caps text-muted flex items-center gap-2 mb-6">
            <Package className="h-3.5 w-3.5" /> Items
          </h2>
          <ul className="space-y-4 mb-10">
            {lastOrder.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-paper border border-linen">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-sm font-medium text-ink line-clamp-1">
                    {item.name}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    Quantity: {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium text-ink tabular-nums">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 pt-10 border-t border-linen">
            <div>
              <h2 className="label-caps text-muted flex items-center gap-2 mb-4">
                <MapPin className="h-3.5 w-3.5" /> Shipping to
              </h2>
              <address className="text-sm text-ink-soft leading-relaxed not-italic">
                {lastOrder.name}
                <br />
                {lastOrder.address}
                <br />
                {lastOrder.pincode}
                <br />
                {lastOrder.phone}
              </address>
            </div>

            <div>
              <h2 className="label-caps text-muted flex items-center gap-2 mb-4">
                <Calendar className="h-3.5 w-3.5" /> What next
              </h2>
              <p className="text-sm text-ink-soft leading-relaxed">
                We pack your order first; follow each step with your order number.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link
          to={`/track?order=${encodeURIComponent(lastOrder.orderId)}`}
          className="w-full sm:w-auto px-8 py-4 border border-linen-deep text-ink text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:border-forest hover:text-forest transition-colors text-center"
        >
          Track order
        </Link>
        <Link
          to="/products"
          className="w-full sm:w-auto px-8 py-4 bg-forest text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:bg-forest-dark transition-colors text-center"
        >
          Keep shopping
        </Link>
        <Link
          to="/"
          className="w-full sm:w-auto px-8 py-4 border border-linen-deep text-ink text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:border-forest hover:text-forest transition-colors flex items-center justify-center gap-2"
        >
          Home <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
