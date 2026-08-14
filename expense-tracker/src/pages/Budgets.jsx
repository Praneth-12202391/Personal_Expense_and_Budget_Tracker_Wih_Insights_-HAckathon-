import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useData } from '../context/DataContext'
import BudgetProgress from '../components/BudgetProgress'
import ChartCard from '../components/ChartCard'
import BudgetBarChart from '../components/charts/BudgetBarChart'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import { formatCurrency, monthLabel } from '../utils/format'
import { PiggyBank } from 'lucide-react'

function BudgetForm({ initial, categories, existingCategoryIds, selectedMonth, onSubmit, onCancel, submitting, submitError }) {
  const [categoryId, setCategoryId] = useState(initial?.categoryId || '')
  const [amount, setAmount] = useState(initial?.amount ?? '')
  const [errors, setErrors] = useState({})

  const availableCategories = categories.filter(
    (c) => c.type === 'expense' && (c.id === initial?.categoryId || !existingCategoryIds.includes(c.id))
  )

  function validate() {
    const next = {}
    if (!categoryId) next.categoryId = 'Select a category.'
    if (amount === '' || Number(amount) <= 0) next.amount = 'Enter a budget amount greater than ₹0.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({ categoryId, amount: Number(amount), month: selectedMonth })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label className="label" htmlFor="b-category">Category</label>
        <select id="b-category" className="input" value={categoryId} disabled={!!initial} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Select a category</option>
          {availableCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {errors.categoryId && <p className="field-error">{errors.categoryId}</p>}
      </div>
      <div>
        <label className="label" htmlFor="b-amount">Monthly budget amount</label>
        <div className="relative flex items-center">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint font-semibold text-sm pointer-events-none select-none z-10">₹</span>
          <input id="b-amount" type="number" min="0" step="1" className="input !pl-10" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
        </div>
        {errors.amount && <p className="field-error">{errors.amount}</p>}
      </div>
      <p className="text-xs text-ink-muted">For {monthLabel(selectedMonth)}</p>
      {submitError && <p className="text-sm text-critical bg-critical-soft rounded px-3 py-2">{submitError}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : initial ? 'Save changes' : 'Create budget'}</button>
      </div>
    </form>
  )
}

export default function Budgets() {
  const { categories, budgetProgress, totalBudget, remainingBudget, loading, selectedMonth, addBudget, updateBudget, deleteBudget } = useData()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)

  const existingCategoryIds = budgetProgress.map((b) => b.category?.id)

  async function handleSubmit(payload) {
    setSubmitting(true)
    setSubmitError('')
    try {
      if (editing) {
        await updateBudget(editing.id, { amount: payload.amount })
      } else {
        await addBudget(payload)
      }
      setFormOpen(false)
      setEditing(null)
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteConfirm() {
    setDeleteLoading(true)
    try {
      await deleteBudget(deleting.id)
      setDeleting(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  if (loading) return <Loading full />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold">Budgets</h1>
          <p className="text-sm text-ink-muted mt-1">{monthLabel(selectedMonth)} · {formatCurrency(totalBudget)} planned, {formatCurrency(Math.max(remainingBudget, 0))} left</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Create budget
        </button>
      </div>

      {budgetProgress.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={PiggyBank}
            title="No budgets set for this month"
            description="Create a category budget to start tracking spending against your limits."
            action={<button className="btn-primary" onClick={() => setFormOpen(true)}><Plus size={15} /> Create your first budget</button>}
          />
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgetProgress.map((b) => (
              <div key={b.id} className="relative group">
                <BudgetProgress item={b} />
                <div className="absolute top-3 right-3 hidden group-hover:flex gap-1 bg-surface rounded shadow-card">
                  <button
                    className="p-1.5 text-ink-muted hover:text-brand"
                    onClick={() => { setEditing({ id: b.id, categoryId: b.category.id, amount: b.budget }); setFormOpen(true) }}
                    aria-label={`Edit ${b.category.name} budget`}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    className="p-1.5 text-ink-muted hover:text-critical"
                    onClick={() => setDeleting({ id: b.id, name: b.category.name })}
                    aria-label={`Delete ${b.category.name} budget`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <ChartCard title="Budget vs actual" subtitle="Planned spending against what actually went out">
            <BudgetBarChart data={budgetProgress} />
          </ChartCard>
        </>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} title={editing ? 'Edit budget' : 'Create budget'}>
        <BudgetForm
          initial={editing}
          categories={categories}
          existingCategoryIds={existingCategoryIds}
          selectedMonth={selectedMonth}
          onSubmit={handleSubmit}
          onCancel={() => { setFormOpen(false); setEditing(null) }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete budget"
        message={`Delete the ${deleting?.name} budget for ${monthLabel(selectedMonth)}?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleting(null)}
        loading={deleteLoading}
      />
    </div>
  )
}
