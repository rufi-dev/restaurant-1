# DESIGN.md — Himalaya, Riga

Direction: **Himalayan Editorial** — light, airy, gallery-like. Warm paper
canvas, deep warm-slate ink, a single ember accent, classical serif display set
against a clean grotesque, and decisive photography. Calm and premium. One
dramatic dark band (the reservation) for contrast.

## Color strategy
Restrained, leaning Committed at the reservation band. Tinted warm neutrals
carry the surface; the ember accent stays ≤10% (CTAs, marks, hovers). One
espresso-dark section gives the long scroll a focal drop in brightness.

All values OKLCH. Never `#000` / `#fff`; every neutral tinted warm (hue ~60–75).

```
--paper:       oklch(0.972 0.008 75);   /* warm off-white canvas      */
--paper-2:     oklch(0.948 0.011 72);   /* alternate section ground   */
--paper-3:     oklch(0.915 0.014 70);   /* cards / insets, hairline fills */
--ink:         oklch(0.255 0.014 55);   /* primary text, near-black warm */
--ink-soft:    oklch(0.440 0.012 58);   /* secondary / body-muted     */
--ink-faint:   oklch(0.620 0.010 60);   /* meta, captions             */
--line:        oklch(0.872 0.012 70);   /* hairlines / borders        */
--ember:       oklch(0.585 0.155 42);   /* accent: terracotta ember   */
--ember-deep:  oklch(0.490 0.140 40);   /* accent hover / pressed     */
--ember-tint:  oklch(0.945 0.030 50);   /* accent wash behind chips   */
--espresso:    oklch(0.205 0.018 50);   /* dark band ground           */
--espresso-2:  oklch(0.255 0.020 52);   /* dark band card             */
--sand:        oklch(0.890 0.020 70);   /* text on espresso (warm)    */
```

## Typography
Two families. Magazine shape: classical serif display + neutral humanist
grotesque body. Neither is on the reflex-reject list.

- **Display / headings:** **Marcellus** (classical Roman, calm, museum-caption
  warmth). Hierarchy via scale (large `clamp()`), since it ships at one weight.
- **Body / UI / labels:** **Hanken Grotesk** (clean humanist grotesque, full
  weight range 300–800). Carries weight contrast, labels, buttons, form text.
- Labels/eyebrows: Hanken Grotesk, uppercase, tracked `0.18em`, ~0.78rem. No
  mono (avoids the editorial-typographic fingerprint).

Scale: fluid `clamp()`, ratio ≥1.25 between steps. Body measure 60–72ch.
Hero display can run very large (one oversize idea per fold).

## Layout
- Left-aligned, asymmetric editorial compositions. Not a centered stack.
- Fluid spacing with `clamp()`; vary rhythm (generous section breaks, tight
  groups). Section vertical padding scales with viewport.
- No card-grid reflex. Dishes and gallery use varied sizes / alternating
  alignment, not identical icon cards.
- Max content width ~1200–1280px; generous gutters.

## Motion
- One orchestrated page-load: staggered reveal of hero lines + nav.
- Scroll-reveal (IntersectionObserver) with small translate + opacity, ease-out
  (quart/expo). No bounce. Never animate layout properties.
- Respect `prefers-reduced-motion`: reveal instantly, no transforms.

## Imagery
Photography-led (required for this register). Curated Unsplash plates: Himalayan
/ Nepali / North-Indian food (momos, curry, thali, naan, dal) and warm dining
interiors. Alt text written in brand voice. Lazy-load below the fold.

## Components
- Buttons: solid ember primary (paper text), ghost/underline secondary. Generous
  touch targets (≥44px). Clear `:focus-visible` ring (ember).
- Booking flow: stepped, large tap chips for party size + time, native date
  input, contact fields, review + success state. Lives on the espresso band.
- Nav: minimal, transparent over hero → solid paper on scroll, persistent
  "Reserve" CTA.

## Bans (in force)
No side-stripe borders, no gradient text, no glassmorphism-by-default, no
hero-metric template, no identical card grids, no modal-first, no em dashes.
