# Pharmacy Eli Lilly

A React + Convex multi-medication pharmacy website, inspired by Eli Lilly's
Zepbound / Tirzepatide / Foundayo landing pages. Designed with the
`creative-design-expert` Cascade skill (Trustworthy + Premium emotional target).

> **Design language:** navy hero (`#131C36`) with lime accent (`#A3E635`),
> Fraunces display + Inter body, fluid `clamp()` type scale, Framer Motion,
> dark navbar pill, inline SVG art.

## Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Routing:** react-router-dom v6
- **Styling:** TailwindCSS v3 + CSS tokens (`src/styles/globals.css`)
- **Fonts:** Fraunces (display) + Inter (body), via `@fontsource`
- **Icons:** Lucide React + inline SVG brand/hero art
- **Animation:** Framer Motion (entrance, page transitions, SVG draw, spring hovers)
- **Forms:** React Hook Form + Zod (+ Zustand for checkout state)
- **Backend:** Convex (products, dosages, orders, settings — all dynamic)
- **Notifications:** Sonner toasts

## Features

### Public site
- **Home** — hero + dynamic medication directory (live from Convex)
- **/medication/:slug** — Zepbound-style landing page
  - Colored hero with accent blob, grain overlay, word-based fade
  - Benefits, How it works (animated SVG), Dosage selector with subscribe-and-save
  - Safety panel with Important Safety, Indications, Side effects
  - Sticky "Start checkout" CTA
- **/checkout/:slug** — 6-stage staged form
  1. Basic info (name, DOB, phone *required*, email optional)
  2. Prescription? (Yes / No — No is blocked if product requires Rx)
  3a. Upload prescription (file + doctor + date) **or**
  3b. Medical questionnaire (condition, duration, existing conditions,
      pregnancy, current meds, allergies) — flags risky conditions for review
  4. Safety confirmations
  5. Delivery address
  6. Review with edit-jump buttons + final compliance confirm
  - Auto-saves to `localStorage`. Product-change resets prescription state.
- **/order/:orderNumber** — Confirmation with celebratory spring animation,
  status messaging (pending vs awaiting review), phone-based follow-up note.

### Admin panel (`/admin`, password-gated)
- **Dashboard** — stats (products, orders, pending/review count, revenue)
- **Products** — list, create, edit, delete medications dynamically
- **Product editor** — full form: identity, appearance (colors), clinical
  (indications, side effects, safety), rules (Rx required, subscription, active),
  **dosages CRUD** with one-time + subscription pricing in cents, in-stock,
  sort order. Live hero preview.
- **Orders** — filter by status, open detail
- **Order detail** — customer / prescription / medical / delivery,
  status workflow (pending → awaiting_review → paid → fulfilled → cancelled),
  payment instructions, internal notes
- **Settings** — site name, support phone, SMTP for email notifications,
  payment instructions template

### Data model (Convex, `convex/schema.ts`)
- `products` — identity, clinical, rules, SEO, flags
- `dosages` — per-product variants with `oneTimePrice` + `subscriptionPrice`
- `orders` — full order snapshot including medical questionnaire
- `settings` — key/value (site, smtp, payment instructions)

## Getting started

### 1. Install
```bash
npm install
```

### 2. Set up Convex backend
```bash
npx convex dev
```
This will prompt you to sign in to Convex, create a deployment, and write
`VITE_CONVEX_URL` into `.env.local`.

### 3. Seed demo products
In a new terminal (leave `convex dev` running):
```bash
npx convex run seed:run
```
This inserts **Zepbound**, **Tirzepatide**, and **Foundayo** with multiple dosages each. Idempotent.

### 4. Set admin password
Create `.env.local`:
```
VITE_CONVEX_URL=https://your-deployment.convex.cloud
VITE_ADMIN_PASSWORD=your-strong-password
```
(Defaults to `admin` if not set.)

### 5. Run the dev server
```bash
npm run dev
```
Open http://localhost:5173

## Structure

```
convex/                    Convex backend (schema + queries/mutations)
  schema.ts                All tables
  products.ts              CRUD products
  dosages.ts               CRUD dosages
  orders.ts                Create, list, update status, stats
  settings.ts              Key/value settings
  seed.ts                  Demo data insert
src/
  main.tsx                 Entry + Convex provider
  App.tsx                  Routes
  styles/globals.css       Tokens + Tailwind + fonts
  components/
    brand/LillyMark.tsx    Decorative "Lilly" SVG mark + product wordmark
    layout/                Navbar, Footer, SiteLayout
    admin/AdminLayout.tsx
  pages/                   Public pages
    HomePage.tsx
    ProductPage.tsx
    CheckoutPage.tsx
    OrderConfirmationPage.tsx
    NotFoundPage.tsx
    admin/                 Admin pages (7 files)
  stores/
    checkout.ts            Zustand (persisted) — staged form state
    admin.ts               Admin auth (localStorage)
  lib/utils.ts             cn(), formatPrice, formatDate
```

## Build order the project follows

1. Convex schema + functions (backend first — everything is dynamic)
2. Admin panel (create medications before the public site can render them)
3. Public frontend (reads from Convex)
4. Checkout staged form
5. Order management workflow

## Notes

- **No payment gateway.** Orders are placed as `pending`; admin manually moves
  them to `paid` after receiving payment via whatever channel configured in
  Settings → Payment instructions.
- **Risky condition flagging.** If a customer with no prescription selects
  conditions like "Medullary thyroid cancer" or "MEN 2", the order is placed
  in `awaiting_review` for pharmacist evaluation.
- **Prescription upload** currently uses object URLs for demo. For production,
  wire to Convex file storage (`ctx.storage.generateUploadUrl()`).
- **Trademark notice.** Names (Zepbound, Tirzepatide, Foundayo) and the
  decorative "Lilly" mark used here are for inspiration/demo purposes only.
  For production use you must obtain permission from the rights holders.

## License

Private / demo.
