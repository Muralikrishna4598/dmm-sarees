# Dharmavaram Loom House — project handbook

Everything about this build, in the order it was made, so you can verify it line by line.
The same content is rendered inside the app at **/docs** (tabbed, mobile-friendly).

## Read in this order

| # | File | What it covers |
|---|------|----------------|
| 1 | [01-design-system.md](./01-design-system.md) | Fonts, colour tokens, spacing, radius, utilities, dark mode |
| 2 | [02-frontend.md](./02-frontend.md) | Routes, components, layout, responsive rules, SEO |
| 3 | [03-backend-data.md](./03-backend-data.md) | Data model, store API, persistence, payments, what is real vs demo |
| 4 | [04-order-flow.md](./04-order-flow.md) | Cart → details → confirm → slot → payment → packing → dispatch → track → return |
| 5 | [05-business-rules.md](./05-business-rules.md) | Pricing, GST, freight, minimums, returns, SLAs — with the exact numbers |
| 6 | [06-cloud-deploy.md](./06-cloud-deploy.md) | Environment variables, build, hosting, and the Cloud upgrade path |
| 7 | [07-changelog.md](./07-changelog.md) | The build as a flow: what was added in each pass |
| 8 | [08-code-map.md](./08-code-map.md) | Every file in the project and what it does |

## Honest status (read this first)

- **Frontend:** complete and live — 13 routes, responsive from 360 px to desktop.
- **Backend:** there is **no server database yet**. Cart, orders, returns and appointments
  live in the browser's `localStorage` under three keys (`dsp.cart.v1`, `dsp.orders.v1`,
  `dsp.appointments.v1`). Two demo orders are seeded on first load so the ledger is not empty.
- **Payments:** the platform Payments integration is connected and mounted on checkout and on
  the order page. It is the only real third-party call in the app.
- **Accounts:** there is no sign-in. "Sri Lakshmi Silks" on the dashboard is demo data.
- **Cloud:** not enabled. Enabling it (builder → **More → Cloud**) is what turns this into a
  real multi-user wholesale portal: real accounts, orders saved server-side, RLS per business,
  and file storage for packing videos.

Nothing in this project claims data is private or secure until Cloud is on.
