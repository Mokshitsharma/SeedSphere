import type { Firestore } from 'firebase-admin/firestore';
import type { Order, Product } from '../src/types';

export interface Store {
  products(): Promise<Product[]>;
  product(id: string): Promise<Product | null>;
  saveProduct(product: Product): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  orders(): Promise<Order[]>;
  order(id: string): Promise<Order | null>;
  saveOrder(order: Order): Promise<void>;
}

/** Demo mode and tests: everything is lost when the server stops. */
export function memoryStore(seed: Product[]): Store {
  const products = new Map(seed.map((p) => [p.id, p]));
  const orders = new Map<string, Order>();
  return {
    products: async () => [...products.values()],
    product: async (id) => products.get(id) ?? null,
    saveProduct: async (p) => void products.set(p.id, p),
    deleteProduct: async (id) => void products.delete(id),
    orders: async () => [...orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    order: async (id) => orders.get(id) ?? null,
    saveOrder: async (o) => void orders.set(o.orderId, o),
  };
}

export function firestoreStore(db: Firestore): Store {
  const products = db.collection('products');
  const orders = db.collection('orders');
  return {
    products: async () => (await products.get()).docs.map((d) => ({ ...d.data(), id: d.id }) as Product),
    product: async (id) => {
      const d = await products.doc(id).get();
      return d.exists ? ({ ...d.data(), id: d.id } as Product) : null;
    },
    saveProduct: async ({ id, ...data }) => void (await products.doc(id).set(data)),
    deleteProduct: async (id) => void (await products.doc(id).delete()),
    orders: async () => (await orders.orderBy('createdAt', 'desc').limit(200).get()).docs.map((d) => d.data() as Order),
    order: async (id) => {
      const d = await orders.doc(id).get();
      return d.exists ? (d.data() as Order) : null;
    },
    saveOrder: async (o) => void (await orders.doc(o.orderId).set(o)),
  };
}

/** Fills an empty product collection once. */
export async function seedIfEmpty(store: Store, seed: Product[]) {
  if ((await store.products()).length) return 0;
  for (const p of seed) await store.saveProduct(p);
  return seed.length;
}
