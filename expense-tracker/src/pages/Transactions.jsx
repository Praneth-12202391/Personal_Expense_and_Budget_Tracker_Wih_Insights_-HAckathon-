import { useMemo, useState } from 'react'
import { Plus, Search, X, Upload } from 'lucide-react'
import { useData } from '../context/DataContext'
import TransactionTable from '../components/TransactionTable'
import Modal from '../components/Modal'
import TransactionForm from '../components/TransactionForm'
import ConfirmDialog from '../components/ConfirmDialog'
import Loading from '../components/Loading'
import UploadModal from '../components/UploadModal'

const DATE_RANGES = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' }
]

export default function Transactions() {
  const { transactions, categories, loading, deleteTransaction, importTransactions } = useData()
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [sortBy, setSortBy] = useState('date_desc')

  const [formOpen, setFormOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const filtered = useMemo(() => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())
    startOfWeek.setHours(0, 0, 0, 0)
    const todayStr = now.toISOString().slice(0, 10)
    const monthStr = todayStr.slice(0, 7)

    let list = transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false
      if (categoryFilter !== 'all' && t.categoryId !== categoryFilter) return false
      if (dateRange === 'today' && t.date !== todayStr) return false
      if (dateRange === 'week' && new Date(t.date) < startOfWeek) return false
      if (dateRange === 'month' && !t.date.startsWith(monthStr)) return false
      if (search) {
        const q = search.toLowerCase()
        const catName = categoryMap[t.categoryId]?.name?.toLowerCase() || ''
        if (!(t.note?.toLowerCase().includes(q) || catName.includes(q))) return false
      }
      return true
    })

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case 'date_asc': return a.date < b.date ? -1 : 1
        case 'amount_desc': return Number(b.amount) - Number(a.amount)
        case 'amount_asc': return Number(a.amount) - Number(b.amount)
        default: return a.date < b.date ? 1 : -1
      }
    })
    return list
  }, [transactions, search, typeFilter, categoryFilter, dateRange, sortBy, categoryMap])

  function clearFilters() {
    setSearch('')
    setTypeFilter('all')
    setCategoryFilter('all')
    setDateRange('all')
  }

  const hasFilters = search || typeFilter !== 'all' || categoryFilter !== 'all' || dateRange !== 'all'

  async function handleDeleteConfirm() {
    setDeleteLoading(true)
    try {
      await deleteTransaction(deleting.id)
      setDeleting(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Transactions</h1>
          <p className="text-sm text-ink-muted mt-1">{filtered.length} of {transactions.length} transactions</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-xs flex items-center gap-1.5" onClick={() => setUploadOpen(true)}>
            <Upload size={14} /> Import CSV File
          </button>
          <button className="btn-primary text-xs flex items-center gap-1.5" onClick={() => { setEditing(null); setFormOpen(true) }}>
            <Plus size={15} /> Add transaction
          </button>
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              className="input pl-9"
              placeholder="Search by note or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input sm:w-40" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Amount: high to low</option>
            <option value="amount_asc">Amount: low to high</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <select className="input !w-auto text-sm" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            {DATE_RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          <select className="input !w-auto text-sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select className="input !w-auto text-sm" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {hasFilters && (
            <button className="btn-ghost text-xs" onClick={clearFilters}>
              <X size={13} /> Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="card p-5">
        {loading ? (
          <Loading />
        ) : (
          <TransactionTable
            transactions={filtered}
            categoryMap={categoryMap}
            onEdit={(t) => { setEditing(t); setFormOpen(true) }}
            onDelete={(t) => setDeleting(t)}
          />
        )}
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit transaction' : 'Add transaction'}>
        <TransactionForm
          initial={editing}
          onSuccess={() => setFormOpen(false)}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onImportSuccess={importTransactions}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Delete transaction"
        message={`Delete "${deleting?.note || 'this transaction'}"? This can't be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleting(null)}
        loading={deleteLoading}
      />
    </div>
  )
}
