import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { formatCurrency } from '../utils/format'

export default function DashboardCard({ label, value, change, changeGood = 'up', icon: Icon }) {
  const hasChange = typeof change === 'number' && isFinite(change)
  const isPositive = change > 0
  const goodDirectionIsUp = changeGood === 'up'
  const isGood = isPositive === goodDirectionIsUp

  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-muted uppercase tracking-wide">{label}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-full bg-brand-faint flex items-center justify-center">
            <Icon size={15} className="text-brand" />
          </div>
        )}
      </div>
      <div className="figure text-2xl font-semibold text-ink">{formatCurrency(value)}</div>
      {hasChange && (
        <div className={`flex items-center gap-1 text-xs font-medium ${isGood ? 'text-success' : 'text-critical'}`}>
          {isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          <span>{Math.abs(change)}% from last month</span>
        </div>
      )}
    </div>
  )
}
