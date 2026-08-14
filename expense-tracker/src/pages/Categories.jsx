import { useState } from 'react'
import { Plus, Pencil, Trash2, Tags } from 'lucide-react'
import { useData } from '../context/DataContext'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import { getCategoryIcon, CATEGORY_ICONS } from '../utils/categoryIcons'

const COLOR_SWATCHES = ['#1B2A4A', '#C97A2B', '#2C5AA0', '#B8433C', '#1E8E6B', '#8A5FBF', '#C98A2C', '#9AA2B1']

function CategoryForm({ initial, existingNames, onSubmit, onCancel, submitting, submitError }) {
  const [name, setName] = useState(initial?.name || '')
  const [type, setType] = useState(initial?.type || 'expense')
  const [color, setColor] = useState(initial?.color || COLOR_SWATCHES[0])
  const [icon, setIcon] = useState(initial?.icon || 'dots')
  const [errors, setErrors] = useState({})

  function validate() {
    const next = {}
    const trimmed = name.trim()
    if (!trimmed) next.name = 'Category name is required.'
    else if (existingNames.includes(trimmed.toLowerCase()) && trimmed.toLowerCase() !== initial?.name?.toLowerCase()) {
      next.name = 'A category with this name already exists.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({ name: name.trim(), type, color, icon })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label className="label" htmlFor="cat-name">Category name</label>
        <input id="cat-name" className="input" value={name} onChange={(e) => { setName(e.target.value); setErrors((er) => ({ ...er, name: undefined })) }} placeholder="e.g. Subscriptions" autoFocus />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div>
        <span className="label">Type</span>
        <div className="grid grid-cols-2 gap-2">
          {['expense', 'income'].map((t) => (
            <button type="button" key={t} onClick={() => setType(t)} className={`btn ${type === t ? 'btn-primary' : 'btn-secondary'} capitalize`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="label">Color</span>
        <div className="flex flex-wrap gap-2">
          {COLOR_SWATCHES.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              className="w-7 h-7 rounded-full border-2"
              style={{ background: c, borderColor: color === c ? '#10131A' : 'transparent' }}
              aria-label={`Choose color ${c}`}
            />
          ))}
        </div>
      </div>

      <div>
        <span className="label">Icon</span>
        <div className="grid grid-cols-6 gap-2">
          {Object.keys(CATEGORY_ICONS).map((key) => {
            const Icon = getCategoryIcon(key)
            return (
              <button
                type="button"
                key={key}
                onClick={() => setIcon(key)}
                className={`w-9 h-9 rounded-md flex items-center justify-center border ${icon === key ? 'border-brand bg-brand-faint' : 'border-line hover:bg-bg'}`}
                aria-label={`Choose icon ${key}`}
              >
                <Icon size={15} className={icon === key ? 'text-brand' : 'text-ink-muted'} />
              </button>
            )
          })}
        </div>
      </div>

      {submitError && <p className="text-sm text-critical bg-critical-soft rounded px-3 py-2">{submitError}</p>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : initial ? 'Save changes' : 'Add category'}</button>
      </div>
    </form>
  )
}

export default function Categories() {
  const { categories, loading, addCategory, updateCategory, deleteCategory, transactions } = useData()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteBlocked, setDeleteBlocked] = useState(false)

  const expenseCats = categories.filter((c) => c.type === 'expense')
  const incomeCats = categories.filter((c) => c.type === 'income')
  const existingNames = categories.filter((c) => c.id !== editing?.id).map((c) => c.name.toLowerCase())

  async function handleSubmit(payload) {
    setSubmitting(true)
    setSubmitError('')
    try {
      if (editing) await updateCategory(editing.id, payload)
      else await addCategory(payload)
      setFormOpen(false)
      setEditing(null)
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function requestDelete(cat) {
    const inUse = transactions.some((t) => t.categoryId === cat.id)
    setDeleteBlocked(inUse)
    setDeleting(cat)
  }

  async function handleDeleteConfirm() {
    setDeleteLoading(true)
    try {
      await deleteCategory(deleting.id)
      setDeleting(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  if (loading) return <Loading full />

  const Section = ({ title, items }) => (
    <div>
      <h2 className="text-sm font-semibold text-ink-muted mb-3">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-ink-faint">No categories yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((c) => {
            const Icon = getCategoryIcon(c.icon)
            return (
              <div key={c.id} className="card p-3.5 flex items-center gap-3">
                <div className="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style={{ background: `${c.color}1A` }}>
                  <Icon size={16} style={{ color: c.color }} />
                </div>
                <span className="flex-1 text-sm font-medium truncate">{c.name}</span>
                <button className="p-1.5 text-ink-faint hover:text-brand" onClick={() => { setEditing(c); setFormOpen(true) }} aria-label={`Edit ${c.name}`}>
                  <Pencil size={13} />
                </button>
                <button className="p-1.5 text-ink-faint hover:text-critical" onClick={() => requestDelete(c)} aria-label={`Delete ${c.name}`}>
                  <Trash2 size={13} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Categories</h1>
          <p className="text-sm text-ink-muted mt-1">Organize income and expenses the way you think about them.</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Add category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="card">
          <EmptyState icon={Tags} title="No categories yet" description="Add your first category to start organizing transactions." />
        </div>
      ) : (
        <div className="space-y-8">
          <Section title="Expense categories" items={expenseCats} />
          <Section title="Income categories" items={incomeCats} />
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} title={editing ? 'Edit category' : 'Add category'}>
        <CategoryForm
          initial={editing}
          existingNames={existingNames}
          onSubmit={handleSubmit}
          onCancel={() => { setFormOpen(false); setEditing(null) }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete category"
        message={
          deleteBlocked
            ? `"${deleting?.name}" is used by existing transactions. Deleting it will leave those transactions uncategorized. Continue?`
            : `Delete "${deleting?.name}"? This can't be undone.`
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleting(null)}
        loading={deleteLoading}
      />
    </div>
  )
}
