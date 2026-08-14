import { useState } from 'react'
import { useData } from '../context/DataContext'
import { monthKey } from '../utils/format'

const todayISO = () => new Date().toISOString().slice(0, 10)

export default function TransactionForm({ initial, defaultType = 'expense', onSuccess, onCancel }) {
  const { categories, addTransaction, updateTransaction } = useData()
  const isEdit = !!initial

  const [form, setForm] = useState({
    type: initial?.type || defaultType,
    amount: initial?.amount ?? '',
    categoryId: initial?.categoryId || '',
    date: initial?.date || todayISO(),
    note: initial?.note || ''
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const relevantCategories = categories.filter((c) => c.type === form.type)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value, ...(field === 'type' ? { categoryId: '' } : {}) }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function validate() {
    const next = {}
    if (!form.type) next.type = 'Type is required.'
    if (form.amount === '' || Number(form.amount) <= 0) next.amount = 'Amount must be greater than ₹0.'
    if (!form.categoryId) next.categoryId = 'Category is required.'
    if (!form.date) next.date = 'Date is required.'
    if (form.note.length > 140) next.note = 'Note must be under 140 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const payload = { ...form, amount: Number(form.amount) }
      if (isEdit) {
        await updateTransaction(initial.id, payload)
      } else {
        await addTransaction(payload)
      }
      onSuccess?.()
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <span className="label">Type</span>
        <div className="grid grid-cols-2 gap-2">
          {['expense', 'income'].map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => update('type', t)}
              className={`btn ${form.type === t ? 'btn-primary' : 'btn-secondary'} capitalize`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="amount">Amount</label>
        <div className="relative flex items-center">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint font-semibold text-sm pointer-events-none select-none z-10">₹</span>
          <input
            id="amount"
            type="number"
            min="0"
            step="0.01"
            className="input !pl-10"
            value={form.amount}
            onChange={(e) => update('amount', e.target.value)}
            placeholder="0.00"
            autoFocus
          />
        </div>
        {errors.amount && <p className="field-error">{errors.amount}</p>}
      </div>

      <div>
        <label className="label" htmlFor="category">Category</label>
        <select id="category" className="input" value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)}>
          <option value="">Select a category</option>
          {relevantCategories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {errors.categoryId && <p className="field-error">{errors.categoryId}</p>}
      </div>

      <div>
        <label className="label" htmlFor="date">Date</label>
        <input id="date" type="date" className="input" value={form.date} onChange={(e) => update('date', e.target.value)} />
        {errors.date && <p className="field-error">{errors.date}</p>}
      </div>

      <div>
        <label className="label" htmlFor="note">Note</label>
        <input id="note" type="text" maxLength={140} className="input" value={form.note} onChange={(e) => update('note', e.target.value)} placeholder="Optional note" />
        {errors.note && <p className="field-error">{errors.note}</p>}
      </div>

      {submitError && <p className="text-sm text-critical bg-critical-soft rounded px-3 py-2">{submitError}</p>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  )
}
