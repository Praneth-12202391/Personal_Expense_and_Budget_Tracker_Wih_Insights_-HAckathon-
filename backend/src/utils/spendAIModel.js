import { monthKeyOf } from './helpers.js'

export function generateAISuggestions({ userId, transactions, categories, budgets, targetMonth }) {
  const userTxns = transactions.filter((t) => t.userId === userId)
  const userCats = categories.filter((c) => c.userId === userId)
  const userBudgets = budgets.filter((b) => b.userId === userId)

  const month = targetMonth || new Date().toISOString().slice(0, 7)
  const monthTxns = userTxns.filter((t) => monthKeyOf(t.date) === month)

  const totalIncome = monthTxns.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = monthTxns.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const netSavings = totalIncome - totalExpense
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0

  // Category breakdown
  const expCategories = userCats.filter((c) => c.type === 'expense')
  const catAnalysis = expCategories.map((cat) => {
    const catSpent = monthTxns
      .filter((t) => t.categoryId === cat.id && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    const bgt = userBudgets.find((b) => b.categoryId === cat.id && b.month === month)
    const bgtAmount = bgt ? bgt.amount : null
    const pctUsed = bgtAmount && bgtAmount > 0 ? Math.round((catSpent / bgtAmount) * 100) : null
    return {
      id: cat.id,
      name: cat.name,
      spent: catSpent,
      budget: bgtAmount,
      pctUsed
    }
  }).sort((a, b) => b.spent - a.spent)

  const suggestions = []

  // 1. Overall Balance & Savings Model Suggestion
  if (totalIncome === 0 && totalExpense > 0) {
    suggestions.push({
      id: 'ai-no-income',
      title: 'Missing Monthly Income',
      severity: 'warning',
      tag: 'Budget Setup',
      message: `You logged ₹${totalExpense.toLocaleString('en-IN')} in expenses this month but haven't recorded any income yet.`,
      actionableTip: 'Add your primary salary or freelance income to unlock full spend analysis.',
      potentialSavings: null
    })
  } else if (totalIncome > 0) {
    if (netSavings >= 0) {
      const tipAmount = Math.round(netSavings * 0.5)
      suggestions.push({
        id: 'ai-savings-positive',
        title: 'Healthy Savings Rate',
        severity: 'success',
        tag: 'Savings Growth',
        message: `Great job! You have saved ₹${netSavings.toLocaleString('en-IN')} (${savingsRate}% of income) this month after all expenses.`,
        actionableTip: `Consider moving ₹${tipAmount.toLocaleString('en-IN')} (50% of your current net balance) into an automated fixed deposit or savings pool.`,
        potentialSavings: netSavings
      })
    } else {
      suggestions.push({
        id: 'ai-savings-negative',
        title: 'Negative Cash Flow Alert',
        severity: 'critical',
        tag: 'Over-budget Risk',
        message: `Your monthly expenses (₹${totalExpense.toLocaleString('en-IN')}) exceed your income (₹${totalIncome.toLocaleString('en-IN')}) by ₹${Math.abs(netSavings).toLocaleString('en-IN')}.`,
        actionableTip: 'Review high-discretionary categories immediately to bring expenses back below your income threshold.',
        potentialSavings: Math.abs(netSavings)
      })
    }
  }

  // 2. Category Budget Exceeded or Nearing Limit Model Suggestions
  catAnalysis.forEach((cat) => {
    if (cat.budget !== null) {
      if (cat.spent > cat.budget) {
        const overBy = cat.spent - cat.budget
        suggestions.push({
          id: `ai-over-${cat.id}`,
          title: `Over-Budget: ${cat.name}`,
          severity: 'critical',
          tag: 'Limit Exceeded',
          message: `You spent ₹${cat.spent.toLocaleString('en-IN')} on ${cat.name}, exceeding your assigned budget of ₹${cat.budget.toLocaleString('en-IN')} by ₹${overBy.toLocaleString('en-IN')} (${cat.pctUsed}% used).`,
          actionableTip: `Reduce further purchases in ${cat.name} for the remainder of the month to protect your emergency savings.`,
          potentialSavings: overBy
        })
      } else if (cat.pctUsed >= 80 && cat.pctUsed <= 100) {
        const remaining = cat.budget - cat.spent
        suggestions.push({
          id: `ai-warn-${cat.id}`,
          title: `Budget Warning: ${cat.name}`,
          severity: 'warning',
          tag: 'High Velocity',
          message: `You have consumed ${cat.pctUsed}% of your ${cat.name} budget. Only ₹${remaining.toLocaleString('en-IN')} remains.`,
          actionableTip: `Pace your remaining ${cat.name} spending to avoid exceeding the ₹${cat.budget.toLocaleString('en-IN')} cap.`,
          potentialSavings: remaining
        })
      }
    }
  })

  // 3. Discretionary Spending Optimization AI Rule
  const topExpense = catAnalysis[0]
  if (topExpense && topExpense.spent > 0 && totalIncome > 0) {
    const pctOfIncome = Math.round((topExpense.spent / totalIncome) * 100)
    if (pctOfIncome >= 20) {
      const suggested15PctCut = Math.round(topExpense.spent * 0.15)
      suggestions.push({
        id: `ai-opt-${topExpense.id}`,
        title: `Optimization Opportunity: ${topExpense.name}`,
        severity: 'info',
        tag: 'AI Recommendation',
        message: `${topExpense.name} accounts for ${pctOfIncome}% of your total income (₹${topExpense.spent.toLocaleString('en-IN')}).`,
        actionableTip: `By trimming just 15% off ${topExpense.name}, you would save an extra ₹${suggested15PctCut.toLocaleString('en-IN')} every month (₹${(suggested15PctCut * 12).toLocaleString('en-IN')}/year).`,
        potentialSavings: suggested15PctCut
      })
    }
  }

  return {
    month,
    totalIncome,
    totalExpense,
    netSavings,
    savingsRate,
    topCategoryName: topExpense ? topExpense.name : 'N/A',
    suggestions
  }
}
