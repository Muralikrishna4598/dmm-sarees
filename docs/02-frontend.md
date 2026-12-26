# 02 · Frontend architecture

## Stack

| Layer | Choice |
|-------|--------|
| Framework | TanStack Start v1 (React 19, SSR-capable) |
| Build | Vite 7 |
| Styling | Tailwind CSS v4 via `src/styles.css` (`@import "tailwindcss" source(none)` + `@source "../src"`) |
| Router | TanStack Router, file-based routes in `src/routes` |
| UI primitives | shadcn-style components in `src/components/ui` (Radix under the hood) |
| Icons | `lucide-react` |
| Toasts | `sonner` (`<Toaster position="top-center" richColors />` mounted once in `__root.tsx`) |
| Validation | `zod` (shop search params) + hand-written field validators (checkout, contact) |
| Payments | `@/integrations/payments` → `PaymentCheckoutBlock` |

## Route map

| Path | File | Purpose |
|------|------|---------|
| `/` | `routes/index.tsx` | Hero, trust strip, best sellers, pieces-vs-bundles, new arrivals, 5-step flow, weaver band, CTA |
| `/shop` | `routes/shop.tsx` | Layout only — renders `<Outlet />` |
| `/shop/` | `routes/shop.index.tsx` | Catalogue: piece/bundle toggle, colour + fabric filters, 4 sorts, live stock |
| `/shop/:sareeId` | `routes/shop.$sareeId.tsx` | Gallery, spec table, piece/bundle buy box, weaver card, cross-sell |
| `/cart` | `routes/cart.tsx` | Bulk cart, per-line unit stepper, savings, GST, freight, minimum check |
| `/checkout` | `routes/checkout.tsx` | 4 steps: business details → confirm → viewing slot → payment |
| `/orders` | `routes/orders.tsx` | Tabs: Orders / Returns / Viewing slots |
| `/orders/:orderId` | `routes/orders_.$orderId.tsx` | Order detail: pieces, packing choice, timeline, dispatch desk, slot, payment, shipment, returns |
| `/track/:orderId` | `routes/track.$orderId.tsx` | Shared tracking link (buyer + house see the same page) |
| `/appointments` | `routes/appointments.tsx` | Book a video call or showroom visit; list + cancel |
| `/weavers` | `routes/weavers.tsx` | Tabs: weavers / suppliers |
| `/dashboard` | `routes/dashboard.tsx` | Partner dashboard: KPIs, bulk order builder, dispatch chart, payouts, team & salaries |
| `/contact` | `routes/contact.tsx` | Enquiry form, trade details, FAQ accordion |
| `/terms` | `routes/terms.tsx` | 10 numbered trade clauses |
| `/docs` | `routes/docs.tsx` | This handbook, in-app |

`src/routes/shop.tsx` exists so `/shop` and `/shop/:sareeId` share a layout slot without
duplicating the index page.

## Components

| File | Role |
|------|------|
| `components/site-header.tsx` | Sticky two-tier header: oxblood announcement bar + paper nav. Cart badge, "Start order" CTA, mobile `Sheet` menu under `lg` |
| `components/site-footer.tsx` | 4-column footer: house blurb + address, Wholesale links, House links, GSTIN/payments line |
| `components/saree-card.tsx` | The catalogue unit: 3:4 image, tag badge, rating, weaver + stock overlay, piece price, bundle price, one-tap "add bundle" |
| `components/order-status.tsx` | `StatusBadge` (5 order states), `ToneBadge` (generic tinted label), `OrderTimeline` (vertical event list) |
| `components/ui/*` | 40+ primitives (button, tabs, dialog, sheet, select, accordion, table, chart…). Only the ones listed in imports are used |

## State

One provider, `src/lib/store.tsx`, wraps the app in `__root.tsx`. It owns cart, orders and
appointments, persists them to `localStorage`, and exposes derived totals. Details in
[03-backend-data.md](./03-backend-data.md).

## Responsive rules

Mobile-first, verified at 360 / 390 / 768 / 1280 px.

- **Header:** full nav at `lg`; below that the nav collapses into a right-side `Sheet`
  (`w-[86vw] max-w-sm`). The announcement bar truncates rather than wraps.
- **Product grids:** `grid-cols-2` on phones → `lg:grid-cols-4`. Two-up is deliberate: a
  wholesale buyer compares two sarees at a time, and one-up wastes the fold.
- **Checkout:** stepper is `grid-cols-2` on phones, `sm:grid-cols-4` on tablet+. The summary
  aside is `lg:sticky lg:top-28` and stacks under the form on phones.
- **Dashboard:** KPI strip `grid-cols-2` → `lg:grid-cols-4`; the bulk builder and charts stack.
- **Tables:** wrapped in `overflow-x-auto` so a 6-column payout table scrolls inside its card
  instead of breaking the page.
- **Touch targets:** every icon button is `size-9` (36 px) or larger; the cart stepper uses
  full-width rows on phones.
- **Images:** `aspect-[3/4]` cards and `aspect-[4/3]` editorial blocks, `object-cover`,
  `loading="lazy"` below the fold.

## SEO

- `__root.tsx` sets `charSet`, `viewport`, title, description, `og:type`, `og:site_name`,
  `twitter:card`, font preconnects and the stylesheet link.
- Every content route has its own `head()` with a unique title, description, `og:title` and
  `og:description`. Titles stay under 60 characters, descriptions under 160.
- `/` additionally emits `application/ld+json` `Store` schema (name, address, phone,
  price range) and copies the hero image URL into `og:image` + `twitter:image`.
- One `<h1>` per page; sections use `<h2>`/`<h3>`. Images carry descriptive alt text
  ("Kalyani Oxblood Temple — Oxblood Maroon Dharmavaram silk saree").
- `public/robots.txt` is present.

## Accessibility

Semantic landmarks (`header`, `nav`, `main`, `footer`, `article`, `ol/li`), labelled icon
buttons (`aria-label` on the add-to-bundle button, `sr-only` on the menu trigger), visible
focus rings from `--ring`, and colour never carries meaning alone — status is always text plus
tint.
