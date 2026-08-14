import { Router } from 'express'
import { store, readStore } from '../db.js'
import { asyncHandler, currentMonthKey, monthKeyOf, budgetStatusFor } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'
import { generateAISuggestions } from '../utils/spendAIModel.js'

const router = Router()
router.use(requireAuth)

const pad = (n) => String(n).padStart(2, '0')

function previousMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  const prevM = m === 1 ? 12 : m - 1
  const prevY = m === 1 ? y - 1 : y
  return `${prevY}-${pad(prevM)}`
}

function sumBy(txns, predicate) {
  return txns.filter(predicate).reduce((sum, t) => sum + t.amount, 0)
}

// GET /api/dashboard — current month totals + trend vs last month.
router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    await readStore()
    const txns = store.data.transactions.filter((t) => t.userId === req.user.id)
    const thisMonth = currentMonthKey()
    const lastMonth = previousMonthKey(thisMonth)

    const thisMonthTxns = txns.filter((t) => monthKeyOf(t.date) === thisMonth)
    const lastMonthTxns = txns.filter((t) => monthKeyOf(t.date) === lastMonth)

    const income = sumBy(thisMonthTxns, (t) => t.type === 'income')
    const expense = sumBy(thisMonthTxns, (t) => t.type === 'expense')
    const netSavings = income - expense
    const lastIncome = sumBy(lastMonthTxns, (t) => t.type === 'income')
    const lastExpense = sumBy(lastMonthTxns, (t) => t.type === 'expense')

    res.json({
      month: thisMonth,
      income,
      expense,
      balance: netSavings,
      netSavings,
      incomeChangePct: lastIncome ? Math.round(((income - lastIncome) / lastIncome) * 100) : null,
      expenseChangePct: lastExpense ? Math.round(((expense - lastExpense) / lastExpense) * 100) : null,
      recentTransactions: [...thisMonthTxns].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5)
    })
  })
)

// GET /api/insights — this month's spend vs budget, per expense category.
router.get(
  '/insights',
  asyncHandler(async (req, res) => {
    await readStore()
    const userId = req.user.id
    const month = req.query.month || currentMonthKey()
    const categories = store.data.categories.filter((c) => c.userId === userId && c.type === 'expense')
    const transactions = store.data.transactions.filter((t) => t.userId === userId)
    const budgets = store.data.budgets.filter((b) => b.userId === userId)

    const byCategory = categories
      .map((c) => {
        const status = budgetStatusFor({ categoryId: c.id, month, transactions, budgets })
        return {
          categoryId: c.id,
          name: c.name,
          color: c.color,
          spent: status
            ? status.spent
            : sumBy(transactions, (t) => t.categoryId === c.id && t.type === 'expense' && monthKeyOf(t.date) === month),
          budget: status ? status.budget : null,
          remaining: status ? status.remaining : null,
          pctUsed: status ? status.pctUsed : null,
          level: status ? status.level : null
        }
      })
      .filter((c) => c.spent > 0 || c.budget !== null)
      .sort((a, b) => b.spent - a.spent)

    res.json({
      month,
      byCategory,
      overBudgetCategories: byCategory.filter((c) => c.level === 'exceeded'),
      topCategory: byCategory[0] || null
    })
  })
)

// GET /api/insights/ai-suggestions — Spend AI Model analysis & recommendations
router.get(
  '/insights/ai-suggestions',
  asyncHandler(async (req, res) => {
    await readStore()
    const userId = req.user.id
    const month = req.query.month || currentMonthKey()
    const aiResult = generateAISuggestions({
      userId,
      transactions: store.data.transactions,
      categories: store.data.categories,
      budgets: store.data.budgets,
      targetMonth: month
    })

    res.json(aiResult)
  })
)

// GET /api/reports — income/expense totals per month
router.get(
  '/reports',
  asyncHandler(async (req, res) => {
    await readStore()
    const userId = req.user.id
    const txns = store.data.transactions.filter((t) => t.userId === userId)
    const categories = store.data.categories.filter((c) => c.userId === userId)
    const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]))

    const byMonth = {}
    for (const t of txns) {
      const key = monthKeyOf(t.date)
      byMonth[key] ||= { month: key, income: 0, expense: 0, categoryTotals: {} }
      byMonth[key][t.type] += t.amount
      byMonth[key].categoryTotals[t.categoryId] = (byMonth[key].categoryTotals[t.categoryId] || 0) + t.amount
    }

    let months = Object.values(byMonth)
      .sort((a, b) => (a.month < b.month ? -1 : 1))
      .map((m) => ({
        month: m.month,
        income: m.income,
        expense: m.expense,
        net: m.income - m.expense,
        byCategory: Object.entries(m.categoryTotals).map(([categoryId, amount]) => ({
          categoryId,
          name: categoryById[categoryId]?.name || 'Unknown',
          type: categoryById[categoryId]?.type || null,
          color: categoryById[categoryId]?.color || null,
          amount
        }))
      }))

    const limit = Number(req.query.limit)
    if (Number.isFinite(limit) && limit > 0) {
      months = months.slice(-limit)
    }

    res.json({ months })
  })
)

// GET /api/alerts — expense categories currently at or over budget
router.get(
  '/alerts',
  asyncHandler(async (req, res) => {
    await readStore()
    const userId = req.user.id
    const month = req.query.month || currentMonthKey()
    const categories = store.data.categories.filter((c) => c.userId === userId && c.type === 'expense')
    const transactions = store.data.transactions.filter((t) => t.userId === userId)
    const budgets = store.data.budgets.filter((b) => b.userId === userId)

    const alerts = categories
      .map((c) => ({ name: c.name, ...budgetStatusFor({ categoryId: c.id, month, transactions, budgets }) }))
      .filter((a) => a.budget !== undefined && a.level && a.level !== 'ok')

    res.json({ month, alerts })
  })
)

export default router
