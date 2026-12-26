# 07 · Changelog — the build as a flow

Each pass below is a self-contained step you can verify in the preview.

## Pass 9 — Cloud switched on (real accounts and a real ledger)

- **Migration** `20261226150428_add_buyer_accounts_orders_and_viewing.sql`: `profiles`,
  `orders`, `order_lines`, `order_events`, `order_returns`, `appointments`, plus
  `user_roles` and the `has_role()` security-definer function. Every table has RLS on, a
  `TO` role on each policy and a matching `GRANT`.
- **`src/lib/cloud/orders.ts`**: row ⇄ `Order` mapping and the load/save calls, all through
  the browser client so RLS scopes them to the signed-in business.
- **`src/lib/cloud/use-ledger.ts`**: session listener, pull on sign-in, debounced push on
  change. The cart stays local.
- **`src/lib/store.tsx`**: same public API, now backed by the ledger hook — no page changed.
- **`/auth`**: email/password sign-in and sign-up, returns to `?redirect=`.
- **`src/routes/_authenticated/`**: `/orders`, `/orders/:id`, `/appointments` and `/checkout`
  moved behind the gate. A guest hitting any of them lands on `/auth?redirect=…`.
- **Header**: the account control now follows the session (email + sign out, or Sign in).
- **`firstOpenSlot()`** in `src/lib/slots.ts`: checkout, appointments and the packing-slot
  picker now default to the next window that has not started, so a buyer can no longer book
  a slot that has already run.

## Pass 1 — Foundation

- `src/styles.css`: the heritage silk design system — oklch tokens (ivory paper, oxblood,
  temple gold, plum ink, clay, leaf), Marcellus / Karla / Cormorant Garamond, 6 px radius,
  `eyebrow` / `gold-rule` / `silk-weave` / `tabular` utilities, dark-mode variant.
- `src/lib/catalog.ts`: 12 sarees with dual pricing, 5 weavers, 4 employees (salary, attendance,
  assigned weavers), 4 suppliers (lead time, reliability), colour/fabric facets, pricing helpers.
- `src/lib/store.tsx`: cart / orders / appointments context with `localStorage` persistence,
  hydration guard, derived totals, seeded demo orders, status vocabulary.
- `src/lib/format.ts`: `inr`, `inrCompact`, `formatDate`, `formatDateTime`, `daysFromNow`.

## Pass 2 — Shell

- `site-header.tsx`: oxblood announcement bar (wholesale-only, 6-piece minimum, GST invoice),
  paper nav, cart badge, mobile sheet menu.
- `site-footer.tsx`: house blurb, address, two link columns, GSTIN + payments line.
- `__root.tsx`: fonts, viewport, base metadata, `StoreProvider`, `Toaster`, 404 and error
  boundaries.

## Pass 3 — Home

Hero with live bundle card, trust strip (GST / video packing / 48h dispatch / damage-only
returns), best sellers, pieces-vs-bundles comparison, new arrivals, 5-step flow, weaver band
with pull quote, closing CTA. `Store` JSON-LD + `og:image`.

## Pass 4 — Catalogue

- `shop.index.tsx`: piece/bundle toggle, colour chips with real swatches, fabric filter, four
  sorts, live stock totals, empty state — all driven by URL search params.
- `shop.$sareeId.tsx`: gallery, spec table, buy box with mode switch and stepper, weaver card,
  cross-sell.
- `saree-card.tsx`: the reusable catalogue unit with one-tap add-bundle.

## Pass 5 — Cart and checkout

- `cart.tsx`: per-line steppers, bulk saving, GST, freight, 6-piece minimum gate.
- `checkout.tsx`: four steps (business details → confirm → viewing slot → payment) with inline
  validation, 7-day × 5-window slot picker, video/showroom choice, and two payment routes —
  the platform `PaymentCheckoutBlock` or NEFT with `pending` status.

## Pass 6 — Orders, tracking, returns

- `orders.tsx`: tabs for Orders / Returns / Viewing slots with badges, thumbnails, packing
  state, slot and courier summary.
- `orders_.$orderId.tsx`: the control room — pieces, packing choice (video vs standard),
  timeline, dispatch desk (courier + AWB + ETA), slot, payment dialog, shipment, return claims.
- `track.$orderId.tsx`: the shared tracking link with scan history, usable by buyer and house.
- `order-status.tsx`: `StatusBadge`, `ToneBadge`, `OrderTimeline`.

## Pass 7 — Appointments, weavers, dashboard, contact, terms

- `appointments.tsx`: standalone slot booking with mode/date/time, notes, cancel.
- `weavers.tsx`: weavers and suppliers tabs with looms, tenure, specialty, payouts, lead times.
- `dashboard.tsx`: partner dashboard — KPI strip, bulk order builder (design × mode × units),
  pieces-dispatched chart, recent orders, weaver payouts, team & salaries.
- `contact.tsx`: validated enquiry form, loom-house details, trade/GST block, FAQ accordion.
- `terms.tsx`: ten numbered trade clauses.

## Pass 8 — Fix

- Order detail moved to `orders_.$orderId.tsx` so `/orders/:orderId` renders as its own page
  instead of nesting under `/orders`.

## Pass 9 — Documentation (this pass)

- `docs/` — nine markdown files covering design system, frontend, data/backend, order flow,
  business rules, cloud/deploy, changelog and a full code map.
- `/docs` route — the same handbook rendered in-app with tabs, so it can be read and verified on
  a phone without leaving the preview.
- Header and footer now link to the handbook.

## Pass 10 — CRM form tracking

- `src/lib/form-tracking.ts`: one canonical `postTrackingEvent` + `baseTrackingPayload` helper,
  posting `external_form_submission` as `multipart/form-data`, fire-and-forget, reusing the
  visit's `__vibe_sid` session.
- Wired to the wholesale enquiry form on `/contact` (`formId: "wholesale-enquiry"`), with all
  six fields mapped to standard CRM keys — no custom fields required.
- Verified in a browser: submitting the form issues a `POST` to the tracking endpoint and the
  confirmation message renders.

## Known gaps (deliberately not faked)

- No accounts, no server database, no file uploads — all three arrive with Cloud.
- The dashboard's numbers are demo data, not aggregates of real orders.
- Packing videos are a recorded promise on the timeline, not a stored file.
- No email/WhatsApp notifications are actually sent; the copy describes what the house does.
