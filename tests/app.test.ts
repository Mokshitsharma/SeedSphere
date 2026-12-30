import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, beforeEach, test } from 'node:test';
import { createApp, sign } from '../server/app';
import { memoryStore, seedIfEmpty, type Store } from '../server/store';
import { priceCart } from '../src/lib/pricing';
import type { Product } from '../src/types';

const wheat: Product = { id: 'W', name: 'Wheat', description: 'Seed', price: 46, category: 'Grains', image: 'https://x.test/w.jpg' };
const mango: Product = { ...wheat, id: 'M', name: 'Mango', price: 99.99, category: 'Fruits' };
const customer = { name: 'Asha', phone: '+91 98765 43210', address: '1 MG Road, Indore', pincode: '452001' };
const SECRET = 'secret';
let store: Store, charged: number[], base: string;
const servers: { close(): void }[] = [];
after(() => servers.forEach((s) => s.close()));

async function serve(options: Partial<Parameters<typeof createApp>[0]> = {}) {
  const app = createApp({
    store, isAdmin: async (t) => t === 'boss',
    payments: { keyId: 'key', secret: SECRET, create: async (p) => `order_${charged.push(p)}` }, ...options,
  });
  const server = await new Promise<any>((done) => { const s = app.listen(0, () => done(s)); });
  servers.push(server);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}
async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
}
const buy = (items: unknown, extra = {}) => call('POST', '/api/create-order', { customer, items, ...extra });
const pay = (id: string, signature = sign(SECRET, id, 'pay_1')) =>
  call('POST', '/api/verify-payment', { razorpay_order_id: id, razorpay_payment_id: 'pay_1', razorpay_signature: signature, amount: 1 });

beforeEach(async () => {
  store = memoryStore([wheat, mango]);
  charged = [];
  await serve();
});

test('shipping is free above 500 rupees and for an empty cart', () => {
  assert.deepEqual(priceCart([]), { subtotal: 0, shipping: 0, total: 0 });
  assert.deepEqual(priceCart([{ price: 500, quantity: 1 }]), { subtotal: 500, shipping: 50, total: 550 });
  assert.equal(priceCart([{ price: 500.01, quantity: 1 }]).total, 500.01);
  assert.equal(priceCart([{ price: 0.1, quantity: 3 }]).subtotal, 0.3);
});

test('the server sets the price, whatever the browser says', async () => {
  const res = await buy([{ id: 'W', quantity: 2, price: 0.01 }], { amount: 1 });
  assert.equal(res.body.amount, 14200); // 2 x 46 + 50 shipping, in paise
  assert.deepEqual(charged, [14200]);
  const order = await store.order(res.body.orderId);
  assert.equal(order?.total, 142);
  assert.equal(order?.status, 'Pending');
  assert.equal(order?.customer.phone, '9876543210');
});

test('bad carts and addresses are refused before a payment is opened', async () => {
  for (const items of [[], 'x', [{ id: 'W', quantity: 0 }], [{ id: 'W', quantity: 1.5 }], [{ id: 'W', quantity: -3 }], [{ id: 'gone', quantity: 1 }]])
    assert.equal((await buy(items)).status, 400);
  for (const bad of [{ phone: '12345' }, { pincode: '000000' }, { name: '' }])
    assert.equal((await call('POST', '/api/create-order', { customer: { ...customer, ...bad }, items: [{ id: 'W', quantity: 1 }] })).status, 400);
  assert.deepEqual(charged, []);
});

test('only a signed payment marks the order as paid, and a repeat changes nothing', async () => {
  const { orderId } = (await buy([{ id: 'M', quantity: 1 }])).body;
  assert.equal((await pay(orderId, 'forged')).status, 400);
  assert.equal((await store.order(orderId))?.status, 'Pending');
  assert.deepEqual((await pay(orderId)).body, { success: true, orderId, total: 149.99 });
  await call('PATCH', `/api/admin/orders/${orderId}`, { status: 'Shipped' }, 'boss');
  await pay(orderId);
  assert.equal((await store.order(orderId))?.status, 'Shipped');
  assert.equal((await pay('order_unknown')).status, 404);
});

test('tracking needs the right phone and does not show the address', async () => {
  const { orderId } = (await buy([{ id: 'W', quantity: 1 }])).body;
  assert.equal((await call('POST', '/api/track', { orderId, phone: '9999999999' })).status, 404);
  const res = await call('POST', '/api/track', { orderId, phone: '98765 43210' });
  assert.equal(res.body.status, 'Pending');
  assert.ok(!('customer' in res.body));
});

test('every admin route needs an admin', async () => {
  for (const [method, path] of [['GET', '/api/admin/orders'], ['PATCH', '/api/admin/orders/x'], ['POST', '/api/admin/products'],
    ['PUT', '/api/admin/products/W'], ['DELETE', '/api/admin/products/W']] as const)
    for (const token of [undefined, 'visitor'])
      assert.equal((await call(method, path, method === 'GET' ? undefined : {}, token)).status, 401);
  assert.equal((await store.products()).length, 2);
});

test('an admin adds, edits and deletes a product', async () => {
  const added = await call('POST', '/api/admin/products', { ...mango, name: 'Papaya', id: 'W' }, 'boss');
  assert.equal(added.status, 201);
  assert.notEqual(added.body.id, 'W'); // the server picks the id: nothing is overwritten
  assert.equal((await call('PUT', '/api/admin/products/W', { ...wheat, price: 50 }, 'boss')).body.price, 50);
  for (const bad of [{ price: 0 }, { price: 'x' }, { category: 'Cars' }, { image: 'javascript:alert(1)' }, { name: '' }])
    assert.equal((await call('PUT', '/api/admin/products/W', { ...wheat, ...bad }, 'boss')).status, 400);
  assert.equal((await call('DELETE', '/api/admin/products/M', undefined, 'boss')).status, 204);
  assert.equal((await call('GET', '/api/products/M')).status, 404);
});

test('an unpaid order can be cancelled but not shipped', async () => {
  const { orderId } = (await buy([{ id: 'W', quantity: 1 }])).body;
  assert.equal((await call('PATCH', `/api/admin/orders/${orderId}`, { status: 'Shipped' }, 'boss')).status, 400);
  assert.equal((await call('PATCH', `/api/admin/orders/${orderId}`, { status: 'Cancelled' }, 'boss')).status, 200);
});

test('without payment keys the shop opens and checkout says so', async () => {
  await serve({ payments: null });
  assert.equal((await call('GET', '/api/products')).body.length, 2);
  assert.equal((await buy([{ id: 'W', quantity: 1 }])).status, 503);
});

test('a simulated payment is offered in demo mode only', async () => {
  assert.ok(!('demoPayment' in (await buy([{ id: 'W', quantity: 1 }])).body));
  await serve({ demo: true });
  const { demoPayment } = (await buy([{ id: 'W', quantity: 1 }])).body;
  assert.equal((await call('POST', '/api/verify-payment', demoPayment)).status, 200);
});

test('starter products are added to an empty shop only', async () => {
  assert.equal(await seedIfEmpty(store, [wheat]), 0);
  assert.equal(await seedIfEmpty(memoryStore([]), [wheat, mango]), 2);
});
