# Progress log

## 2026-12-29: Session 1, analysis and setup
**Done**
- Read the website (Guacado_CBD @ 9fda343) and order app (guacado-webapp @ 83beaad). See ANALYSIS.md.
- Created this folder and git repository (local only, no GitHub remote yet).

**Found**
- No backend exists, so no order reaches a branch from either app today.

**Not done**
- No dashboard code. The source projects were not changed, run or tested.

**Next**
- Agree the scope and the questions in ANALYSIS.md, then build the prototype (plan step 1).

## 2026-12-29: Session 2, brand guidelines
**Done**
- Added `brand/`: guidelines, `tokens.css`, preview page and logo files.
- Ran the palette validator on the chart colours and computed text contrast for the main colour pairs.

**Found**
- `BRAND.md` in the source repos describes the old dark design; the guidelines follow the shipped code.

**Not done**
- Preview page not checked in a browser.
- Owner has not approved the new status colours, chart colours or kitchen theme.

**Next**
- Dashboard prototype (ANALYSIS.md, plan step 1).

## 2026-12-29: Session 3, demo dashboard
**Done**
- Built the Vue 3 + Vite demo (ANALYSIS.md, plan step 1): layout from the NextCart-inspired brief,
  colour and type from the brand guidelines. Vercel config added.
- `npm test` (4 tests) and `npm run build` pass. Checked in Chrome: overview, live queue, order
  actions and reload, branch pause and settings, role switch.

**Assumed (the brief's four blanks, please confirm)**
- Users: owner, branch manager, kitchen. First numbers: sales, orders, average order, time to
  ready, on time, cancelled. Frequent actions: order queue, sold out, pause, hours.
  Problems: late, not started, paused, sold out.

**Not done**
- Not deployed. No backend or real sign-in. Catering, menu editor and reports are not built.
- Kitchen dark theme and tablet widths not checked by eye. Accessibility not audited.
- Changing branch hours does not change when sample orders are generated.

**Next**
- Deploy to Vercel, get owner feedback, answer the questions in ANALYSIS.md.
