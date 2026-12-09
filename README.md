# Maison Aurelia — Luxury Perfume E-Commerce Platform

An international luxury perfume e-commerce application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Zustand**, **Prisma ORM**, and **PostgreSQL**.

## Features

- **Luxury Storefront:** Black, champagne gold, ivory cream, and alabaster design with Cormorant Garamond & Plus Jakarta Sans typography.
- **15 Perfume Categories:** Men's, Women's, Unisex, Luxury, Designer, Arabian, Oud, Attar & Concentrated Oils, Floral, Woody, Fresh & Citrus, Sweet & Vanilla, Long-Lasting, Affordable, and Premium Gift Sets.
- **Product Detail Pages:** Multi-size variants (`30ml`, `50ml`, `75ml`, `100ml`, `200ml`, `12ml/30ml Attar`), olfactory pyramid (Top, Heart, Base notes), stock tracking, related fragrances, and customer reviews.
- **Shopping Bag & WhatsApp Checkout:** Persistent Zustand cart, wishlist, side-by-side scent comparison, recently viewed history, promo codes, and direct WhatsApp order checkout (`+92 347 1905507`).
- **Protected Admin Dashboard:** JWT-authenticated `/admin` portal for managing perfumes, image uploads, sizes/pricing/stock, categories, brands, discount codes, order statuses, and reviews.

## Getting Started

1. Copy `.env.example` to `.env` and configure your PostgreSQL `DATABASE_URL` and secrets (or use the built-in local PostgreSQL runner in `scripts/with-db.mjs`).
2. Install dependencies and generate Prisma Client:
   ```bash
   npm install
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```
3. Run the development or production server:
   ```bash
   npm run dev
   ```
