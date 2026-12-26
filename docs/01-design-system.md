# 01 · Design system

The visual direction is **heritage silk house, not a startup**: ivory mulberry paper, oxblood
dye, temple gold, plum ink. Sharp 6 px corners (a printed trade catalogue, not a SaaS card),
hairline gold rules, and a woven texture on dark panels.

All of it lives in `src/styles.css`. Components never hardcode a colour.

## Fonts

Loaded once in `src/routes/__root.tsx` via a Google Fonts `<link>` (never `@import` in CSS —
Tailwind v4's Lightning CSS resolves imports from disk, so remote stylesheets go in the head).

```
https://fonts.googleapis.com/css2?family=Marcellus&family=Karla:ital,wght@0,300..700;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&display=swap
```

| Token | Family | Used for | Why |
|-------|--------|----------|-----|
| `--font-display` | **Marcellus** | h1–h4, saree names, prices, order IDs | Roman inscriptional serif — reads as an old trade house, not a template |
| `--font-sans` | **Karla** | body, labels, buttons, tables | Grotesque with slightly quirky terminals; stays legible at 11–13 px |
| `--font-serif` | **Cormorant Garamond** | pull quotes (weaver band on home) | High-contrast italic for the editorial moment |

`body` sets `font-family: var(--font-sans)` and `font-feature-settings: "ss01" on`.
Headings get `font-weight: 400` and `letter-spacing: -0.01em` — Marcellus is a single weight,
so weight is never faked.

## Colour tokens (all `oklch`)

Defined twice: `:root` (light) and `.dark`. Exposed to Tailwind through `@theme inline` as
`--color-*`, so `bg-primary`, `text-clay`, `border-gold/40` all resolve to tokens.

| Token | Light value | Meaning |
|-------|-------------|---------|
| `--background` | `oklch(0.973 0.011 84)` | ivory mulberry paper |
| `--foreground` | `oklch(0.245 0.028 30)` | plum ink |
| `--card` / `--popover` | `oklch(0.99 0.006 85)` | paper-white panels |
| `--primary` | `oklch(0.352 0.108 20)` | oxblood dye — every CTA, the top bar |
| `--secondary` | `oklch(0.936 0.021 80)` | raw-silk beige for section bands |
| `--muted` | `oklch(0.947 0.014 82)` | quiet fills |
| `--muted-foreground` | `oklch(0.505 0.028 45)` | secondary copy |
| `--accent` | `oklch(0.79 0.113 82)` | temple gold (badges, highlights) |
| `--gold` | `oklch(0.755 0.115 82)` | zari rules, star fills, progress |
| `--gold-soft` | `oklch(0.905 0.048 86)` | gold wash behind "packed" states |
| `--plum` | `oklch(0.315 0.072 330)` | deep accent (charts, tags) |
| `--leaf` | `oklch(0.505 0.088 155)` | success: paid, delivered, savings |
| `--clay` | `oklch(0.62 0.09 45)` | the "eyebrow" label colour and icon tint |
| `--destructive` | `oklch(0.545 0.185 27)` | payment pending, cancelled slot |
| `--border` / `--input` | `oklch(0.884 0.018 80)` | hairlines |
| `--ring` | `oklch(0.63 0.075 62)` | focus |

Dark mode inverts to a warm charcoal (`--background: oklch(0.185 0.022 30)`) and lifts gold to
`oklch(0.8 0.11 84)` so it still reads on dark. `@custom-variant dark (&:is(.dark *))` is set, so
`dark:` classes work if a toggle is added later.

## Radius and spacing

`--radius: 0.375rem` (6 px). `rounded-sm` is used almost everywhere on purpose — cards, inputs,
buttons, images. `rounded-full` is reserved for status dots and the cart count.

## Custom utilities

| Utility | Effect |
|---------|--------|
| `eyebrow` | 11 px, 600 weight, `0.22em` tracking, uppercase — the small label above every section |
| `gold-rule` | 1 px gradient hairline (transparent → gold → transparent), 55% opacity |
| `silk-weave` | two crossed 45° repeating gradients at 3–4% white — the woven texture on oxblood panels |
| `tabular` | `font-variant-numeric: tabular-nums` — prices, counts, order IDs line up |

## Type scale in practice

- Hero h1: `text-[2.6rem]` → `sm:text-5xl` → `lg:text-[3.9rem]`, `leading-[1.05]`.
- Section h2: `text-3xl sm:text-4xl`.
- Card title: `text-[15px]` display.
- Body: `text-sm` (14 px) / `text-[12.5px]` for dense copy.
- Micro labels: `text-[10px]`–`text-[11px]` uppercase with tracking.

## Motion

Deliberately restrained: `transition-colors` on interactive elements, a 700 ms
`group-hover:scale-[1.04]` on saree images, and `hover:shadow-[0_18px_40px_-28px_oklch(...)]`
on cards. No entrance animations, no parallax — a trade buyer is scanning stock, not watching
a showreel.
