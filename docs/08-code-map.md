# 08 · Code map

Every file that matters, and what it is for.

## Root

| File | Purpose |
|------|---------|
| `package.json` | Scripts (`dev`, `build`, `preview`, `lint`, `format`) and dependencies |
| `vite.config.ts` | Vite + TanStack Start + Tailwind v4 plugin, tsconfig paths |
| `tsconfig.json` | Path alias `@/*` → `src/*`, strict mode |
| `components.json` | shadcn generator config (style, aliases) |
| `public/robots.txt` | Crawler rules |
| `README.md` | Starter readme |
| `docs/*.md` | This handbook |

## `src/`

| File | Purpose |
|------|---------|
| `styles.css` | Design system: tokens, fonts, base layer, custom utilities |
| `router.tsx` | `createRouter` with `routeTree` and a `QueryClient` |
| `routeTree.gen.ts` | **Generated** — do not edit |
| `start.ts` | `errorMiddleware` + CSRF middleware for server functions |
| `server.ts` | Edge `fetch` handler with catastrophic-SSR normalisation |
| `lib/catalog.ts` | Sarees, weavers, employees, suppliers, facets, pricing helpers |
| `lib/store.tsx` | Cart / orders / appointments context + persistence + business logic |
| `lib/format.ts` | Currency and date formatters |
| `lib/utils.ts` | `cn()` class merger |
| `lib/error-page.ts` | Styled 500 page markup |
| `lib/error-capture.ts` | Captures the last swallowed error |
| `lib/vibe-error-reporting.ts` | Reports boundary errors |
| `hooks/use-mobile.tsx` | Breakpoint hook for the UI primitives |
| `integrations/payments/*` | **Auto-generated** payment checkout, upsell and catalog clients |

## `src/components/`

| File | Purpose |
|------|---------|
| `site-header.tsx` | Sticky header, nav, cart badge, mobile sheet |
| `site-footer.tsx` | Footer with house details and link columns |
| `saree-card.tsx` | Catalogue card with dual pricing and add-bundle |
| `order-status.tsx` | Status badge, tone badge, order timeline |
| `ui/*` | 40+ primitives: accordion, alert, badge, button, calendar, card, carousel, chart, checkbox, dialog, drawer, dropdown-menu, form, hover-card, input, label, popover, progress, radio-group, scroll-area, select, separator, sheet, skeleton, slider, sonner, switch, table, tabs, textarea, toggle, tooltip… |

## `src/routes/`

| File | Purpose |
|------|---------|
| `__root.tsx` | Shell: fonts, metadata, providers, toaster, 404 + error boundaries |
| `index.tsx` | Home |
| `shop.tsx` | `/shop` layout (`<Outlet />`) |
| `shop.index.tsx` | Catalogue with filters and sorts |
| `shop.$sareeId.tsx` | Saree detail and buy box |
| `cart.tsx` | Bulk cart |
| `checkout.tsx` | Four-step checkout with slot booking and payment |
| `orders.tsx` | Orders / returns / slots tabs |
| `orders_.$orderId.tsx` | Order detail control room |
| `track.$orderId.tsx` | Shared shipment tracking link |
| `appointments.tsx` | Viewing-slot booking |
| `weavers.tsx` | Weavers and suppliers |
| `dashboard.tsx` | Partner dashboard |
| `contact.tsx` | Enquiry form, trade details, FAQ |
| `terms.tsx` | Trade terms |
| `docs.tsx` | This handbook, in-app |

## Data flow in one line

`catalog.ts` (static truth) → `store.tsx` (cart + orders + appointments, persisted) →
routes render it → `integrations/payments` handles money → `localStorage` keeps it between
visits until Cloud replaces that layer.
