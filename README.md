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
Overview, live order queue (with kitchen screen), order history, branch pause and settings,
sold-out toggles, and Owner / Manager / Kitchen views. The role menu is a preview, not security.
Changes are saved in the browser only; "Reset demo" clears them. Outside 12:00 to 23:00 Eastern
the demo runs on a 7:15pm "demo clock" so there are orders to see.
Add `?state=loading`, `empty` or `error` to a page address to preview card states.

## Code
| Path | Holds |
|---|---|
| `src/store.js` | App state and actions; replace with API calls to go live |
| `src/data/` | Mock order generator; menu and branch seeds copied from Guacado_CBD @ 9fda343 |
| `src/lib/` | `pricing.js` (copied from the website), metrics, time, formatting |
| `src/views/`, `src/components/` | Screens and shared cards and charts |

## Docs
- [docs/ANALYSIS.md](docs/ANALYSIS.md): what exists today, the gaps, and the proposed plan
- [docs/PROGRESS_LOG.md](docs/PROGRESS_LOG.md): session log. Update it every session.
- [brand/BRAND_GUIDELINES.md](brand/BRAND_GUIDELINES.md): dashboard brand rules, tokens and preview page
