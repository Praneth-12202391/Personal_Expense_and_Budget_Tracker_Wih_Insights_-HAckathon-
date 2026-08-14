import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, CheckCircle2 } from 'lucide-react'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setSent(true)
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
        <div className="card p-6">
          {sent ? (
            <div className="text-center py-4">
              <CheckCircle2 size={32} className="text-success mx-auto mb-3" />
              <h2 className="font-semibold mb-1">Check your email</h2>
              <p className="text-sm text-ink-muted">If an account exists for {email}, a reset link is on its way.</p>
            </div>
          ) : (
            <>
              <h1 className="text-lg font-semibold mb-1">Reset your password</h1>
              <p className="text-sm text-ink-muted mb-6">Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label className="label" htmlFor="email">Email</label>
                  <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
                  {error && <p className="field-error">{error}</p>}
                </div>
                <button type="submit" className="btn-primary w-full">Send reset link</button>
              </form>
            </>
          )}
        </div>
        <p className="text-sm text-ink-muted text-center mt-5">
          <Link to="/login" className="text-brand font-medium hover:underline">Back to log in</Link>
        </p>
      </div>
    </div>
  )
}
