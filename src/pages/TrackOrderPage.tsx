import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { rupees } from '../lib/pricing';
import type { Order } from '../types';

const STEPS = ['Paid', 'Packed', 'Shipped', 'Delivered'] as const;
const field = 'w-full px-6 py-4 bg-parchment border border-linen rounded-lg focus:outline-none focus:border-forest transition-colors';

const TrackOrderPage: React.FC = () => {
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState(params.get('order') ?? '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Pick<Order, 'orderId' | 'status' | 'items' | 'total' | 'createdAt'> | null>(null);
  const [error, setError] = useState('');

  const find = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setOrder(null);
    try {
      setOrder(await api('/api/track', { method: 'POST', body: { orderId, phone } }));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const reached = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 space-y-8">
      <h1 className="text-4xl font-semibold text-ink">Track your order</h1>
      <form onSubmit={find} className="space-y-4">
        <label className="block">Order number<input required className={field} value={orderId} onChange={(e) => setOrderId(e.target.value)} /></label>
        <label className="block">Phone number used for the order<input required type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <button className="w-full py-4 bg-forest hover:bg-forest-dark text-paper font-semibold rounded-lg">Track</button>
      </form>
      {error && <p role="alert" className="p-4 rounded-lg bg-bloom-tint text-bloom">{error}</p>}
      {order && (
        <section className="bg-parchment rounded-xl border border-linen p-8 space-y-6">
          <p className="font-semibold text-ink">{order.orderId} · {rupees(order.total)}</p>
          {reached < 0 ? <p>{order.status === 'Cancelled' ? 'This order was cancelled.' : 'The payment has not been confirmed yet.'}</p> : (
            <ol className="flex justify-between">
              {STEPS.map((s, i) => <li key={s} aria-current={i === reached ? 'step' : undefined} className={i <= reached ? 'font-semibold text-forest' : 'text-muted'}>{s}</li>)}
            </ol>
          )}
          <ul className="text-ink-soft">{order.items.map((i) => <li key={i.id}>{i.quantity} × {i.name}</li>)}</ul>
        </section>
      )}
    </div>
  );
};

export default TrackOrderPage;
