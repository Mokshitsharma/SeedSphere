import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import Razorpay from 'razorpay';
import firebaseConfig from './firebase-applet-config.json';
import { createApp, type Payments } from './server/app';
import { firestoreStore, memoryStore, seedIfEmpty } from './server/store';
import { initialProducts } from './src/data/initialProducts';

const production = process.env.NODE_ENV === 'production';
const demo = process.env.DEMO_MODE === 'true';
const PORT = Number(process.env.PORT) || 3000;

function razorpay(): Payments | null {
  const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!keyId || !secret || keyId.startsWith('YOUR_')) {
    console.warn('Razorpay keys are not set: the shop opens, checkout is off.');
    return null;
  }
  const client = new Razorpay({ key_id: keyId, key_secret: secret });
  return {
    keyId, secret,
    create: async (paise) => (await client.orders.create({ amount: paise, currency: 'INR', receipt: `r_${Date.now()}` })).id,
  };
}

function liveOptions() {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim().replace(/^(['"])([\s\S]*)\1$/, '$2');
  admin.initializeApp({
    projectId: firebaseConfig.projectId,
    ...(key ? { credential: admin.credential.cert(JSON.parse(key)) } : {}),
  });
  const admins = (process.env.ADMIN_EMAILS ?? '').toLowerCase().split(',').map((e) => e.trim()).filter(Boolean);
  if (!admins.length) console.warn('ADMIN_EMAILS is empty: nobody can open the admin dashboard.');
  return {
    store: firestoreStore(getFirestore(admin.app(), firebaseConfig.firestoreDatabaseId || '(default)')),
    payments: razorpay(),
    isAdmin: async (token: string) => {
      const user = await admin.auth().verifyIdToken(token);
      return !!user.email_verified && admins.includes((user.email ?? '').toLowerCase());
    },
  };
}

function demoOptions() {
  if (production) throw new Error('DEMO_MODE is for your own computer: anyone can be admin in it.');
  console.log('Demo mode: products and orders live in memory, payments are simulated, admin needs no sign-in.');
  return {
    demo: true,
    store: memoryStore(initialProducts),
    payments: { keyId: 'demo', secret: crypto.randomUUID(), create: async () => `order_demo_${crypto.randomUUID().slice(0, 8)}` },
    isAdmin: async (token: string) => token === 'demo',
  };
}

async function start() {
  const options = demo ? demoOptions() : liveOptions();
  if (!demo) {
    await seedIfEmpty(options.store, initialProducts)
      .then((n) => n && console.log(`Added ${n} starter products.`))
      .catch((error) => console.error('Firestore is not reachable:', error.message));
  }
  const app = createApp(options);
  if (production) {
    const dist = path.join(process.cwd(), 'dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    const { createServer } = await import('vite');
    app.use((await createServer({ server: { middlewareMode: true }, appType: 'spa' })).middlewares);
  }
  app.listen(PORT, () => console.log(`SeedSphere on http://localhost:${PORT}`));
}

start();
