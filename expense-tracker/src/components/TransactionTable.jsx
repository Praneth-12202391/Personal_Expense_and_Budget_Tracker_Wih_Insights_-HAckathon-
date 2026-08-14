import { Pencil, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { formatCurrency, formatDate } from '../utils/format'
import { getCategoryIcon } from '../utils/categoryIcons'
import EmptyState from './EmptyState'

function TypeBadge({ type }) {
  const isIncome = type === 'income'
  return (
    <span className={`badge ${isIncome ? 'bg-success-soft text-success' : 'bg-critical-soft text-critical'}`}>
      {isIncome ? <ArrowUpCircle size={12} /> : <ArrowDownCircle size={12} />}
      {isIncome ? 'Income' : 'Expense'}
    </span>
  )
}

export default function TransactionTable({ transactions, categoryMap, onEdit, onDelete, showViewAll, onViewAll }) {
  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        title="No transactions found"
        description="Start tracking your money by adding your first transaction."
      />
    )
  }

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-muted uppercase tracking-wide border-b border-line">
              <th className="py-2.5 pr-3 font-medium">Date</th>
              <th className="py-2.5 pr-3 font-medium">Description</th>
              <th className="py-2.5 pr-3 font-medium">Category</th>
              <th className="py-2.5 pr-3 font-medium">Type</th>
              <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
              <th className="py-2.5 pr-3 font-medium">Status</th>
              {(onEdit || onDelete) && <th className="py-2.5 pl-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => {
              const cat = categoryMap[t.categoryId]
              const Icon = getCategoryIcon(cat?.icon)
              return (
                <tr key={t.id} className="border-b border-line last:border-0 hover:bg-bg/60">
                  <td className="py-3 pr-3 text-ink-muted whitespace-nowrap">{formatDate(t.date)}</td>
                  <td className="py-3 pr-3 font-medium text-ink">{t.note || '—'}</td>
                  <td className="py-3 pr-3">
                    <span className="inline-flex items-center gap-1.5 text-ink-muted">
                      <Icon size={13} style={{ color: cat?.color }} />
                      {cat?.name || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="py-3 pr-3"><TypeBadge type={t.type} /></td>
                  <td className={`py-3 pr-3 text-right figure font-medium ${t.type === 'income' ? 'text-success' : 'text-ink'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="badge bg-success-soft text-success capitalize">{t.status || 'completed'}</span>
                  </td>
                  {(onEdit || onDelete) && (
                    <td className="py-3 pl-3">
                      <div className="flex justify-end gap-1">
                        {onEdit && (
                          <button onClick={() => onEdit(t)} className="p-1.5 rounded hover:bg-bg text-ink-muted hover:text-brand" aria-label={`Edit ${t.note || 'transaction'}`}>
                            <Pencil size={14} />
                          </button>
                        )}
                        {onDelete && (
                          <button onClick={() => onDelete(t)} className="p-1.5 rounded hover:bg-critical-soft text-ink-muted hover:text-critical" aria-label={`Delete ${t.note || 'transaction'}`}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {transactions.map((t) => {
          const cat = categoryMap[t.categoryId]
          const Icon = getCategoryIcon(cat?.icon)
          return (
            <div key={t.id} className="card p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style={{ background: `${cat?.color}1A` }}>
                <Icon size={16} style={{ color: cat?.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.note || cat?.name || 'Transaction'}</p>
                <p className="text-xs text-ink-muted">{formatDate(t.date)} · {cat?.name}</p>
              </div>
              <div className="text-right shrink-0">
                <p className={`figure text-sm font-semibold ${t.type === 'income' ? 'text-success' : 'text-ink'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </p>
                {(onEdit || onDelete) && (
                  <div className="flex gap-1 justify-end mt-1">
                    {onEdit && <button onClick={() => onEdit(t)} className="p-1 text-ink-faint hover:text-brand"><Pencil size={13} /></button>}
                    {onDelete && <button onClick={() => onDelete(t)} className="p-1 text-ink-faint hover:text-critical"><Trash2 size={13} /></button>}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {showViewAll && (
        <div className="text-center mt-4">
          <button onClick={onViewAll} className="btn-ghost text-sm">View all transactions →</button>
        </div>
      )}
    </div>
  )
}
