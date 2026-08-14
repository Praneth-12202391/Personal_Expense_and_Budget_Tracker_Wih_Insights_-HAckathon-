import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wallet, PiggyBank, Target, Plus, ArrowDownCircle, ArrowUpCircle, Lightbulb } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import DashboardCard from '../components/DashboardCard'
import TransactionTable from '../components/TransactionTable'
import InsightCard from '../components/InsightCard'
import BudgetProgress from '../components/BudgetProgress'
import ChartCard from '../components/ChartCard'
import CategoryDoughnut from '../components/charts/CategoryDoughnut'
import Modal from '../components/Modal'
import TransactionForm from '../components/TransactionForm'
import Loading from '../components/Loading'
import { monthLabel } from '../utils/format'

export default function Dashboard() {
  const { user } = useAuth()
  const {
    loading, error, reload, categories, thisTxns, income, expenses, balance,
    incomeChange, expenseChange, totalBudget, remainingBudget, budgetProgress,
    categorySpend, insights, selectedMonth
  } = useData()
  const navigate = useNavigate()
  const [quickAdd, setQuickAdd] = useState(null) // 'expense' | 'income' | null

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (loading) return <Loading full />

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-critical mb-3">Something went wrong. Please try again.</p>
        <button className="btn-primary" onClick={reload}>Retry</button>
      </div>
    )
  }

  const worstBudgets = budgetProgress.slice(0, 3)
  const topInsights = insights.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-sm text-ink-muted mt-1">Here's your financial overview for {monthLabel(selectedMonth)}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => setQuickAdd('expense')}>
            <Plus size={15} /> Add expense
          </button>
          <button className="btn-secondary" onClick={() => setQuickAdd('income')}>
            <Plus size={15} /> Add income
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <DashboardCard label="Total Income" value={income} change={incomeChange} changeGood="up" icon={ArrowUpCircle} />
        <DashboardCard label="Total Expenses" value={expenses} change={expenseChange} changeGood="down" icon={ArrowDownCircle} />
        <DashboardCard label="Current Balance" value={balance} icon={Wallet} />
        <DashboardCard label="Total Budget" value={totalBudget} icon={Target} />
        <DashboardCard label="Remaining Budget" value={remainingBudget} icon={PiggyBank} />
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <button className="btn-secondary" onClick={() => navigate('/budgets')}><Target size={14} /> Set budget</button>
        <button className="btn-secondary" onClick={() => navigate('/transactions')}><Wallet size={14} /> View transactions</button>
        <button className="btn-secondary" onClick={() => navigate('/insights')}><Lightbulb size={14} /> View insights</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold">Recent transactions</h2>
            </div>
            <TransactionTable
              transactions={thisTxns.slice(0, 6)}
              categoryMap={categoryMap}
              showViewAll
              onViewAll={() => navigate('/transactions')}
            />
          </div>

          <ChartCard title="Spending by category" subtitle="Where this month's expenses went">
            <CategoryDoughnut data={categorySpend} />
          </ChartCard>
        </div>

        <div className="space-y-6">
          {topInsights.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <Lightbulb size={14} className="text-signal" />
                <h2 className="text-sm font-semibold">Smart insights</h2>
              </div>
              <div className="space-y-2">
                {topInsights.map((i) => <InsightCard key={i.id} severity={i.severity} message={i.message} compact />)}
              </div>
            </div>
          )}

          {worstBudgets.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold mb-3">Budget watch</h2>
              <div className="space-y-2">
                {worstBudgets.map((b) => <BudgetProgress key={b.id} item={b} />)}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!quickAdd}
        onClose={() => setQuickAdd(null)}
        title={quickAdd === 'income' ? 'Add income' : 'Add expense'}
      >
        {quickAdd && (
          <TransactionForm
            defaultType={quickAdd}
            onSuccess={() => setQuickAdd(null)}
            onCancel={() => setQuickAdd(null)}
          />
        )}
      </Modal>
    </div>
  )
}
