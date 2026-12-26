# 05 · Business rules (the exact numbers)

Every number below is a constant in code — change it in one place and the whole app follows.

## Pricing

| Rule | Value | Where |
|------|-------|-------|
| Piece rate | `saree.pricePerPiece` (₹3,950 – ₹7,100) | `catalog.ts` |
| Bundle rate | `round(pricePerPiece × bundleSize × (1 − discount/100))` | `unitPrice()` |
| Bundle sizes | 4, 6 or 8 pieces depending on design | `saree.bundleSize` |
| Bundle discount | 6% – 12% depending on design | `saree.bundleDiscountPct` |
| MRP per piece | ₹5,200 – ₹9,400 (retail anchor) | `saree.mrpPerPiece` |
| Cart minimum | **6 pieces per order**, mixed designs allowed | `cart.tsx` |

## Tax and freight

| Rule | Value | Where |
|------|-------|-------|
| GST | **5%** on the discounted subtotal | `GST_RATE = 0.05` |
| Free freight | order value **≥ ₹25,000** | `FREE_SHIPPING_ABOVE = 25000` |
| Flat freight | **₹850** below that | `SHIPPING_FLAT = 850` |
| Invoice | B2B GST invoice + piece-wise packing list on every dispatch | `/terms` §3 |

## Viewing slots

| Rule | Value |
|------|-------|
| Slot length | 30 minutes |
| Windows (IST) | 10:00–11:00, 11:30–12:30, 14:00–15:00, 16:00–17:00, 18:00–19:00 |
| Bookable days | next 7 days |
| Modes | Video call (WhatsApp) or showroom visit at Loom House, Dharmavaram |
| Cancelling | allowed while status is `booked` |

## Packing

| Option | What happens | Effect on dispatch |
|--------|--------------|--------------------|
| **With video** | Each piece, the count and the sealed box are filmed and shared on WhatsApp before sealing | +1 day |
| **Standard** | No video, muslin bag + box | Ships a day sooner |

## Dispatch and delivery accuracy

- Packed and handed to the courier **within 48 working hours of payment**.
- If a dispatch misses the promised date, **freight is on the house**.
- Every shipment gets a courier, an AWB and an ETA, plus a shared tracking URL
  (`/track/:orderId`) that both the buyer and the house can open.
- Tracking shows a scan history, not just a status word.

## Returns — damage only

| Rule | Value |
|------|-------|
| Accepted for | weaving defect, colour mismatch vs approved sample, transit damage, wrong piece |
| Window | **7 days from delivery**, with photos |
| Not accepted | change of mind, slow sale, retail discounting |
| Credit | **92% of the line total** (8% covers handling and re-inspection) |
| Logistics | pickup arranged by the house after approval |
| Flow | `requested → approved → pickup → refunded` |

## Wholesale-only policy

- No retail, no single-piece walk-in sales. Minimum 6 pieces, GST invoice always.
- Prices are B2B and exclude the retailer's margin; MRP is shown only as a retail anchor.
- Trade identity: Dharmavaram Loom House, GSTIN `37ABCDE1234F1Z5`,
  HDFC Bank A/c `50100234567890`, IFSC `HDFC0001234`.

## Where these are enforced

| Rule | Enforced in |
|------|-------------|
| 6-piece minimum | `routes/cart.tsx` (checkout button disabled) |
| GST + freight | `lib/store.tsx` derived totals |
| Slot windows | `SLOT_TIMES` in `store.tsx`, used by checkout + appointments |
| Packing effect | `setPackaging()` in `store.tsx` |
| Return window + credit | `requestReturn()` in `store.tsx`, reasons in `orders_.$orderId.tsx` |
| Trade terms (human-readable) | `routes/terms.tsx` — 10 numbered clauses |
