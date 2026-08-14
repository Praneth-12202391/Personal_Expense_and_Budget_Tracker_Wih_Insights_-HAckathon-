import { Sparkles, TrendingUp, ShieldAlert, Award, Lightbulb, ArrowUpRight } from 'lucide-react'

export default function AISuggestionsCard({ aiData, onRefresh }) {
  if (!aiData) return null

  const { totalIncome, totalExpense, netSavings, suggestions } = aiData

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'critical':
        return { color: 'bg-critical-soft text-critical border-critical/20', icon: ShieldAlert, label: 'Critical Risk' }
      case 'warning':
        return { color: 'bg-warning-soft text-warning border-warning/20', icon: TrendingUp, label: 'Warning' }
      case 'success':
        return { color: 'bg-success-soft text-success border-success/20', icon: Award, label: 'Good Pattern' }
      default:
        return { color: 'bg-brand-soft text-brand border-brand/20', icon: Lightbulb, label: 'AI Recommendation' }
    }
  }

  return (
    <div className="card p-6 space-y-6 border-brand/20 shadow-sm bg-gradient-to-br from-white to-bg/30">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center shadow-sm">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
              Spend Analysis AI Model
              <span className="text-[10px] font-mono uppercase bg-brand/10 text-brand px-2 py-0.5 rounded-full font-bold">
                Smart Algorithm
              </span>
            </h2>
            <p className="text-xs text-ink-muted">Personalized financial recommendations calculated from your spending history.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
          {onRefresh && (
            <button type="button" onClick={onRefresh} className="btn-ghost text-xs flex items-center gap-1 text-ink-muted hover:text-brand">
              Re-analyze
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 bg-bg/60 p-3.5 rounded-xl border border-line text-xs">
        <div>
          <span className="text-ink-muted">Monthly Income</span>
          <div className="font-mono font-semibold text-sm text-ink mt-0.5">₹{totalIncome.toLocaleString('en-IN')}</div>
        </div>
        <div>
          <span className="text-ink-muted">Total Expenses</span>
          <div className="font-mono font-semibold text-sm text-ink mt-0.5">₹{totalExpense.toLocaleString('en-IN')}</div>
        </div>
        <div>
          <span className="text-ink-muted">Net Savings</span>
          <div className={`font-mono font-semibold text-sm mt-0.5 ${netSavings >= 0 ? 'text-success' : 'text-critical'}`}>
            ₹{netSavings.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
          AI Model Insights & Recommendations ({suggestions.length})
        </h3>

        {suggestions.length === 0 ? (
          <div className="text-sm text-ink-muted py-4 text-center">
            No specific recommendations yet. Add more income or expense transactions to unlock deep AI analysis.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {suggestions.map((s) => {
              const badge = getSeverityBadge(s.severity)
              const Icon = badge.icon
              return (
                <div key={s.id} className="p-4 rounded-xl border border-line bg-white hover:border-brand/40 transition-colors space-y-2.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.color}`}>
                        <Icon size={11} /> {badge.label}
                      </span>
                      {s.tag && <span className="text-[10px] font-mono text-ink-muted">{s.tag}</span>}
                    </div>

                    <h4 className="font-semibold text-sm text-ink">{s.title}</h4>
                    <p className="text-xs text-ink-muted mt-1 leading-relaxed">{s.message}</p>
                  </div>

                  <div className="pt-2 border-t border-line/60 bg-bg-soft -mx-4 -mb-4 p-3 rounded-b-xl space-y-1">
                    <div className="text-[11px] font-medium text-brand flex items-center gap-1">
                      <ArrowUpRight size={13} /> Actionable Tip:
                    </div>
                    <p className="text-xs text-ink">{s.actionableTip}</p>

                    {s.potentialSavings && s.potentialSavings > 0 && (
                      <div className="text-[11px] text-success font-medium pt-1">
                        💡 Potential Impact: Savings of ₹{s.potentialSavings.toLocaleString('en-IN')}/month
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
