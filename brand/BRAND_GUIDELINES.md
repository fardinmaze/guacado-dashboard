# Guacado Dashboard: brand guidelines

Version 0.1, 2026-12-29. Values: [tokens.css](tokens.css). Visual preview: open [index.html](index.html).

Sources: the shipped tokens and components of the website (Guacado_CBD @ 9fda343) and order app
(guacado-webapp @ 83beaad). The `BRAND.md` file in those repos is **out of date** (dark theme,
Alfa Slab, Bebas, Lobster); do not use it for the dashboard. Items marked *(new)* are dashboard
additions that the owner has not approved.

## 1. Name and logo
- Legal name: **Guacado Mexican Grill**. Never "Gaucado" (the typo exists only in the live DoorDash URL).
- The website and app display **Fresh Guacado**, with "Fresh" in the accent colour. In the dashboard
  *(new)* call the product **Guacado Dashboard**; it is a staff tool, not marketing.

| File in `logos/` | Use in dashboard |
|---|---|
| `guacado-wordmark.webp` | Login and sidebar on white |
| `guacado-wordmark-reverse.webp` | Kitchen (dark) screens |
| `guacado-badge.webp` | Collapsed sidebar, favicon, app icon |

Clear space equals the avocado pit height. Never recolour, stretch, rotate or retype a logo.
These are raster files; ask the owner for vector masters.

## 2. Colour
| Token | Hex | Job |
|---|---|---|
| `--guac` / `--guac-dark` | #006d44 / #00532f | Primary button, active nav, links / hover |
| `--deep` | #103524 | Page headings |
| `--lime` | #c8d82c | New orders, highlights. A fill only on white, never text |
| `--ink` / `--ink-muted` | #14231b / #5a665e | Text / secondary text |
| `--ground` / `--surface` | #ffffff / #f5f3ee | Page / panels, table headers |
| `--line` / `--line-strong` | #e6e2d8 / #8a938c | Dividers / control borders *(new)* |
| `--chili` | #c24a00 | Warnings: due soon, sold out, paused |
| `--salsa` | #be1323 | Errors, late, cancel, destructive actions |
| `--leaf`, `--pit` | #a2ca49, #874c1b | Illustration only, never text |

No gradients. White leads; green is for actions and state, not large decoration.

## 3. Type
Google Fonts: Archivo (width 62 to 125, weight 500 to 900) and Figtree (400 to 800).
The order app also uses Plus Jakarta Sans at checkout; the dashboard does not.

| Role | Spec |
|---|---|
| Page title | Archivo 800, 80% width, 28px, uppercase |
| Panel title | Archivo 700, 80% width, 18px, uppercase |
| Big number (stat tile) | Archivo 800, 80% width, 36px |
| Body, forms, tables | Figtree 400/500, 14 to 16px, sentence case |
| Table header, label | Figtree 700, 12px, uppercase, 0.06em |
| Button | Archivo 600, 80% width, 15px, uppercase, 0.06em |
| Kitchen ticket | Figtree 600, 18px minimum; order number Archivo 800, 40px |

Use `font-variant-numeric: tabular-nums` for money, times and table columns.

## 4. Layout and shape
- 4px spacing base. Panel padding 16 to 24px.
- Radius: inputs 6px, cards 12px, drawers 20px, buttons and chips pill.
- Sidebar 240px (72px collapsed), top bar 64px *(new)*. Below 900px the sidebar becomes a drawer.
- Tap targets at least 44px; 56px on kitchen tablets.
- Table rows 48px. Cards have a `--line` border; use shadow only for floating layers.

## 5. Order status *(new)*
Always show the word and an icon, never colour alone.

| Status | Tokens | Icon (Lucide) |
|---|---|---|
| New (`RECEIVED`) | `--st-new-*` | bell |
| Preparing | `--st-preparing-*` | flame |
| Ready | `--st-ready-*` | shopping-bag |
| Picked up | `--st-done-*` | check |
| Cancelled | `--st-cancelled-*` | x |
| Late (flag on top of a status) | `--st-late-*` | clock-alert |

Branch states: Open (ready colours), Closed (done), Paused (preparing), Coming soon (done, dashed border).

## 6. Components
| Component | Rule |
|---|---|
| Primary button | `--guac` fill, white text. One per view |
| Secondary | 2px `--ink` outline |
| Danger | `--salsa` fill; ask for confirmation |
| Input | `--line-strong` border, label above, error text in `--salsa` under it |
| Stat tile | Label, big number, change in words ("12% above last Friday") |
| Ticket card | Order number, pickup time, guest name, lines with modifiers, one action button |
| Sold-out switch | Label says "Available" or "Sold out", not only on/off |
| Focus | 2px `--focus` outline, 2px offset |

## 7. Charts *(new)*
- One measure across branches: a single hue, `--chart-1`. Sort the bars.
- Several series: `--chart-1` to `--chart-4` in that order; a fifth becomes "Other". Add a legend.
- Status colours are never series colours. One y-axis per chart. Offer a table view.
- The light set and the kitchen set pass the CVD, lightness, chroma and 3:1 checks.

## 8. Motion and icons
Transitions 150 to 200ms. No GSAP, marquees or food video. Respect `prefers-reduced-motion`.
Lucide outline icons, 1.75px stroke. No emoji.

## 9. Voice
Short and direct, for staff in a rush. Buttons are verbs: "Start", "Mark ready", "Pause ordering".
Errors say what happened and what to do. Money `$13.95`; times `7:45pm` in the branch's time zone;
dates `Tue, Dec 29`.

## 10. Kitchen theme *(new)*
`data-theme="kitchen"`: dark, high contrast, for tablets on the line. It reuses the media-card
colours of the website. New orders flash lime and play a sound; late tickets show "LATE" in red.

## To confirm with the owner
- "Fresh Guacado" or "Guacado" in the staff tool?
- Approval of the status colours, chart colours and kitchen theme.
- Vector logo files.
