import { formatCurrency } from '../utils/format'
import { getCategoryIcon } from '../utils/categoryIcons'

const STATUS_STYLES = {
  safe: { bar: 'bg-success', ring: 'border-l-success', text: 'text-success', label: 'On track' },
  warning: { bar: 'bg-warning', ring: 'border-l-warning', text: 'text-warning', label: 'Close to limit' },
  exceeded: { bar: 'bg-critical', ring: 'border-l-critical', text: 'text-critical', label: 'Exceeded' }
}

export default function BudgetProgress({ item }) {
  const { category, budget, spent, remaining, pct, status } = item
  const styles = STATUS_STYLES[status]
  const Icon = getCategoryIcon(category?.icon)

  return (
    <div className={`card status-rule ${styles.ring} p-4`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: `${category?.color}1A` }}>
            <Icon size={14} style={{ color: category?.color }} />
          </div>
          <span className="text-sm font-medium">{category?.name}</span>
        </div>
        <span className={`text-xs font-semibold ${styles.text}`}>{pct}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-bg overflow-hidden mb-2">
        <div
          className={`h-full rounded-full ${styles.bar} transition-all`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs figure text-ink-muted">
        <span>{formatCurrency(spent)} of {formatCurrency(budget)}</span>
        <span className={remaining < 0 ? 'text-critical font-medium' : ''}>
          {remaining < 0 ? `${formatCurrency(Math.abs(remaining))} over` : `${formatCurrency(remaining)} left`}
        </span>
      </div>
      {status === 'warning' && (
        <p className="text-xs text-warning mt-2">⚠️ You are close to your {category?.name} budget.</p>
      )}
      {status === 'exceeded' && (
        <p className="text-xs text-critical mt-2">🔴 You exceeded your {category?.name} budget by {formatCurrency(Math.abs(remaining))}.</p>
      )}
    </div>
  )
}
