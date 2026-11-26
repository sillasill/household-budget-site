# Hartley Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sillasill/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sillasill/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the fictional Hartley family — Maya (teacher),
Daniel (electrician), Sofia (9) and Noah (6) — tracking their money through
November 2026 in US dollars. It is a working site, not a mockup: every page
does what it says, and every change is saved in the browser.

## What it does

- **Dashboard** — current balance, income vs spending this month, a donut
  chart of spending by category, recent transactions, upcoming bills and
  savings-goal progress at a glance.
- **Transactions** — the full list for the month; add, edit or delete an
  entry, filter by category or income/expense, and search by description.
- **Budgets** — a monthly target per category with a progress bar, amount
  spent and amount left; change any target and the bars update immediately.
- **Bills** — regular bills with due dates; mark each one paid as it is
  settled, or add a new bill.
- **Goals** — savings goals with progress bars; add funds to any goal.
- **Reports** — income vs spending over the last six months as a bar chart,
  a per-category breakdown against budget, and a one-click CSV export of
  every transaction.

All data lives in `localStorage`, so edits survive a reload, and a
"Reset to the starting figures" link in the footer restores the seed data.

## How it is built

Static files only — no build step, no framework, no network request. The
site's own source is split by job:

| File | Job |
| --- | --- |
| `app/index.html` | Page shell, navigation and footer |
| `app/style.css` | The whole design: warm paper, deep teal, amber |
| `app/data.js` | Seed figures for the household, budgets, bills and goals |
| `app/charts.js` | Donut and bar charts drawn on canvas, no library |
| `app/views.js` | One renderer per page |
| `app/router.js` | Hash routing, localStorage state and every control |

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts`.

## Running it

Serve `app/` with any static server and open it in a browser:

```sh
cd app
python3 -m http.server 8080
```

Then open http://localhost:8080 — on a desktop or a phone. Or run the
entry program to produce the hand-in output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Bounty

Built for the make.fun bounty
[Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
— $50 reward, entries close 29 November 2026.
