# Dashboard design reference, inspired by NextCart

Dec 29, 2026 · @Catch Bitflex 2

## How to use this brief

Build a new dashboard with the same structure and feel as NextCart’s Overview page, using your own product’s data, name and logo. NextCart is a business management tool for small businesses; treat its sales metrics as examples of each slot, not as requirements.

Fill in these four points before starting. Anyone (or any AI tool) building from this brief should ask for them if blank.

- **Product and users:**
- **The 4–6 numbers a user checks first:**
- **The 3–4 actions a user does most:**
- **Problems that need a user’s attention:**

The main UX goal: a new user understands the screen and knows what to do next without a manual or a guided tour.

## Layout and app shell

The shell is a narrow icon sidebar, a slim top bar and one scrolling column of cards. Sizes are approximate, read from a 1410 px wide desktop window.

| Area | Size | What it holds |
| --- | --- | --- |
| Sidebar, collapsed | 65 px wide | Logo, one icon per module, external link and sign out at the bottom. The active item is a filled tile with a small bar at the edge. |
| Sidebar, on hover | about 240 px, overlays the page | Module name with a one-line description, expandable sub-pages, a plan usage meter (“51 / 500 products”), sign out. |
| Top bar | 60 px tall, stays on scroll | Workspace switcher, page search (Ctrl K), link to the live shop, notifications, user name and role. |
| Content | about 32 px side padding | Stacked sections with about 24 px between them. |
| Footer | one line | Copyright on the left, short product tagline on the right. |

Within the content column, rows split like this:

- **Full width:** greeting panel, metric cards, alerts, recent records table, ranked list.
- **Two thirds + one third:** trend chart with a donut; top items bar chart with a category donut.
- **Half + half:** pipeline chart with an aging chart.

Mobile and tablet layouts were not reviewed, so define them separately.

## Visual style: colors, type, spacing

The look is light and soft: white translucent cards on a pale lavender background, one indigo brand color, and a fixed accent per topic.

| Role | Value |
| --- | --- |
| Primary (actions, active item, links) | `#635BFF` |
| Primary, darker text | `#4338CA` |
| Main text | `#1A1A1D` |
| Secondary text | `#5C5C64` |
| Tint (icon tiles, table header) | `#F0EFFF` |
| Card surface | white at 70–75% opacity |
| Accent pink (money owed, risk) | `#ED2668` |
| Accent green (money received, success) | `#1AA657` |
| Accent amber (caution) | `#E09B00` |
| Accent blue / cyan (information) | `#2563EB` / `#06B6D4` |

Use your own primary color if the other product has a brand. Keep the rule that one color means one thing.

| Text style | Font, size, weight |
| --- | --- |
| Greeting | Plus Jakarta Sans, 30 px, 500 |
| Metric value | Plus Jakarta Sans, about 26 px, 700 |
| Card title | Plus Jakarta Sans, 14–16 px, 500 |
| Body and table text | Inter, 13–14 px, 400–500 |
| Labels, chips, axis text | Inter, 11–12 px |

- **Corners:** 16 px on large cards, 8–10 px on tiles and inputs, fully round on chips and top bar controls.
- **Depth:** thin lavender border and a very soft shadow; no heavy drop shadows.
- **Atmosphere:** a faint color glow in one corner of the greeting panel and each metric card, matching its accent.
- **Icons:** simple outline icons, white on a solid accent square for metrics and quick actions.

## Dashboard sections, top to bottom

The order answers three questions in turn: what can I do, how am I doing, what needs me. Detail comes after.

| # | Section | What NextCart shows | Use it in your product for |
| --- | --- | --- | --- |
| 1 | Greeting panel | Workspace name, time-of-day greeting, plan and renewal date | Orientation and account status |
| 2 | Quick actions (4) | New order, Add product, Add customer, Purchase order | The most frequent tasks |
| 3 | Period metrics (6 cards) with From/To dates | Net sales, average order, cash collected, outstanding, net cash, store visitors | The numbers checked first |
| 4 | Needs attention | Overdue invoices, low stock, draft orders, each with a View link | Problems that need action |
| 5 | Trend + mix | Sales trend line, payment method donut | Main measure over time and its split |
| 6 | Pipeline + aging | Orders by stage, unpaid amounts by days overdue | Where work or money is stuck |
| 7 | Top items + categories | Top 10 products bar, category donut | What drives results |
| 8 | Top customers | Ranked list of 10 in two columns, with progress bars | Who matters most |
| 9 | Recent records | Last 10 orders: number, customer, date, total, status, View all | Latest activity |

## Components and behaviour

Reuse a small set of components so every section reads the same way.

- **Quick action button:** accent icon tile, verb label, arrow. Opens the create screen directly.
- **Metric card:** icon and name, large value, one context chip (“68 orders”, “27% of sales”), then a sparkline or a thin accent line.
- **Alert row:** tinted by severity (red, amber, blue), a count in plain words, an optional detail (“Oldest is 89 days overdue”) and a View link to the filtered list.
- **Chart card:** title bar with a divider, an optional headline total, then the chart with faint dashed gridlines.
- **Donut:** total in the centre; legend with color, name, percentage and amount.
- **Data table:** tinted header in small capitals, numbered rows, right-aligned totals in the primary color, status as a colored chip.
- **Local formats:** currency symbol with South Asian grouping (৳16,54,527.66), short axis units (L for lakh), dates as 27 Dec 2026. Change these to match your users.

## What to improve rather than copy

These weak points showed up on the NextCart page; fix them in the new design.

| Seen in NextCart | Do this instead |
| --- | --- |
| Collapsed sidebar shows icons only | Show short labels, or let users pin the sidebar open |
| Date boxes are empty under “This period” | State the default period and offer presets: Today, 7 days, 30 days |
| Some metrics have no explanation, such as “Net cash” | Add a one-line definition under or beside the label |
| Donut legend names are cut off (“Cas...”) | Give the legend room or wrap the names |
| Stage names break mid-word (“COMPLET / E”) | Use horizontal bars for long labels |
| A stage called “unknown” and raw capital status codes | Map every status to a readable name |
| Two similar payment methods, “Card” and “Card Payment” | Clean up and merge categories before charting |
| Two bars both read “iPhone 15 128GB” | Include the variant in the label |
| Line and bar colors change with no meaning | Use one color per series |
| Trend dates jump unevenly (12 Oct to 23 Nov) | Keep the time axis even and show empty periods as zero |
| “7 invoice(s)” and an unformatted amount in alerts | Write proper plurals and format all money the same way |

## Acceptance checklist

- [ ] A first-time user can name the main number and the next action without help
- [ ] The most frequent tasks start in one click from the top of the page
- [ ] Every alert links to the exact list that needs action
- [ ] Every metric shows its period and has a clear meaning
- [ ] No label is cut off or broken mid-word at common screen widths
- [ ] Color is never the only sign of status
- [ ] Loading, empty and error states are designed for every card (not seen on NextCart)
- [ ] Mobile layout is designed and tested
- [ ] NextCart’s name, logo and demo data appear nowhere in the new product
