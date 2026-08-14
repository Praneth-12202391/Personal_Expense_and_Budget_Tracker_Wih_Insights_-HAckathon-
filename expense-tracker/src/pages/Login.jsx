import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Wallet, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PasswordInput from '../components/PasswordInput'

export default function Login() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const sessionExpired = location.state?.sessionExpired

  const [form, setForm] = useState({ email: 'demo@clarity.app', password: 'Demo@1234' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  async function handleDemoLogin() {
    setSubmitting(true)
    setFormError('')
    try {
      await loginUser('demo@clarity.app', 'Demo@1234')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setFormError(err.message || 'Failed to login with demo account')
    } finally {
      setSubmitting(false)
    }
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function validate() {
    const next = {}
    if (!form.email) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Password is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      await loginUser(form.email, form.password)
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (err) {
      setFormError(err.code === 'INVALID_CREDENTIALS' ? 'Invalid email or password.' : (err.message || 'Something went wrong. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-9 h-9 rounded-md bg-brand flex items-center justify-center">
            <Wallet size={18} className="text-white" />
          </div>
          <span className="font-display text-xl font-semibold">Clarity</span>
        </div>

        <div className="card p-6 shadow-sm">
          <h1 className="text-lg font-semibold mb-1">Welcome back</h1>
          <p className="text-sm text-ink-muted mb-6">Log in to track your expenses and savings.</p>

          {sessionExpired && (
            <p className="text-sm text-warning bg-warning-soft rounded px-3 py-2 mb-4">Your session has expired. Please log in again.</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" autoComplete="email" autoFocus />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <PasswordInput
              id="password"
              label="Password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              autoComplete="current-password"
              error={errors.password}
              showRequirements={false}
            />

            {formError && <p className="text-sm text-critical bg-critical-soft rounded px-3 py-2">{formError}</p>}

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? <><Loader2 size={15} className="animate-spin" /> Logging in…</> : 'Log in'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-line">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full text-xs font-medium text-brand bg-brand-soft hover:bg-brand/10 py-2 rounded-md transition-colors flex items-center justify-center gap-1.5"
            >
              ⚡ Quick Demo Login
            </button>
          </div>
        </div>

        <p className="text-sm text-ink-muted text-center mt-5">
          Don't have an account? <Link to="/register" className="text-brand font-medium hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  )
}
