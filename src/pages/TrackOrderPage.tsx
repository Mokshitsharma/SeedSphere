import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { rupees } from '../lib/pricing';
import type { Order } from '../types';

const STEPS = ['Paid', 'Packed', 'Shipped', 'Delivered'] as const;
const field = 'w-full px-6 py-4 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500';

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
      <h1 className="text-4xl font-bold text-stone-900">Track your order</h1>
      <form onSubmit={find} className="space-y-4">
        <label className="block">Order number<input required className={field} value={orderId} onChange={(e) => setOrderId(e.target.value)} /></label>
        <label className="block">Phone number used for the order<input required type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl">Track</button>
      </form>
      {error && <p role="alert" className="p-4 rounded-2xl bg-rose-50 text-rose-700">{error}</p>}
      {order && (
        <section className="bg-white rounded-3xl border border-stone-200 p-8 space-y-6">
          <p className="font-bold text-stone-900">{order.orderId} · {rupees(order.total)}</p>
          {reached < 0 ? <p>{order.status === 'Cancelled' ? 'This order was cancelled.' : 'The payment has not been confirmed yet.'}</p> : (
            <ol className="flex justify-between">
              {STEPS.map((s, i) => <li key={s} aria-current={i === reached ? 'step' : undefined} className={i <= reached ? 'font-bold text-emerald-700' : 'text-stone-400'}>{s}</li>)}
            </ol>
          )}
          <ul className="text-stone-600">{order.items.map((i) => <li key={i.id}>{i.quantity} × {i.name}</li>)}</ul>
        </section>
      )}
    </div>
  );
};

export default TrackOrderPage;
