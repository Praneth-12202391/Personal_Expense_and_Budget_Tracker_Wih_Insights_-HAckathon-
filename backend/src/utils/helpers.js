export function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}

// Wraps an async route handler so rejected promises reach Express's error
// middleware instead of crashing the process or hanging the request.
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

export function publicUser(user) {
  if (!user) return null
  const { passwordHash, ...rest } = user
  return rest
}

const pad = (n) => String(n).padStart(2, '0')

export function currentMonthKey() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

export function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7) // "YYYY-MM-DD" -> "YYYY-MM"
}

// Compares actual spend for an expense category against its assigned
// budget for a given month and reports where it stands. Only expense
// categories can be "exceeded" — this is intentionally based purely on
// real transactions and a real budget the user set, never an assumed one.
export function budgetStatusFor({ categoryId, month, transactions, budgets }) {
  const budget = budgets.find((b) => b.categoryId === categoryId && b.month === month)
  if (!budget) return null

  const spent = transactions
    .filter((t) => t.categoryId === categoryId && t.type === 'expense' && monthKeyOf(t.date) === month)
    .reduce((sum, t) => sum + t.amount, 0)

  const pctUsed = budget.amount > 0 ? spent / budget.amount : 0
  let level = 'ok'
  if (pctUsed >= 1) level = 'exceeded'
  else if (pctUsed >= 0.8) level = 'warning'

  return {
    categoryId,
    month,
    budget: budget.amount,
    spent,
    remaining: budget.amount - spent,
    pctUsed: Math.round(pctUsed * 100),
    level
  }
}
