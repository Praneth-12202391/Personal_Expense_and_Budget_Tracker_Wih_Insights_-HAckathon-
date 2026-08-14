import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import * as api from '../services/api'

export default function Profile() {
  const { user, logoutUser, refreshUser } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name || '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileError, setProfileError] = useState('')

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [pwErrors, setPwErrors] = useState({})
  const [pwSaving, setPwSaving] = useState(false)
  const [pwSaved, setPwSaved] = useState(false)
  const [pwError, setPwError] = useState('')

  const initials = (user?.name || '?').split(' ').map((n) => n[0]).slice(0, 2).join('')

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setProfileError('')
    if (!name.trim()) { setProfileError('Full name is required.'); return }
    setSavingProfile(true)
    try {
      await api.updateProfile(user.userId, { name: name.trim() })
      refreshUser({ name: name.trim() })
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 2500)
    } catch (err) {
      setProfileError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    setPwError('')
    const next = {}
    if (!pw.current) next.current = 'Current password is required.'
    if (!pw.next || pw.next.length < 8) next.next = 'New password must be at least 8 characters.'
    if (pw.confirm !== pw.next) next.confirm = 'Passwords do not match.'
    setPwErrors(next)
    if (Object.keys(next).length > 0) return

    setPwSaving(true)
    try {
      await api.changePassword(user.userId, pw.current, pw.next)
      setPw({ current: '', next: '', confirm: '' })
      setPwSaved(true)
      setTimeout(() => setPwSaved(false), 2500)
    } catch (err) {
      setPwError(err.code === 'WRONG_PASSWORD' ? 'Current password is incorrect.' : (err.message || 'Something went wrong. Please try again.'))
    } finally {
      setPwSaving(false)
    }
  }

  async function handleLogout() {
    await logoutUser()
    navigate('/login')
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Profile</h1>
        <p className="text-sm text-ink-muted mt-1">Manage your account information and security.</p>
      </div>

      <div className="card p-5 flex items-center gap-4">
        <span className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-semibold" style={{ background: user?.avatarColor || '#1B2A4A' }}>
          {initials}
        </span>
        <div>
          <p className="font-medium">{user?.name}</p>
          <p className="text-sm text-ink-muted">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleProfileSubmit} className="card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Account information</h2>
        <div>
          <label className="label" htmlFor="p-name">Full name</label>
          <input id="p-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="p-email">Email</label>
          <input id="p-email" className="input bg-bg" value={user?.email} disabled />
        </div>
        {profileError && <p className="text-sm text-critical bg-critical-soft rounded px-3 py-2">{profileError}</p>}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save changes'}</button>
          {profileSaved && <span className="text-sm text-success flex items-center gap-1"><CheckCircle2 size={14} /> Saved</span>}
        </div>
      </form>

      <form onSubmit={handlePasswordSubmit} className="card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Change password</h2>
        <div>
          <label className="label" htmlFor="pw-current">Current password</label>
          <div className="relative">
            <input id="pw-current" type={showPw ? 'text' : 'password'} className="input pr-10" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint" onClick={() => setShowPw((s) => !s)} aria-label="Toggle password visibility">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {pwErrors.current && <p className="field-error">{pwErrors.current}</p>}
        </div>
        <div>
          <label className="label" htmlFor="pw-next">New password</label>
          <input id="pw-next" type={showPw ? 'text' : 'password'} className="input" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
          {pwErrors.next && <p className="field-error">{pwErrors.next}</p>}
        </div>
        <div>
          <label className="label" htmlFor="pw-confirm">Confirm new password</label>
          <input id="pw-confirm" type={showPw ? 'text' : 'password'} className="input" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
          {pwErrors.confirm && <p className="field-error">{pwErrors.confirm}</p>}
        </div>
        {pwError && <p className="text-sm text-critical bg-critical-soft rounded px-3 py-2">{pwError}</p>}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary" disabled={pwSaving}>{pwSaving ? 'Updating…' : 'Update password'}</button>
          {pwSaved && <span className="text-sm text-success flex items-center gap-1"><CheckCircle2 size={14} /> Password updated</span>}
        </div>
      </form>

      <div className="card p-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Log out</h2>
          <p className="text-xs text-ink-muted mt-0.5">End your current session on this device.</p>
        </div>
        <button className="btn-danger" onClick={handleLogout}><LogOut size={15} /> Log out</button>
      </div>
    </div>
  )
}
