# DineLoop — Your table. Your way.

Interactive mobile-first PWA & desktop-responsive prototype for **DineLoop**, a multi-tenant restaurant & cafe SaaS platform tailored for the Indian market (`INR ₹`, GST, UPI).

> **Architecture Note:** This Next.js application serves as the **Web / Digital Menu / Ops Prototype**. Production customer & restaurant mobile applications will be built with **Kotlin Multiplatform** (Android: Jetpack Compose, iOS: SwiftUI) sharing domain logic with this platform.

## Key Features Implemented

### Dual-Theme Visual System (Instant Toggle)
- **Ember Dark**: Charcoal/near-black canvas (`#0E0C0B`), frosted glass cards, and vibrant ember orange (`#F58220`) / electric lime (`#C6FF42`) accents.
- **Cream Espresso**: Warm oat parchment canvas (`#F5F0E8`), crisp white cards, and deep espresso (`#3B281E`) accents.

### P0 — Customer Flows
- **Onboarding & Auth** (`/onboarding`, `/auth`): 3-slide editorial onboarding, mobile OTP login (`1234` demo), Google sign-in, and Guest session with seamless conversion.
- **Discovery Home & Storefronts** (`/`, `/restaurants/[slug]`): Area selector, search & Veg-Only filter, category pills, limited-time combo hero, Popular Now grid, trending restaurants, branches & reviews.
- **QR / NFC Digital Menu** (`/menu/[slug]`, `/r/[slug]/t/[token]`): Zero-install browser menu with opaque table tokens (`BR-002`), Waiter Assistance quick actions (`Call Waiter`, `Water`, `Cutlery`, `Request Bill`), and interactive QR/NFC Simulator modal.
- **Food Item Customization**: Modal/bottom-sheet customizer supporting Size/Milk/Sweetness pill selectors, toggle-switch add-ons, special preparation notes, live INR pricing, and shared-table participant attribution.
- **Shared Table Cart & Split Billing** (`/cart`): Multi-diner table session (`+ Add Diner`), item attribution, promo codes (`WELCOME20`, `BURGER20`, `CAFE100`, `DINELOOP50`), and Split Bill modes (`Combined`, `Equal Split`, `My Items`).
- **Checkout & Live Order Tracking** (`/checkout`, `/orders/[id]`): Dine-in / Takeaway / Delivery, UPI / Card / Pay at Counter, and real-time order progress synced with KDS via `BroadcastChannel`.

### P1 — Restaurant & Kitchen Operations
- **Restaurant Dashboard** (`/staff/dashboard`): Today's sales, pending orders, AOV, hourly revenue chart, live waiter service requests queue, table floor map, and live stock availability toggles.
- **Kitchen Display System (KDS)** (`/staff/kds`): Station routing (`Grill & Mains`, `Coffee & Bar`, `Bakery & Sides`), live ticking preparation timers with delayed-order alerts, item-level prep checkboxes, and status progression synced back to customer tracking.
- **POS & Billing** (`/staff/pos`): Active table bills, GST tax invoice preview, UPI/Card/Cash settlement, refund processing with automatic loyalty points reversal (`BR-007`), and single-use Coupon QR validator (`BR-005`).

### P2 — Retention & Loyalty
- **Loyalty & Coupon Wallet** (`/rewards`): DineLoop Club membership tier progress, scannable SVG QR codes for every active coupon, and an auditable points transaction ledger (`BR-006`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
