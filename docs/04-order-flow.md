# 04 · The order flow, end to end

This is the spine of the product. Every step below is clickable in the preview.

```
Shop → Cart → Checkout (4 steps) → Order detail → Packing → Dispatch → Track → Return
```

## 0 · Browse — `/shop`

- Piece ⇄ bundle toggle re-prices the whole catalogue (URL search param `mode`).
- Colour chips (with real swatches from `colorHex`), fabric select, 4 sorts
  (`popular` = most selling, `new`, `price-asc`, `price-desc`) — all in the URL, so a filtered
  view is shareable and survives refresh.
- Each card shows the piece rate, the bundle rate, the bundle size and the saving, plus live
  `stockPieces` and the weaver's name and village.

## 1 · Product — `/shop/:sareeId`

Gallery, full spec (fabric ply, border, zari, weight, pallu, blouse, weave days), stock, rating,
weaver card, and a buy box with a **Pieces / Bundle** switch and a unit stepper. Adding shows a
toast with the exact money added.

## 2 · Cart — `/cart`

- One row per `(saree, mode)` with a stepper, line total, and the list-vs-bulk saving.
- Summary: subtotal, bulk saving (green), GST 5%, freight (free ≥ ₹25,000, else ₹850), payable.
- **Minimum 6 pieces per order** is enforced here; the checkout button is disabled below it.

## 3 · Checkout — `/checkout` (4 steps, stepper visible)

**Step 1 — Business details.** Business name, contact person, mobile, invoice email, GSTIN
(optional), address, city, state, pincode. Validated inline: mobile 10–15 digits, email format,
6-digit pincode, required text fields. Errors appear under the field and block "Review order".

**Step 2 — Confirm the order.** Line-by-line review with thumbnails, the "ship to" block built
from step 1, and an "Edit details" escape hatch.

**Step 3 — Book a slot to view your sarees.** Choose **Video call (WhatsApp, 30 min)** or
**Showroom visit (Loom House, Dharmavaram)**, then a date from the next 7 days and one of five
IST windows (10–11, 11:30–12:30, 2–3, 4–5, 6–7). The chosen slot is written onto the order.

**Step 4 — Payment.** Two routes:
- *Pay online now* → `PaymentCheckoutBlock` (UPI, cards, netbanking, wallets) → order recorded
  as `paid` with the provider reference.
- *NEFT / RTGS* → bank details shown, order recorded as `pending`, packing starts on receipt.

On success: toast `Order DSP-xxxxx confirmed`, cart cleared, redirect to `/orders/:orderId`.

## 4 · Order detail — `/orders/:orderId`

The control room for one order:

- Header: order ID, status badge, payment badge, total, placed date, piece count.
- **Pieces in this order** — every line with image, mode, units, pieces, line total, and a
  "raise return" action per line.
- **Packing preference** — *With video* (we record each piece, the count and the sealed box,
  shared on WhatsApp; ships a day later) or *Standard* (no video, ships a day sooner). Choosing
  moves the order to `packing` and appends a timeline event.
- **Order timeline** — vertical event list with timestamps and notes (AWB etc.).
- **Dispatch desk** — courier + AWB + ETA entry, which flips the order to `shipped` and mints
  the shared tracking link.
- **Viewing slot** — the booked slot, with the option to rebook.
- **Payment** — method, reference, paid-at; "Pay now" dialog if still pending.
- **Shipment** — courier, AWB, ETA, and the `/track/:orderId` link.
- **Return claims** — list of claims for this order.

## 5 · Packing

Triggered by the packing choice. Status sequence: `confirmed → packing → packed`. The timeline
records whether video verification was requested, so the buyer can see the promise.

## 6 · Dispatch and tracking — `/track/:orderId`

A **shared link**: the buyer and the house open the same page. It shows courier, AWB, ETA, the
current status, and a scan history (picked up → in transit → out for delivery → delivered).
Because it is a URL, it can be pasted into WhatsApp — no login needed to see where the box is.

## 7 · Returns — `/orders` → Returns tab, or from the order page

Damage-only. Reasons offered: weaving defect, colour mismatch against the approved sample,
transit damage, wrong piece dispatched, other. The claim captures a note, computes an estimated
credit (92% of the line total), and moves through `requested → approved → pickup → refunded`.
Every claim is visible in the Returns tab with its order ID and status.

## 8 · Appointments — `/appointments`

Standalone booking for buyers who want to see stock before ordering: mode, date, time, name,
phone, notes, optional order reference. Slots can be cancelled from here or from the Orders →
Viewing slots tab.

## Status vocabulary

| Order status | Meaning | Badge tint |
|--------------|---------|-----------|
| `confirmed` | Order placed, slot booked | neutral |
| `packing` | Packing started (video or standard) | clay |
| `packed` | Sealed, quality-checked | gold |
| `shipped` | Handed to courier, AWB live | oxblood |
| `delivered` | Landed at the counter | leaf |

| Return status | Meaning |
|---------------|---------|
| `requested` | Claim raised with photos |
| `approved` | Accepted, pickup being arranged |
| `pickup` | In transit back to the house |
| `refunded` | Credit issued at invoice rate |
