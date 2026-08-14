# Personal Expense and Budget Tracker with Insights
**Team Name**: AI WARRIORS  
**Domain**: Finance  
**Hackathon**: Codegnan Hackathon  

---

## 📌 Project Overview
**Clarity** is a personal finance web application built to help individuals regain control of their money by centralizing incomes and expenses across categories, setting monthly budgets, tracking live progress, flagging overspending categories, and delivering actionable financial analytics.

---

## 🛠️ Technology Stack
- **Frontend**: React.js (Vite), TailwindCSS, Recharts, Lucide React Icons, React Router DOM
- **Backend**: Node.js, Express.js, JSON Web Tokens (JWT), Bcrypt.js, Morgan logger, CORS
- **Database / Data Store**: Native XML Storage (`src/data/clarity-data.xml`) with structured entity hierarchies (`<Users>`, `<Categories>`, `<Budgets>`, `<Transactions>`)
- **Export Formats**: CSV and PDF reports

---

## 🚀 Key Features
1. **User Authentication & Authorization**:
   - Secure email & password registration and login
   - Session restoration via JWT Bearer Token validation (`GET /api/auth/me`)
   - Pre-seeded Evaluator Demo Account (`demo@clarity.app` / `password123`)

2. **Core Transaction Management**:
   - Log income and expense transactions with category, date, amount, note, and status
   - Filter transactions by date range, category, and text search
   - Full CRUD support (Add, Edit, Delete)

3. **Budget Setting & Category Breakdown**:
   - Set monthly budgets per expense category
   - Live comparison of actual spend vs. allocated budget
   - Category-wise expense breakdown via Chart.js / Recharts doughnut visualization

4. **Rule-Based Overspend Alerts & Insights Engine**:
   - **Warning Flag (>= 80%)**: Triggers a notification when spend reaches 80% of budget limit.
   - **Exceeded Flag (>= 100%)**: Highlights overspent categories on the Insights Dashboard & Alerts banner.
   - Dynamic monthly financial insights (highest spend category, expense-to-income ratio, month-over-month trend).

5. **Monthly Summaries & Exportable Reports**:
   - Interactive 6-month income vs. expense trend line charts
   - One-click CSV export (`clarity_report_YYYY-MM.csv`)
   - Printable / PDF Export support

---

## 📁 Repository Structure
```
d:/hackathon/
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── clarity-data.xml       # Structured XML database file
│   │   ├── middleware/
│   │   │   ├── auth.js                # JWT authentication middleware
│   │   │   └── errorHandler.js        # Global exception handler
│   │   ├── routes/
│   │   │   ├── analytics.routes.js   # Dashboard, Insights, Reports, Alerts APIs
│   │   │   ├── auth.routes.js        # Auth login, register, logout APIs
│   │   │   ├── budgets.routes.js     # Budget CRUD APIs
│   │   │   ├── categories.routes.js  # Category CRUD APIs
│   │   │   ├── transactions.routes.js# Transaction CRUD APIs
│   │   │   └── users.routes.js       # Profile management APIs
│   │   ├── utils/
│   │   │   └── helpers.js            # ID generator & budget math helpers
│   │   ├── db.js                      # XML parse/build data store engine
│   │   └── server.js                  # Express application entrypoint
│   ├── .env                           # Server environment variables
│   └── package.json
├── expense-tracker/
│   ├── src/
│   │   ├── components/                # Reusable UI components & charts
│   │   ├── context/                   # AuthContext & DataContext
│   │   ├── pages/                     # Dashboard, Transactions, Budgets, Insights, Reports, Login
│   │   ├── services/                  # Live REST API integration layer (api.js)
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## ⚡ Setup & Installation Instructions

### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
```
The backend server will start at **http://localhost:4000**. On initial launch, it automatically seeds the demo account in `src/data/clarity-data.xml`.

### 2. Frontend Setup
```bash
cd expense-tracker
npm install
npm run dev
```
The React application will launch at **http://localhost:5173**.

---

## 🎬 Live Demo Walkthrough (Evaluation Flow)
1. **Login**: Click **"⚡ Quick Demo Login (Evaluator Access)"** on the login screen or enter `demo@clarity.app` / `password123`.
2. **Dashboard**: View overall income, expense total, net balance, 6-month spending trend chart, and top spending category.
3. **Transactions**: Click **"Transactions"** to view, search, or add a new expense transaction.
4. **Budgets**: Navigate to **"Budgets"** to view category budget allocations or adjust budget amounts.
5. **Overspend Alerts & Insights**: Open **"Insights"** to see flagged categories:
   - **Food & Dining**: Flagged as **EXCEEDED (>100%)** (Spent: ₹11,200 / Budget: ₹10,000).
   - **Shopping & Entertainment**: Flagged with an **80% Warning** (Spent: ₹5,100 / Budget: ₹6,000).
6. **Reports & Exports**: Go to **"Reports"**, click **"Export CSV"** to download the spreadsheet report, or **"Export PDF / Print"** for document printing.
