# SeedSphere

An online store for premium agricultural seeds, with cart, wishlist, Razorpay checkout and an admin dashboard.

<!-- headline -->
- Full storefront of 100 seed varieties with Razorpay checkout: the server sets every price and checks every payment signature
- 11 automated tests cover pricing, payments, order tracking and admin access; try it with one command, no keys needed

[**Research notes**](docs/RESEARCH_NOTES.md)
<!-- /headline -->

## Problem statement

Farmers and small buyers who want quality agricultural seeds online often deal with cluttered sites, unclear
product details and clumsy checkout.

## Solution

SeedSphere is a clean e-commerce store for seeds: browse and filter products, keep a cart and wishlist, pay
with Razorpay, and manage the catalogue from an admin dashboard. Products are stored in Firebase Firestore.

## Features

- Product list, product detail, cart, wishlist and checkout pages.
- Cart recommendations based on what is already in the cart.
- Razorpay payments: the browser sends only product ids and quantities. The server works out the total, creates the
  order (`/api/create-order`) and verifies the payment signature (`/api/verify-payment`).
- Order tracking with the order number and phone number, without showing the address.
- Admin dashboard to add, edit and delete products, see orders and move them from paid to delivered. The server
  checks the Google sign-in on every admin request.
- Cart and wishlist survive a page reload.
- Firestore security rules (`firestore.rules`) that keep orders private.

## Architecture

```
React (Vite) pages -> /api -> Express (server/app.ts) -> Store: Firestore, or memory in demo mode
                                                      -> Payments: Razorpay order + signature check
```

## Tech stack

TypeScript, React, Vite, Tailwind CSS, Firebase (Firestore, Admin SDK), Express, Razorpay.

## Setup

Try it without any account. Products and orders live in memory and payments are simulated:

```bash
npm install
npm run demo           # http://localhost:3000, admin at /admin
```

Run it with real services:

```bash
cp .env.example .env   # Firebase, Razorpay and admin emails
npm run dev
npm run build && NODE_ENV=production npm start
```

Checks: `npm test`, `npm run lint`.

## Results

A working storefront: browse, order, pay, track and manage, tested end to end against the server's API.

<!-- 8-layer -->
