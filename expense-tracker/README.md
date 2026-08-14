# Clarity — Personal Expense & Budget Tracker

A hackathon-ready React frontend for a personal finance dashboard: track income and expenses, set category budgets, and get automatically generated spending insights.

Built with **React + Vite + Tailwind CSS + React Router + Recharts**, backed by a mock API service layer that's structured to be swapped for a real backend with minimal changes.

---

## 1. Getting started (VS Code)

```bash
# 1. Open this folder in VS Code
code .

# 2. Install dependencies
npm install

# 3. Run the dev server
npm run dev
```

The app opens at **http://localhost:5173**.

**Demo login** (pre-filled on the login page):
- Email: `aarav@example.com`
- Password: `password123`

Or click "Create one" to register a new account — all data is stored in your browser's `localStorage`, seeded with two months of realistic demo transactions/budgets so the dashboard, charts, and insights aren't empty on first load.

```bash
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

---

## 2. Architecture

```
User → React UI → Page/Component → Context (state) → services/api.js → localStorage (mock)
                                                             ↑
                                            swap this file for real fetch/axios calls
```

- **`context/AuthContext.jsx`** — session state, login/register/logout.
- **`context/DataContext.jsx`** — the single source of truth for transactions, categories, and budgets, plus all derived analytics (monthly summary, budget-vs-actual, category breakdown, 6-month trend, and the insights engine). Components never compute financial logic themselves — they read it from `useData()`.
- **`services/api.js`** — the entire "backend." Every function here maps to a REST endpoint (see API contract below) and currently reads/writes `localStorage` with a simulated network delay. **This is the only file you need to rewrite to connect a real backend** — every function signature and return shape stays the same.
- **`services/mockData.js`** — seed/demo data, isolated from everything else.

## 3. Page list & routes

| Route | Page | Access |
|---|---|---|
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/forgot-password` | Forgot password | Public |
| `/dashboard` | Dashboard (summary, quick actions, recent transactions, insights, budget watch) | Protected |
| `/transactions` | Transactions (search, filter, sort, add/edit/delete) | Protected |
| `/budgets` | Budgets (create/edit/delete, progress, budget vs actual chart) | Protected |
| `/categories` | Categories (manage income/expense categories, icons & colors) | Protected |
| `/insights` | Insights (severity-filterable smart insights) | Protected |
| `/reports` | Reports (monthly summary + all charts) | Protected |
| `/profile` | Profile (edit name, change password, log out) | Protected |

Unauthenticated visits to any protected route redirect to `/login`; after login you're returned to the page you were headed to. Logging out clears the session and redirects to `/login`.

## 4. Component list

`components/`: Navbar, Sidebar, DashboardCard, TransactionTable, TransactionForm, BudgetProgress, InsightCard, ChartCard (+ `charts/CategoryDoughnut`, `charts/BudgetBarChart`, `charts/TrendLineChart`), Modal, ConfirmDialog, Loading, EmptyState, ProtectedRoute.

`layouts/`: DashboardLayout (sidebar + navbar + responsive content shell).

## 5. Data model (frontend shape)

```ts
User        { id, name, email, avatarColor }
Category    { id, name, type: 'income'|'expense', color, icon }
Transaction { id, type: 'income'|'expense', amount, categoryId, date: 'YYYY-MM-DD', note, status }
Budget      { id, categoryId, month: 'YYYY-MM', amount }
```

## 6. API contract (for backend integration)

```
POST   /api/auth/login          { email, password } → { userId, name, email, token }
POST   /api/auth/register       { name, email, password }
POST   /api/auth/logout

GET    /api/transactions
POST   /api/transactions
PUT    /api/transactions/:id
DELETE /api/transactions/:id

GET    /api/categories
POST   /api/categories
PUT    /api/categories/:id
DELETE /api/categories/:id

GET    /api/budgets
POST   /api/budgets
PUT    /api/budgets/:id
DELETE /api/budgets/:id

GET    /api/insights
GET    /api/reports
```

To connect a real backend: replace the bodies of the functions in `src/services/api.js` with `fetch`/`axios` calls to these endpoints (keeping the same function names and return shapes), and everything else in the app keeps working unchanged.

## 7. Design system

- **Color** — `bg` (page background), `surface` (cards), `ink`/`ink-muted`/`ink-faint` (text), `brand` (deep ledger-navy, primary actions), `signal` (amber, highlights), `success`/`warning`/`critical`/`info` (status — always green/amber/red/blue, consistently, across cards, budgets, and insights).
- **Type** — Space Grotesk for headings, Inter for UI text, and **IBM Plex Mono for every currency figure** (the `.figure` class) — a small ledger-style signature that keeps all amounts tabular and easy to scan/compare.
- **Status pattern** — every budget/insight card uses a 3px colored left rule (`status-rule` + `border-l-{status}`) instead of loud badges everywhere, so severity is visible at a glance without shouting.
- All tokens live in `tailwind.config.js`; shared component classes (`.btn-primary`, `.input`, `.card`, etc.) live in `src/index.css`.

## 8. Notes

- Deleting a category that's already used by transactions warns you first instead of silently orphaning data.
- The insights engine (in `DataContext.jsx`) recomputes automatically whenever transactions/budgets change — overspending, budget-nearly-reached, month-over-month trend, top category, income-vs-expense ratio, and an all-clear message when nothing needs attention.
- Everything is responsive down to mobile: the sidebar collapses behind a menu button, and the transactions table becomes a stacked card list under the `md` breakpoint.
