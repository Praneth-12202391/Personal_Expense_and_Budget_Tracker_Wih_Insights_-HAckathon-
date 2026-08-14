import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import * as api from '../services/api'
import { useAuth } from './AuthContext'
import { monthKey, shiftMonthKey, inMonth, pctChange } from '../utils/format'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState(monthKey())

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [txns, cats, buds] = await Promise.all([
        api.getTransactions(),
        api.getCategories(),
        api.getBudgets()
      ])
      setTransactions(txns)
      setCategories(cats)
      setBudgets(buds)
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) loadAll()
  }, [isAuthenticated, loadAll])

  // ---- Transactions -------------------------------------------------
  const addTransaction = async (txn) => {
    const created = await api.addTransaction(txn)
    setTransactions((prev) => [created, ...prev])
    return created
  }
  const importTransactions = async (items) => {
    const res = await api.importTransactions(items)
    await loadAll()
    return res
  }
  const updateTransaction = async (id, updates) => {
    const updated = await api.updateTransaction(id, updates)
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)))
    return updated
  }
  const deleteTransaction = async (id) => {
    await api.deleteTransaction(id)
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  // ---- Categories -----------------------------------------------------
  const addCategory = async (cat) => {
    const created = await api.addCategory(cat)
    setCategories((prev) => [...prev, created])
    return created
  }
  const updateCategory = async (id, updates) => {
    const updated = await api.updateCategory(id, updates)
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)))
    return updated
  }
  const deleteCategory = async (id) => {
    await api.deleteCategory(id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  // ---- Budgets --------------------------------------------------------
  const addBudget = async (b) => {
    const created = await api.addBudget(b)
    setBudgets((prev) => [...prev, created])
    return created
  }
  const updateBudget = async (id, updates) => {
    const updated = await api.updateBudget(id, updates)
    setBudgets((prev) => prev.map((b) => (b.id === id ? updated : b)))
    return updated
  }
  const deleteBudget = async (id) => {
    await api.deleteBudget(id)
    setBudgets((prev) => prev.filter((b) => b.id !== id))
  }

  const getCategoryById = useCallback((id) => categories.find((c) => c.id === id), [categories])

  // ---- Derived analytics (recomputed whenever underlying data changes) --
  const derived = useMemo(() => {
    const prevMonth = shiftMonthKey(selectedMonth, -1)
    const thisTxns = transactions.filter((t) => inMonth(t.date, selectedMonth))
    const prevTxns = transactions.filter((t) => inMonth(t.date, prevMonth))

    const sum = (list, type) => list.filter((t) => t.type === type).reduce((s, t) => s + Number(t.amount), 0)

    const income = sum(thisTxns, 'income')
    const expenses = sum(thisTxns, 'expense')
    const prevIncome = sum(prevTxns, 'income')
    const prevExpenses = sum(prevTxns, 'expense')

    const monthBudgets = budgets.filter((b) => b.month === selectedMonth)
    const totalBudget = monthBudgets.reduce((s, b) => s + Number(b.amount), 0)

    const spentByCategory = {}
    thisTxns.filter((t) => t.type === 'expense').forEach((t) => {
      spentByCategory[t.categoryId] = (spentByCategory[t.categoryId] || 0) + Number(t.amount)
    })

    const budgetProgress = monthBudgets.map((b) => {
      const category = getCategoryById(b.categoryId)
      const spent = spentByCategory[b.categoryId] || 0
      const pct = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0
      let status = 'safe'
      if (pct > 100) status = 'exceeded'
      else if (pct >= 80) status = 'warning'
      return {
        id: b.id,
        category,
        budget: Number(b.amount),
        spent,
        remaining: Number(b.amount) - spent,
        pct,
        status
      }
    }).sort((a, b) => b.pct - a.pct)

    const totalSpentAgainstBudget = budgetProgress.reduce((s, b) => s + b.spent, 0)
    const remainingBudget = totalBudget - totalSpentAgainstBudget
    const exceededCount = budgetProgress.filter((b) => b.status === 'exceeded').length

    const categorySpend = Object.entries(spentByCategory)
      .map(([categoryId, value]) => ({ category: getCategoryById(categoryId), value }))
      .filter((c) => c.category)
      .sort((a, b) => b.value - a.value)

    const topCategory = categorySpend[0] || null

    // 6-month trend for line chart
    const trend = []
    for (let i = 5; i >= 0; i--) {
      const key = shiftMonthKey(selectedMonth, -i)
      const monthTxns = transactions.filter((t) => inMonth(t.date, key))
      trend.push({
        month: key,
        income: sum(monthTxns, 'income'),
        expenses: sum(monthTxns, 'expense')
      })
    }

    // Insights engine
    const insights = []
    budgetProgress.forEach((b) => {
      if (b.status === 'exceeded') {
        insights.push({
          id: `ins_exceed_${b.id}`,
          severity: 'critical',
          message: `${b.category.name} budget exceeded by ${(b.spent - b.budget).toLocaleString('en-IN')}.`,
          amount: b.spent - b.budget
        })
      } else if (b.status === 'warning') {
        insights.push({
          id: `ins_warn_${b.id}`,
          severity: 'warning',
          message: `You've used ${b.pct}% of your ${b.category.name} budget.`
        })
      }
    })
    if (expenses > 0 && prevExpenses > 0) {
      const change = pctChange(expenses, prevExpenses)
      if (change > 0) {
        insights.push({ id: 'ins_trend_up', severity: 'info', message: `Your spending increased by ${change}% compared with last month.` })
      } else if (change < 0) {
        insights.push({ id: 'ins_trend_down', severity: 'success', message: `Your spending decreased by ${Math.abs(change)}% compared with last month.` })
      }
    }
    if (topCategory) {
      insights.push({ id: 'ins_top', severity: 'info', message: `${topCategory.category.name} is your highest spending category this month.` })
    }
    if (income > 0) {
      const ratio = Math.round((expenses / income) * 100)
      insights.push({ id: 'ins_ratio', severity: ratio > 90 ? 'warning' : 'info', message: `Your expenses currently represent ${ratio}% of your income.` })
    }
    if (remainingBudget >= 0) {
      insights.push({ id: 'ins_remaining', severity: 'success', message: `You have ${remainingBudget.toLocaleString('en-IN')} remaining across your monthly budgets.` })
    }
    if (exceededCount === 0 && monthBudgets.length > 0) {
      insights.push({ id: 'ins_all_safe', severity: 'success', message: 'You are within all category budgets. Nice work.' })
    }

    const severityRank = { critical: 0, warning: 1, info: 2, success: 3 }
    insights.sort((a, b) => severityRank[a.severity] - severityRank[b.severity])

    return {
      selectedMonth,
      thisTxns,
      income,
      expenses,
      balance: income - expenses,
      incomeChange: pctChange(income, prevIncome),
      expenseChange: pctChange(expenses, prevExpenses),
      totalBudget,
      remainingBudget,
      budgetProgress,
      categorySpend,
      topCategory,
      trend,
      insights,
      exceededCount,
      transactionCount: thisTxns.length
    }
  }, [transactions, budgets, selectedMonth, getCategoryById])

  const value = {
    transactions,
    categories,
    budgets,
    loading,
    error,
    selectedMonth,
    setSelectedMonth,
    reload: loadAll,
    addTransaction,
    importTransactions,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    addBudget,
    updateBudget,
    deleteBudget,
    getCategoryById,
    ...derived
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
