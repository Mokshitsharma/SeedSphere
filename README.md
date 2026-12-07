# SeedSphere

An online store for premium agricultural seeds, with cart, wishlist, Razorpay checkout and an admin dashboard.

## Problem statement

Farmers and small buyers who want quality agricultural seeds online often deal with cluttered sites, unclear
product details and clumsy checkout.

## Solution

SeedSphere is a clean e-commerce store for seeds: browse and filter products, keep a cart and wishlist, pay
with Razorpay, and manage the catalogue from an admin dashboard. Products are stored in Firebase Firestore.

## Features

- Product list, product detail, cart, wishlist and checkout pages.
- Cart recommendations based on what is already in the cart.
- Razorpay payments: the server creates the order (`/api/create-order`) and verifies the signature
  (`/api/verify-payment`).
- Admin dashboard to add and edit products.
- Firestore security rules (`firestore.rules`).

## Architecture

```
React (Vite) pages -> Cart/Wishlist context -> Firestore (products, orders)
                   -> Express server.ts -> Razorpay order + signature check
```

## Tech stack

TypeScript, React, Vite, Tailwind CSS, Firebase (Firestore, Admin SDK), Express, Razorpay.

## Setup

```bash
npm install
cp .env.example .env   # Firebase and Razorpay keys
npm run dev
```

## Results

A working storefront with payment order creation and server-side signature verification.

## Limitations and future work

- No delivery tracking or order emails yet.
- Product search is basic; add filters by crop, season and region.

<!-- 8-layer -->
