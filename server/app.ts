import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { priceCart } from '../src/lib/pricing';
import { CATEGORIES, ORDER_STATUSES, type Customer, type Order, type OrderLine, type Product } from '../src/types';
import type { Store } from './store';

export interface Payments {
  keyId: string;
  secret: string;
  /** Opens a payment for `paise` and returns its order id. */
  create(paise: number): Promise<string>;
}

export interface AppOptions {
  store: Store;
  payments: Payments | null;
  /** True when this bearer token belongs to an admin. */
  isAdmin(token: string): Promise<boolean>;
  /** Local demo: payments are simulated. Never on in production (server.ts refuses it). */
  demo?: boolean;
}

class Invalid extends Error {}

const text = (value: unknown, name: string, max: number, min = 1) => {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < min || s.length > max) throw new Invalid(`${name} is missing or too long`);
  return s;
};

function readCustomer(raw: any): Customer {
  const phone = text(raw?.phone, 'Phone', 20).replace(/[\s-]/g, '').replace(/^(\+?91|0)(?=\d{10}$)/, '');
  const pincode = text(raw?.pincode, 'Pincode', 10);
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Invalid('Enter a 10-digit Indian mobile number');
  if (!/^[1-9]\d{5}$/.test(pincode)) throw new Invalid('Enter a 6-digit pincode');
  return { name: text(raw?.name, 'Name', 100), phone, address: text(raw?.address, 'Address', 500), pincode };
}

function readProduct(raw: any, id: string): Product {
  const price = Number(raw?.price);
  if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) throw new Invalid('Price must be above 0');
  if (!CATEGORIES.includes(raw?.category)) throw new Invalid('Unknown category');
  const image = text(raw?.image, 'Image', 500);
  if (!/^https:\/\//.test(image)) throw new Invalid('Image must be an https link');
  return {
    id, price: Math.round(price * 100) / 100, category: raw.category, image,
    name: text(raw?.name, 'Name', 100), description: text(raw?.description, 'Description', 1000),
    ...(raw?.featured ? { featured: true } : {}),
  };
}

export const sign = (secret: string, orderId: string, paymentId: string) =>
  crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');

const same = (a: string, b: string) => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** At most `max` requests a minute per address on the routes that open payments or look orders up. */
function limit(max: number) {
  const seen = new Map<string, { n: number; until: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
    const key = req.ip ?? '';
    const entry = seen.get(key);
    if (!entry || entry.until < now) seen.set(key, { n: 1, until: now + 60_000 });
    else if (++entry.n > max) return void res.status(429).json({ error: 'Too many requests, try again in a minute' });
    next();
  };
}

export function createApp({ store, payments, isAdmin, demo = false }: AppOptions) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  const route = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response) =>
    fn(req, res).catch((error) => {
      if (error instanceof Invalid) return void res.status(400).json({ error: error.message });
      console.error(error);
      res.status(500).json({ error: 'Something went wrong, please try again' });
    });
  const admin = async (req: Request, res: Response, next: NextFunction) => {
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    if (token && (await isAdmin(token).catch(() => false))) return next();
    res.status(401).json({ error: 'Admin sign-in needed' });
  };

  app.get('/api/health', (_req, res) => void res.json({ status: 'ok' }));
  app.get('/api/config', (_req, res) => void res.json({ demo }));

  app.get('/api/products', route(async (_req, res) => res.json(await store.products())));
  app.get('/api/products/:id', route(async (req, res) => {
    const product = await store.product(req.params.id);
    return product ? res.json(product) : res.status(404).json({ error: 'No such product' });
  }));

  // The browser sends product ids and quantities only: names, prices and the total come from the store.
  app.post('/api/create-order', limit(20), route(async (req, res) => {
    if (!payments) return res.status(503).json({ error: 'Payments are not set up on this server' });
    const customer = readCustomer(req.body?.customer);
    const raw = req.body?.items;
    if (!Array.isArray(raw) || !raw.length || raw.length > 50) throw new Invalid('Your cart is empty');
    const wanted = new Map<string, number>();
    for (const line of raw) {
      const quantity = Number(line?.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new Invalid('Quantity must be 1 to 100');
      const id = text(line?.id, 'Product', 100);
      wanted.set(id, (wanted.get(id) ?? 0) + quantity);
    }
    const items: OrderLine[] = [];
    for (const [id, quantity] of wanted) {
      const product = await store.product(id);
      if (!product) throw new Invalid('A product in your cart is no longer sold: please remove it');
      items.push({ id, name: product.name, price: product.price, quantity });
    }
    const price = priceCart(items);
    const paise = Math.round(price.total * 100);
    const orderId = await payments.create(paise);
    await store.saveOrder({ orderId, customer, items, ...price, status: 'Pending', createdAt: new Date().toISOString() });
    const paymentId = `demo_${crypto.randomUUID()}`;
    return res.json({
      orderId, amount: paise, currency: 'INR', keyId: payments.keyId,
      ...(demo ? { demoPayment: { razorpay_order_id: orderId, razorpay_payment_id: paymentId,
        razorpay_signature: sign(payments.secret, orderId, paymentId) } } : {}),
    });
  }));

  app.post('/api/verify-payment', limit(20), route(async (req, res) => {
    if (!payments) return res.status(503).json({ error: 'Payments are not set up on this server' });
    const orderId = text(req.body?.razorpay_order_id, 'Order', 100);
    const paymentId = text(req.body?.razorpay_payment_id, 'Payment', 100);
    if (!same(sign(payments.secret, orderId, paymentId), text(req.body?.razorpay_signature, 'Signature', 200)))
      return res.status(400).json({ error: 'Invalid payment signature' });
    const order = await store.order(orderId);
    if (!order) return res.status(404).json({ error: 'No such order' });
    if (!order.paymentId) // a repeat changes nothing; money for a cancelled order is still on record
      await store.saveOrder({ ...order, paymentId, status: order.status === 'Pending' ? 'Paid' : order.status });
    return res.json({ success: true, orderId, total: order.total });
  }));

  // Tracking needs the order number and the phone it was placed with, and never returns the address.
  app.post('/api/track', limit(10), route(async (req, res) => {
    const order = await store.order(text(req.body?.orderId, 'Order number', 100));
    const phone = String(req.body?.phone ?? '').replace(/\D/g, '').slice(-10);
    if (!order || order.customer.phone !== phone) return res.status(404).json({ error: 'No order with that number and phone' });
    const { orderId, status, items, total, createdAt } = order;
    return res.json({ orderId, status, items, total, createdAt });
  }));

  app.get('/api/admin/orders', admin, route(async (_req, res) => res.json(await store.orders())));
  app.patch('/api/admin/orders/:id', admin, route(async (req, res) => {
    const order = await store.order(req.params.id);
    if (!order) return res.status(404).json({ error: 'No such order' });
    const status = req.body?.status as Order['status'];
    if (!ORDER_STATUSES.includes(status) || status === 'Pending') throw new Invalid('Unknown status');
    if (order.status === 'Pending' && status !== 'Cancelled') throw new Invalid('This order has not been paid');
    const next = { ...order, status };
    await store.saveOrder(next);
    return res.json(next);
  }));
  app.post('/api/admin/products', admin, route(async (req, res) => {
    const product = readProduct(req.body, `SD-${crypto.randomUUID().slice(0, 8)}`);
    await store.saveProduct(product);
    return res.status(201).json(product);
  }));
  app.put('/api/admin/products/:id', admin, route(async (req, res) => {
    if (!(await store.product(req.params.id))) return res.status(404).json({ error: 'No such product' });
    const product = readProduct(req.body, req.params.id);
    await store.saveProduct(product);
    return res.json(product);
  }));
  app.delete('/api/admin/products/:id', admin, route(async (req, res) => {
    await store.deleteProduct(req.params.id);
    return res.status(204).end();
  }));

  app.use('/api', (_req, res) => void res.status(404).json({ error: 'Not found' }));
  return app;
}
