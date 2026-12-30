import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { rupees } from '../lib/pricing';
import { CATEGORIES, ORDER_STATUSES, type Order, type OrderStatus, type Product } from '../types';

const EMPTY = { id: '', name: '', price: '', category: 'Vegetables', image: '', description: '', featured: false };
type Form = typeof EMPTY;
const field = 'w-full px-4 py-3 bg-paper border border-linen rounded-lg focus:outline-none focus:border-forest transition-colors';
const card = 'bg-parchment rounded-xl border border-linen';

const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [o, p] = await Promise.all([api<Order[]>('/api/admin/orders', { admin: true }), api<Product[]>('/api/products')]);
    setOrders(o);
    setProducts(p);
  }, []);

  /** Runs one change, then shows what the server now holds. */
  const run = useCallback(async (change: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await change();
      await load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }, [load]);

  useEffect(() => void run(async () => {}), [run]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;
    const { id, ...body } = form;
    const ok = await run(() => api(`/api/admin/products${id ? `/${encodeURIComponent(id)}` : ''}`, {
      method: id ? 'PUT' : 'POST', admin: true, body: { ...body, price: Number(body.price) },
    }));
    if (ok) setForm(null);
  };

  const paid = orders.filter((o) => o.status !== 'Pending' && o.status !== 'Cancelled');
  const shown = products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="min-h-screen bg-paper paper-grain font-sans">
      <header className="bg-parchment border-b border-linen">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-ink"><Leaf className="h-6 w-6 text-forest" /> SeedSphere admin</Link>
          <nav className="flex gap-2">
            {(['orders', 'products'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
                className={`px-4 py-2 rounded-xl font-semibold capitalize ${tab === t ? 'bg-forest text-paper' : 'text-ink-soft hover:bg-linen/60'}`}>{t}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        {error && <p role="alert" className="p-4 rounded-lg bg-bloom-tint text-bloom font-medium">{error}</p>}
        <div className="grid sm:grid-cols-3 gap-4">
          {[['Revenue', rupees(paid.reduce((n, o) => n + o.total, 0))], ['Paid orders', paid.length], ['Products', products.length]].map(([label, value]) => (
            <div key={label} className={`${card} p-6`}>
              <p className="text-sm text-ink-soft">{label}</p>
              <p className="font-display text-3xl font-semibold text-ink">{value}</p>
            </div>
          ))}
        </div>

        {tab === 'orders' && (
          <section className="space-y-4">
            {!orders.length && !busy && <p className="text-ink-soft">No orders yet.</p>}
            {orders.map((o) => (
              <article key={o.orderId} className={`${card} p-6 flex flex-wrap justify-between gap-4`}>
                <div>
                  <h2 className="font-semibold text-ink">{o.orderId}</h2>
                  <p className="text-sm text-ink-soft">{new Date(o.createdAt).toLocaleString('en-IN')}</p>
                  <p className="text-sm text-ink-soft mt-2">{o.customer.name}, {o.customer.phone}<br />{o.customer.address}, {o.customer.pincode}</p>
                  <p className="text-sm text-ink-soft mt-2">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
                </div>
                <div className="text-right space-y-2">
                  <p className="text-xl font-semibold text-forest">{rupees(o.total)}</p>
                  <select aria-label={`Status of ${o.orderId}`} className={field} value={o.status} disabled={busy}
                    onChange={(e) => run(() => api(`/api/admin/orders/${encodeURIComponent(o.orderId)}`, { method: 'PATCH', admin: true, body: { status: e.target.value as OrderStatus } }))}>
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} disabled={s === 'Pending' || (o.status === 'Pending' && s !== 'Cancelled')}>{s}</option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </section>
        )}

        {tab === 'products' && (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <input aria-label="Search products" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} flex-1 min-w-48`} />
              <button onClick={() => setForm(EMPTY)} className="px-6 py-3 bg-forest text-paper font-semibold rounded-lg flex items-center gap-2"><Plus className="h-5 w-5" /> Add product</button>
            </div>
            {form && (
              <form onSubmit={save} className={`${card} p-6 grid sm:grid-cols-2 gap-4`}>
                <label>Name<input required maxLength={100} className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label>Price (₹)<input required type="number" min="0.01" step="0.01" className={field} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
                <label>Category<select className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label>Image link<input required type="url" pattern="https://.*" maxLength={500} className={field} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></label>
                <label className="sm:col-span-2">Description<textarea required maxLength={1000} className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Show on the home page</label>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setForm(null)} className="px-6 py-3 font-semibold text-ink-soft">Cancel</button>
                  <button disabled={busy} className="px-6 py-3 bg-forest text-paper font-semibold rounded-lg disabled:opacity-60">Save</button>
                </div>
              </form>
            )}
            <ul className={`${card} divide-y divide-linen`}>
              {shown.map((p) => (
                <li key={p.id} className="p-4 flex items-center gap-4">
                  <img src={p.image} alt="" className="h-12 w-12 rounded-xl object-cover" referrerPolicy="no-referrer" />
                  <div className="flex-1"><p className="font-semibold text-ink">{p.name}</p><p className="text-sm text-ink-soft">{p.category}</p></div>
                  <span className="font-semibold text-forest">{rupees(p.price)}</span>
                  <button aria-label={`Edit ${p.name}`} onClick={() => setForm({ ...EMPTY, ...p, price: String(p.price) })} className="p-2 text-ink-soft hover:text-forest"><Pencil className="h-5 w-5" /></button>
                  <button aria-label={`Delete ${p.name}`} disabled={busy} className="p-2 text-ink-soft hover:text-bloom"
                    onClick={() => window.confirm(`Delete ${p.name}?`) && run(() => api(`/api/admin/products/${encodeURIComponent(p.id)}`, { method: 'DELETE', admin: true }))}><Trash2 className="h-5 w-5" /></button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
