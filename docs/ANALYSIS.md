# Analysis of the existing Guacado projects (2026-12-29)

## Sources
| Project | Repo (public) | Commit read | What it is |
|---|---|---|---|
| Website | fardinmaze/Guacado_CBD | 9fda343 | Vue 3 + Vite marketing site with an `/order` pickup flow |
| Order app | fardinmaze/guacado-webapp | 83beaad | Mobile-first Vue 3 ordering app (ordering screens only) |

## The main finding
**Neither project sends an order anywhere.** There is no backend, database or API call in either `src/`.
- The bag is saved in the guest's browser (`localStorage`, key `guacado.order.v1`).
- "Place order" is disabled: payment is not built. Guests are sent to DoorDash (`order.online`).
- The catering enquiry form on the website opens the guest's email app.
- Accounts, rewards, scan and reorder screens in the app are placeholders.

So the dashboard has no real orders to show yet. It needs an order backend, and both apps need to
submit to it. DoorDash Storefront orders will not appear without a separate integration.

## What can be reused
| What | File (in either repo) | Notes |
|---|---|---|
| 23 branches: 19 open, 4 coming soon | `src/order/data/locations.seed.json` | NY 15, NJ 3, MD 2, CT 1, PA 1, MI 1. Same file in both repos |
| Menu, modifiers, prices in cents | `src/order/data/menu.seed.json` | Same file in both repos |
| Pricing and validation | `src/order/lib/pricing.js` | Pure functions, integer cents. The server must re-price with these |
| Order line shape | `src/order/useOrder.js` | `{ id, itemSlug, qty, label, mine, selections, event? }` |
| Hours and pickup slots | `src/order/lib/hours.js` | Time zone aware, handles 10am to 4am |
| Admin spec | order app `public/Mobile View/02-FEATURES.md` (ADM-01 to ADM-08) and `03-TECH-SPEC.md` | Written for Next.js + Stripe; the data model and status flow still apply |

## Dashboard scope (from the ADM list)
| Priority | Feature |
|---|---|
| First | Staff login with roles: Owner (all branches), Manager and Kitchen (own branch) |
| First | Live order queue per branch: New, Preparing, Ready, Picked up; cancel |
| First | All-branches overview: open or paused, orders in progress, late orders, sales today |
| First | Branch settings: hours, pause ordering, prep time, slot capacity, tax rate |
| First | Sold-out toggles per branch |
| Later | Menu and price editor, reports, printed kitchen tickets, catering orders and enquiries |

Order status: `RECEIVED -> PREPARING -> READY -> PICKED_UP`; `RECEIVED or PREPARING -> CANCELLED`.

## Proposed plan
1. **Dashboard prototype** with realistic mock orders for all 23 branches, behind a data service layer
   so the mock can be swapped for a real API. Vue 3 + Vite, matching the other projects.
2. **Backend**: Postgres, staff auth and live updates (Supabase is one option), seeded from the two JSON files.
3. **Connect** the website and app checkout to create orders; price them on the server.
4. **Payments** and any POS or DoorDash integration.

## Risks and open items
- Per-branch tax rates are not confirmed; the apps use sample state rates.
- Several prices, all catering packages and builder calories are sample values (`_meta.toConfirm` in the menu file).
- Menu and branch data are copied into each repo (the website also has `src/data/menu.json` and
  `locations.json`). Price edits in the dashboard reach guests only once the apps read from the backend.
- Both source repos are public. The dashboard will hold customer data and staff access, so keep its repo private.
- A Flutter app also exists locally (fardinmaze/guacado-flutter). It was not part of this analysis.

## Questions for the owner
1. Which POS do the branches use (Square, Toast, Clover, none)?
2. Should DoorDash orders show in the dashboard?
3. Who uses it: head office only, or branch staff on a tablet too?
4. Is this first version a demo, or meant to take real orders?
