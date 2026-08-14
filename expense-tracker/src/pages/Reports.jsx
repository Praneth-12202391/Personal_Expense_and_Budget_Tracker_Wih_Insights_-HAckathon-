import { useData } from '../context/DataContext'
import ChartCard from '../components/ChartCard'
import CategoryDoughnut from '../components/charts/CategoryDoughnut'
import BudgetBarChart from '../components/charts/BudgetBarChart'
import TrendLineChart from '../components/charts/TrendLineChart'
import Loading from '../components/Loading'
import { formatCurrency, monthLabel } from '../utils/format'
import { Download, Printer } from 'lucide-react'

function SummaryRow({ label, value, emphasis }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-line last:border-0">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className={`figure text-sm ${emphasis ? 'font-semibold text-ink' : 'text-ink'}`}>{value}</span>
    </div>
  )
}

export default function Reports() {
  const {
    loading, selectedMonth, income, expenses, balance, totalBudget, remainingBudget,
    topCategory, transactionCount, exceededCount, categorySpend, budgetProgress, trend, thisTxns
  } = useData()

  if (loading) return <Loading full />

  const budgetUsed = totalBudget > 0 ? Math.min(totalBudget - remainingBudget, totalBudget) : 0

  function handleExportCSV() {
    const rows = [
      ['CLARITY EXPENSE TRACKER - MONTHLY REPORT'],
      ['Month', monthLabel(selectedMonth)],
      ['Generated On', new Date().toLocaleDateString()],
      [''],
      ['SUMMARY'],
      ['Total Income', income],
      ['Total Expenses', expenses],
      ['Net Balance', balance],
      ['Total Budget', totalBudget],
      ['Budget Used', budgetUsed],
      ['Remaining Budget', remainingBudget],
      ['Overspent Categories Count', exceededCount],
      [''],
      ['CATEGORY BREAKDOWN'],
      ['Category Name', 'Budget', 'Spent', 'Remaining', 'Status']
    ]

    budgetProgress.forEach((b) => {
      rows.push([
        b.category?.name || 'Unknown',
        b.budget,
        b.spent,
        b.remaining,
        b.status.toUpperCase()
      ])
    })

    rows.push([''])
    rows.push(['TRANSACTIONS'])
    rows.push(['Date', 'Type', 'Amount', 'Note'])

    (thisTxns || []).forEach((t) => {
      rows.push([t.date, t.type.toUpperCase(), t.amount, `"${(t.note || '').replace(/"/g, '""')}"`])
    })

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `clarity_report_${selectedMonth}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  function handlePrintPDF() {
    window.print()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Reports</h1>
          <p className="text-sm text-ink-muted mt-1">Full monthly breakdown, category insights, and trends.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="btn-secondary text-xs flex items-center gap-1.5 px-3 py-2"
            title="Download CSV Report"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            onClick={handlePrintPDF}
            className="btn-primary text-xs flex items-center gap-1.5 px-3 py-2"
            title="Print or Save PDF"
          >
            <Printer size={14} />
            Export PDF / Print
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-1">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ink-muted mb-1">{monthLabel(selectedMonth)} Summary</h2>
          <div className="mt-3">
            <SummaryRow label="Income" value={formatCurrency(income)} emphasis />
            <SummaryRow label="Expenses" value={formatCurrency(expenses)} emphasis />
            <SummaryRow label="Net balance" value={formatCurrency(balance)} emphasis />
            <SummaryRow label="Total budget" value={formatCurrency(totalBudget)} />
            <SummaryRow label="Budget used" value={formatCurrency(budgetUsed)} />
            <SummaryRow label="Savings" value={formatCurrency(Math.max(balance, 0))} />
            <SummaryRow label="Top category" value={topCategory ? topCategory.category.name : '—'} />
            <SummaryRow label="Transactions" value={transactionCount} />
            <SummaryRow label="Overspent categories" value={exceededCount} />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <ChartCard title="Spending by category" subtitle="Doughnut breakdown of this month's expenses">
            <CategoryDoughnut data={categorySpend} />
          </ChartCard>
        </div>
      </div>

      <ChartCard title="Budget vs actual" subtitle="Planned budget compared with real spending, per category">
        <BudgetBarChart data={budgetProgress} />
      </ChartCard>

      <ChartCard title="Monthly spending trend" subtitle="Income vs expenses over the last 6 months">
        <TrendLineChart data={trend} />
      </ChartCard>
    </div>
  )
}
