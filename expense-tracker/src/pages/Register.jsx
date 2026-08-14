import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wallet, Loader2, CheckCircle2, ArrowRight, ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PasswordInput from '../components/PasswordInput'

const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Food & Dining', type: 'expense', amount: 10000, icon: 'utensils' },
  { name: 'Rent & Housing', type: 'expense', amount: 15000, icon: 'home' },
  { name: 'Utilities', type: 'expense', amount: 4000, icon: 'zap' },
  { name: 'Transport', type: 'expense', amount: 3000, icon: 'car' },
  { name: 'Shopping & Entertainment', type: 'expense', amount: 5000, icon: 'shopping-bag' }
]

export default function Register() {
  const { registerUser } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  
  // Step 2: Income Setup
  const [incomeSources, setIncomeSources] = useState([
    { name: 'Monthly Salary', type: 'income', amount: 50000, icon: 'briefcase' }
  ])

  // Step 3: Expense Categories & Budgets Setup
  const [expenseBudgets, setExpenseBudgets] = useState(DEFAULT_EXPENSE_CATEGORIES)

  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  // Handle Income updates
  function handleIncomeChange(index, field, value) {
    setIncomeSources((sources) =>
      sources.map((src, i) => (i === index ? { ...src, [field]: field === 'amount' ? Math.max(0, Number(value) || 0) : value } : src))
    )
  }

  function addIncomeSource() {
    setIncomeSources((sources) => [
      ...sources,
      { name: `Side Income ${sources.length + 1}`, type: 'income', amount: 10000, icon: 'wallet' }
    ])
  }

  function removeIncomeSource(index) {
    if (incomeSources.length <= 1) return
    setIncomeSources((sources) => sources.filter((_, i) => i !== index))
  }

  // Handle Expense Budget updates
  function handleExpenseChange(index, value) {
    setExpenseBudgets((budgets) =>
      budgets.map((b, i) => (i === index ? { ...b, amount: Math.max(0, Number(value) || 0) } : b))
    )
  }

  function validateStep1() {
    const next = {}
    if (!form.name.trim()) next.name = 'Full name is required.'
    if (!form.email) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.'
    else if (!/[a-z]/.test(form.password)) next.password = 'Must include a lowercase letter.'
    else if (!/[A-Z]/.test(form.password)) next.password = 'Must include an uppercase letter.'
    else if (!/[0-9]/.test(form.password)) next.password = 'Must include a number.'
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) next.password = 'Must include a special character.'

    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleNextFromStep1(e) {
    e.preventDefault()
    setFormError('')
    if (validateStep1()) {
      setStep(2)
    }
  }

  function handleNextFromStep2(e) {
    e.preventDefault()
    setFormError('')
    const totalInc = incomeSources.reduce((sum, s) => sum + s.amount, 0)
    if (totalInc <= 0) {
      setFormError('Please enter a valid monthly income amount greater than ₹0.')
      return
    }
    setStep(3)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const allCategories = [...incomeSources, ...expenseBudgets]
      await registerUser({
        name: form.name.trim(),
        email: form.email,
        password: form.password,
        categories: allCategories
      })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 1400)
    } catch (err) {
      setFormError(err.message || 'Registration failed. Please try again.')
      if (err.code === 'WEAK_PASSWORD') setStep(1)
    } finally {
      setSubmitting(false)
    }
  }

  const totalMonthlyIncome = incomeSources.reduce((sum, s) => sum + Number(s.amount || 0), 0)
  const totalAllocatedBudget = expenseBudgets.reduce((sum, b) => sum + Number(b.amount || 0), 0)

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="w-9 h-9 rounded-md bg-brand flex items-center justify-center">
            <Wallet size={18} className="text-white" />
          </div>
          <span className="font-display text-xl font-semibold">Clarity Expense Tracker</span>
        </div>

        <div className="card p-6 shadow-sm">
          {success ? (
            <div className="text-center py-6">
              <CheckCircle2 size={40} className="text-success mx-auto mb-3" />
              <h2 className="font-semibold text-lg mb-1">Account created successfully!</h2>
              <p className="text-sm text-ink-muted">Redirecting to login page…</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-line">
                <div>
                  <h1 className="text-lg font-semibold">
                    {step === 1 && 'Create your account'}
                    {step === 2 && 'Set your monthly income'}
                    {step === 3 && 'Set category budget caps'}
                  </h1>
                  <p className="text-xs text-ink-muted">
                    {step === 1 && 'Step 1 of 3: Personal details'}
                    {step === 2 && 'Step 2 of 3: Income sources (INR ₹)'}
                    {step === 3 && 'Step 3 of 3: Monthly spending limits (INR ₹)'}
                  </p>
                </div>
                <div className="flex gap-1">
                  <div className={`w-5 h-1.5 rounded-full ${step >= 1 ? 'bg-brand' : 'bg-line'}`} />
                  <div className={`w-5 h-1.5 rounded-full ${step >= 2 ? 'bg-brand' : 'bg-line'}`} />
                  <div className={`w-5 h-1.5 rounded-full ${step >= 3 ? 'bg-brand' : 'bg-line'}`} />
                </div>
              </div>

              {step === 1 && (
                <form onSubmit={handleNextFromStep1} className="space-y-4" noValidate>
                  <div>
                    <label className="label" htmlFor="name">Full name</label>
                    <input id="name" type="text" className="input" value={form.name} onChange={(e) => update('name', e.target.value)} autoComplete="name" placeholder="Rajesh Kumar" autoFocus />
                    {errors.name && <p className="field-error">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="label" htmlFor="email">Email address</label>
                    <input id="email" type="email" className="input" value={form.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" placeholder="rajesh@example.com" />
                    {errors.email && <p className="field-error">{errors.email}</p>}
                  </div>

                  <PasswordInput
                    id="password"
                    label="Password"
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    autoComplete="new-password"
                    error={errors.password}
                    showRequirements={true}
                  />

                  <div>
                    <label className="label" htmlFor="confirmPassword">Confirm password</label>
                    <input id="confirmPassword" type="password" className="input" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} autoComplete="new-password" placeholder="••••••••" />
                    {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
                  </div>

                  {formError && <p className="text-sm text-critical bg-critical-soft rounded p-3">{formError}</p>}

                  <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                    Next: Add Monthly Income <ArrowRight size={16} />
                  </button>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={handleNextFromStep2} className="space-y-4" noValidate>
                  <p className="text-xs text-ink-muted bg-brand-soft/40 text-brand p-3 rounded-lg border border-brand/20">
                    💰 Input your total expected monthly income in Indian Rupees (₹).
                  </p>

                  <div className="space-y-3">
                    {incomeSources.map((inc, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-line bg-white space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            className="input text-xs font-semibold !py-1"
                            value={inc.name}
                            onChange={(e) => handleIncomeChange(idx, 'name', e.target.value)}
                            placeholder="Income source (e.g. Salary)"
                          />
                          {incomeSources.length > 1 && (
                            <button type="button" onClick={() => removeIncomeSource(idx)} className="text-critical p-1 hover:bg-critical-soft rounded">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>

                        <div>
                          <label className="text-[11px] text-ink-muted font-medium mb-1 block">Monthly Amount (₹)</label>
                          <div className="relative flex items-center">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint font-semibold pointer-events-none select-none z-10">₹</span>
                            <input
                              type="number"
                              min="0"
                              className="input !pl-10 font-mono font-medium"
                              value={inc.amount}
                              onChange={(e) => handleIncomeChange(idx, 'amount', e.target.value)}
                              placeholder="50000"
                              autoFocus={idx === 0}
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addIncomeSource}
                      className="btn-ghost text-xs text-brand flex items-center gap-1 font-medium hover:underline"
                    >
                      <Plus size={14} /> Add another income source
                    </button>
                  </div>

                  <div className="p-3 bg-success-soft/40 border border-success/20 rounded-lg flex items-center justify-between text-xs">
                    <span className="text-ink-muted font-medium">Total Monthly Income:</span>
                    <span className="font-mono font-bold text-sm text-success">₹{totalMonthlyIncome.toLocaleString('en-IN')}</span>
                  </div>

                  {formError && <p className="text-sm text-critical bg-critical-soft rounded p-3">{formError}</p>}

                  <div className="flex gap-2 pt-2">
                    <button type="button" className="btn-ghost text-xs flex items-center gap-1" onClick={() => setStep(1)}>
                      <ArrowLeft size={14} /> Back
                    </button>
                    <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                      Next: Set Category Budgets <ArrowRight size={16} />
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <p className="text-xs text-ink-muted bg-brand-soft/40 text-brand p-3 rounded-lg border border-brand/20">
                    🎯 Set your assigned monthly spending limits (budget caps) in Rupees (₹) for each category.
                  </p>

                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {expenseBudgets.map((b, idx) => (
                      <div key={b.name} className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-line bg-white">
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-ink">{b.name}</div>
                          <span className="text-[11px] text-ink-muted">Monthly budget cap</span>
                        </div>

                        <div className="relative w-32 flex items-center">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint font-semibold text-xs pointer-events-none select-none z-10">₹</span>
                          <input
                            type="number"
                            min="0"
                            className="input !pl-9 py-1 text-xs font-mono font-medium text-left"
                            value={b.amount}
                            onChange={(e) => handleExpenseChange(idx, e.target.value)}
                            autoFocus={idx === 0}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-bg border border-line rounded-lg space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Total Income:</span>
                      <span className="font-mono font-semibold text-success">₹{totalMonthlyIncome.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Total Budget Caps:</span>
                      <span className="font-mono font-semibold text-ink">₹{totalAllocatedBudget.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-line font-medium">
                      <span>Unallocated / Estimated Savings:</span>
                      <span className={`font-mono font-bold ${totalMonthlyIncome >= totalAllocatedBudget ? 'text-brand' : 'text-critical'}`}>
                        ₹{(totalMonthlyIncome - totalAllocatedBudget).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {formError && <p className="text-sm text-critical bg-critical-soft rounded p-3">{formError}</p>}

                  <div className="flex gap-2 pt-2">
                    <button type="button" className="btn-ghost text-xs flex items-center gap-1" onClick={() => setStep(2)} disabled={submitting}>
                      <ArrowLeft size={14} /> Back
                    </button>
                    <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                      {submitting ? <><Loader2 size={15} className="animate-spin" /> Creating Account…</> : 'Complete & Start Tracking'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {!success && (
          <p className="text-sm text-ink-muted text-center mt-5">
            Already have an account? <Link to="/login" className="text-brand font-medium hover:underline">Log in</Link>
          </p>
        )}
      </div>
    </div>
  )
}
