# Guacado Dashboard

One place to manage every Guacado Mexican Grill branch and its orders.

**Status:** working demo with sample orders. No backend, no real data, no sign-in.

## Run
```
npm install
npm run dev      # local development
npm test         # data and calculation tests
npm run build    # production build in dist/
```

## Deploy to Vercel
Import the repository (keep it **private**) or run `npx vercel`. `vercel.json` sets the Vite
framework, the single-page rewrite and a `noindex` header. No environment variables are needed.
The demo is open to anyone with the link unless Vercel Deployment Protection is turned on.

## What the demo does
A minimal app for a branch manager: **Today** (sales, orders, alerts, who is on shift), **Orders**
(live queue), **Team** (skills, availability, time off, weekly hour limit), **Schedule** (assign
shifts by hand or auto-fill) and **Store** (pause ordering, sold out, hours, prep time).
Changes are saved in the browser only; "Reset demo data" on Store clears them. Outside 12:00 to
23:00 Eastern the demo runs on a 7:15pm "demo clock" so there are orders to see.

Employees, shift times and staffing needs are **sample values** (`src/lib/schedule.js`).
The earlier owner and kitchen version is in git history (commit 70d43cf).

## Code
| Path | Holds |
|---|---|
| `src/store.js` | App state and actions; replace with API calls to go live |
| `src/lib/schedule.js` | Skills, shifts, scheduling rules and auto-fill |
| `src/data/` | Mock order generator; menu and branch seeds copied from Guacado_CBD @ 9fda343 |
| `src/views/`, `src/components/` | Screens and shared pieces |

## Docs
- [docs/ANALYSIS.md](docs/ANALYSIS.md): what exists today, the gaps, and the proposed plan
- [docs/PROGRESS_LOG.md](docs/PROGRESS_LOG.md): session log. Update it every session.
- [brand/BRAND_GUIDELINES.md](brand/BRAND_GUIDELINES.md): dashboard brand rules, tokens and preview page
