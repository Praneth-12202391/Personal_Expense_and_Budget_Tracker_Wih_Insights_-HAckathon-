import { useState, useEffect, useCallback } from 'react'
import { Lightbulb, RefreshCw } from 'lucide-react'
import { useData } from '../context/DataContext'
import InsightCard from '../components/InsightCard'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import AISuggestionsCard from '../components/AISuggestionsCard'
import { monthLabel } from '../utils/format'
import * as api from '../services/api'

const FILTERS = [
  { id: 'all', label: 'All Insights' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Warning' },
  { id: 'info', label: 'Info' },
  { id: 'success', label: 'Good' }
]

export default function Insights() {
  const { insights, loading, selectedMonth } = useData()
  const [filter, setFilter] = useState('all')
  const [aiData, setAiData] = useState(null)
  const [aiLoading, setAiLoading] = useState(true)

  const fetchAISuggestions = useCallback(async () => {
    setAiLoading(true)
    try {
      const data = await api.getAISuggestions(selectedMonth)
      setAiData(data)
    } catch {
      setAiData(null)
    } finally {
      setAiLoading(false)
    }
  }, [selectedMonth])

  useEffect(() => {
    fetchAISuggestions()
  }, [fetchAISuggestions])

  if (loading) return <Loading full />

  const filtered = filter === 'all' ? insights : insights.filter((i) => i.severity === filter)
  const counts = {
    critical: insights.filter((i) => i.severity === 'critical').length,
    warning: insights.filter((i) => i.severity === 'warning').length
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Smart Spend Insights & AI Model</h1>
          <p className="text-sm text-ink-muted mt-1">Generated analysis for {monthLabel(selectedMonth)} based on your spending history.</p>
        </div>
        <button
          onClick={fetchAISuggestions}
          className="btn-secondary text-xs flex items-center gap-1.5"
          disabled={aiLoading}
        >
          <RefreshCw size={13} className={aiLoading ? 'animate-spin' : ''} />
          Refresh AI Model
        </button>
      </div>

      {/* Spend AI Model Suggestions Section */}
      {aiLoading ? (
        <div className="card p-6 flex justify-center items-center py-8">
          <Loading message="Running Spend Analysis AI Model…" />
        </div>
      ) : (
        <AISuggestionsCard aiData={aiData} onRefresh={fetchAISuggestions} />
      )}

      {(counts.critical > 0 || counts.warning > 0) && (
        <div className="flex gap-3 flex-wrap">
          {counts.critical > 0 && (
            <div className="card px-4 py-3 flex items-center gap-2">
              <span className="text-critical text-lg leading-none">🔴</span>
              <span className="text-sm"><strong>{counts.critical}</strong> critical alert{counts.critical > 1 ? 's' : ''}</span>
            </div>
          )}
          {counts.warning > 0 && (
            <div className="card px-4 py-3 flex items-center gap-2">
              <span className="text-warning text-lg leading-none">🟡</span>
              <span className="text-sm"><strong>{counts.warning}</strong> warning{counts.warning > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              filter === f.id ? 'bg-brand text-white border-brand' : 'bg-white text-ink-muted border-line hover:bg-bg'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={Lightbulb} title="No category alerts" description="Add transactions and category budgets to trigger budget tracking insights." />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((i) => <InsightCard key={i.id} severity={i.severity} message={i.message} />)}
        </div>
      )}
    </div>
  )
}
