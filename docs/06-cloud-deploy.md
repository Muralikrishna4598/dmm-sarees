# 06 · Environment, build, hosting and Cloud

## Environment variables

The app reads **publishable** values only. Nothing secret is in the client bundle.

| Variable | Scope | Used by |
|----------|-------|---------|
| `VITE_SUPABASE_URL` | browser | Cloud client |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | browser | Cloud client |
| `VITE_SUPABASE_PROJECT_ID` | browser | Cloud client |
| `SUPABASE_URL` | server | server functions (read inside `.handler()`) |
| `SUPABASE_PUBLISHABLE_KEY` | server | server functions |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | admin tasks — never returned, never logged |

`.env` is managed by the platform and must not be edited by hand. Payment credentials are held
by the Payments integration, not by this project.

## Commands

```sh
npm run dev       # Vite dev server (preview)
npm run build     # production build
npm run preview   # serve the build locally
npm run lint      # eslint
npm run format    # prettier
```

## Hosting

- Preview: `https://preview-1798285505553237691.vibepreview.app`
- Published: not published yet — publishing is a one-click action in the builder.
- Runtime target: edge (Cloudflare Workers-style `fetch` handler in `src/server.ts`), so there is
  no long-lived Node process. Anything stateful must go through Cloud or a server function.

## Cloud is ON

Cloud is the platform's managed backend: Postgres, email/password auth and file storage. It is
enabled on this project. What that means in the running app:

1. **Real accounts.** Buyers sign up and sign in with email and password at `/auth`. The
   session lives in the browser and is refreshed automatically.
2. **A per-business ledger.** Confirmed orders, their lines, timelines, damage claims and
   viewing slots are stored in Postgres against `auth.uid()`.
3. **Row-level security.** Every policy is written `to authenticated using (auth.uid() = user_id)`,
   so one wholesaler can never read another's orders, prices or invoices.
4. **A gated account area.** `/orders`, `/orders/:id`, `/appointments` and `/checkout` sit behind
   `src/routes/_authenticated/route.tsx`, which redirects guests to
   `/auth?redirect=<page>` and back again after sign-in.

The cart is deliberately **not** in Cloud — it is a browser draft (`dsp.cart.v1`) until an order
is confirmed.

### Schema that is live

Migration `20261226150428_add_buyer_accounts_orders_and_viewing.sql`.

| Table | Holds | Access |
|-------|-------|--------|
| `profiles` | business name, contact, phone, GSTIN, address | own row; admins read all |
| `orders` | totals, GST, freight, advance, packaging choice, status, slot, packing slot, payment, tracking | own rows; admins read all |
| `order_lines` | one row per design: mode, units, pieces, unit price, line total | via parent order |
| `order_events` | the timeline shown on the order page | via parent order |
| `order_returns` | damage-only claims with the 92% credit | via parent order |
| `appointments` | the 30-minute viewing slots | own rows; admins read all |
| `user_roles` + `has_role()` | `admin` / `staff` / `buyer` | own roles; `has_role` is security definer |

Every table carries `grant … to authenticated`, `grant all … to service_role`, RLS enabled, and
policies that name their role explicitly. No table is granted to `anon`.

### How the app talks to it

| Layer | File | Job |
|-------|------|-----|
| Data access | `src/lib/cloud/orders.ts` | row ⇄ `Order` mapping, load/save orders, slots, profile |
| Sync hook | `src/lib/cloud/use-ledger.ts` | session listener, pull on sign-in, debounced push on change |
| Store | `src/lib/store.tsx` | unchanged public API — `orders`, `placeOrder`, `updateOrder`, … |
| Gate | `src/routes/_authenticated/route.tsx` | `ssr: false`, `getUser()` in `beforeLoad` |
| Sign-in | `src/routes/auth.tsx` | email/password sign-in and sign-up, returns to `?redirect=` |

Because the store's API did not change, every page that already used `useStore()` kept working.

### Still to wire

- **Admin control room** (`/admin/*`) still reads its configuration from `localStorage`
  (`dsp.admin.v1`) and its sign-in is still the local demo session in
  `src/lib/backend/auth.tsx`. Moving it to Cloud means a `house_settings` table plus
  `user_roles`-checked server functions.
- **Packing videos and damage photos** — storage buckets and signed URLs are not built yet.
- **Email confirmation** is on by default, so a new sign-up must click the link in the
  confirmation email before the account opens. Auto-confirm can be switched on in
  More → Cloud if you would rather skip that step.

## Security posture today

- No secrets in the client bundle; the service-role key is never read by app code.
- No hand-rolled auth: sessions, refresh and password hashing are Cloud's.
- Every public table has RLS on, with a `TO` role on every policy and a `GRANT` beside it.
- The shared tracking page (`/track/:orderId`) is public by design — it is the link the house
  sends to both the buyer and the counter.
