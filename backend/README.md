# Clarity Expense Tracker — Backend

A REST API for the Clarity expense tracker frontend, matching the hackathon
brief: registration collects each user's own income/spend categories, all
data is persisted to an XML file ordered by category, monthly reports are
chart-ready, and overspent categories are flagged automatically.

- Node.js + Express
- JWT auth (bcrypt-hashed passwords)
- **No database engine and no dependency for storage** — a small
  purpose-built module reads/writes a single XML file. No demo data, no
  seed values, nothing pre-populated: the file starts empty and only ever
  contains what a user submitted.
- Data scoped per authenticated user

## 1. Setup

```bash
cd backend
npm install
cp .env.example .env   # then set JWT_SECRET to a long random string
npm run dev              # http://localhost:4000
```

There is no seed data and no demo account. The data file
(`src/data/clarity-data.xml`) doesn't exist until the first registration
creates it. Delete it any time to start over.

## 2. How data is stored

Every user's categories, and every category's budgets and transactions,
are nested inside that category in the XML file — the file is always
organized by category, not a flat dump:

```xml
<ClarityData>
  <Users>
    <User id="u_..." name="..." email="..." passwordHash="..." avatarColor="...">
      <Categories>
        <Category id="c_..." name="Food" type="expense" color="..." icon="...">
          <Budgets>
            <Budget id="b_..." month="2026-08" amount="5000"/>
          </Budgets>
          <Transactions>
            <Transaction id="t_..." type="expense" amount="450" date="2026-08-02" status="completed" note="Groceries"/>
          </Transactions>
        </Category>
      </Categories>
    </User>
  </Users>
</ClarityData>
```

`src/db.js` is the only file that touches this format — every route works
with plain in-memory arrays (`store.data.users`, `.categories`,
`.transactions`, `.budgets`), so nothing else needs to know it's XML on
disk.

## 3. Registration now collects income & spend categories

There are no default categories. When a user registers, they submit their
own income sources and spending categories with the amount they plan for
each — this becomes that category's budget for the current month:

```json
POST /api/auth/register
{
  "name": "Aarav Mehta",
  "email": "aarav@example.com",
  "password": "a-real-password",
  "categories": [
    { "name": "Salary",  "type": "income",  "amount": 50000 },
    { "name": "Food",    "type": "expense", "amount": 5000 },
    { "name": "Bills",   "type": "expense", "amount": 2500 },
    { "name": "Transport","type": "expense","amount": 3000 }
  ]
}
```

Requirements enforced by the API:
- At least one category total, and at least one `income` + one `expense`
  category.
- Each category needs `name`, `type` (`"income"` or `"expense"`), and a
  non-negative `amount`.
- `color`/`icon` are optional — if omitted, a fixed palette assigns one
  (a cosmetic detail only; no financial values are ever defaulted).

More categories can be added later with `POST /api/categories`, and a
budget for a new month is set with `POST /api/budgets`.

## 4. Budget-exceeded flags

Creating or updating an **expense** transaction returns whether that
category is now at or over its budget for that transaction's month:

```json
POST /api/transactions → 201
{
  "transaction": { "id": "t_...", "type": "expense", "amount": 4600, ... },
  "budgetAlert": {
    "categoryId": "c_...",
    "month": "2026-08",
    "budget": 5000,
    "spent": 4600,
    "remaining": 400,
    "pctUsed": 92,
    "level": "warning"
  }
}
```

`budgetAlert` is `null` when the category is still comfortably under
budget. `level` is `"warning"` at 80%+ of budget and `"exceeded"` past
100% — both computed purely from the user's real transactions against the
budget they set, nothing assumed.

To see every category currently over or near its limit at once:

```
GET /api/alerts               → current month
GET /api/alerts?month=2026-07 → a specific month
```

## 5. Chart-ready monthly reports

```
GET /api/reports              → all months on record
GET /api/reports?limit=6      → most recent 6 months
```

```json
{
  "months": [
    {
      "month": "2026-07",
      "income": 44500,
      "expense": 13700,
      "net": 30800,
      "byCategory": [
        { "categoryId": "c_...", "name": "Food", "type": "expense", "color": "#...", "amount": 3800 }
      ]
    }
  ]
}
```

Feed `months[].income` / `months[].expense` straight into a line or bar
chart for the income-vs-expense trend, and any single month's
`byCategory` into a pie or stacked bar. `GET /api/insights` gives the same
per-category shape for the current month, plus each category's budget and
`pctUsed`, for a spend-vs-budget chart.

## 6. Full API surface

All routes are prefixed with `/api`. Every route except `/api/health`,
`/api/auth/register`, and `/api/auth/login` requires:

```
Authorization: Bearer <token>
```

| Method | Route | Notes |
|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password, categories[] }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ userId, name, email, avatarColor, token }` |
| POST | `/api/auth/logout` | stateless no-op, for symmetry |
| GET | `/api/auth/me` | restore session from token |
| PUT | `/api/users/:id` | update profile `{ name, email, avatarColor }` |
| PUT | `/api/users/:id/password` | `{ currentPassword, newPassword }` |
| GET/POST | `/api/categories` | |
| PUT/DELETE | `/api/categories/:id` | delete also removes its transactions & budgets |
| GET/POST | `/api/transactions` | POST/PUT return `{ transaction, budgetAlert }` |
| PUT/DELETE | `/api/transactions/:id` | |
| GET/POST | `/api/budgets` | one budget per category per month |
| PUT/DELETE | `/api/budgets/:id` | |
| GET | `/api/dashboard` | current month totals + trend vs. last month |
| GET | `/api/insights?month=` | per-category spend vs. budget, chart-ready |
| GET | `/api/reports?limit=` | monthly income/expense + per-category, chart-ready |
| GET | `/api/alerts?month=` | categories at warning/exceeded level |

## 7. Wiring up the frontend

The frontend isolates all data access in `src/services/api.js`. Point its
functions at this API with `fetch`, storing the JWT `token` returned by
login in `localStorage` and sending it as `Authorization: Bearer <token>`
on every subsequent request. The registration form needs to collect the
user's categories (name, type, amount) before calling `register(...)`,
matching the payload shape in section 3.

Set `CORS_ORIGIN` in `.env` to match wherever Vite serves the frontend
(default `http://localhost:5173`).
