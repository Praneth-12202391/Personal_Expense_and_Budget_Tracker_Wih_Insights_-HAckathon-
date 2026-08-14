import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronLeft, ChevronRight, Menu, LogOut, User as UserIcon, Settings } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { monthLabel, shiftMonthKey } from '../utils/format'

export default function Navbar({ onMenuClick }) {
  const { user, logoutUser } = useAuth()
  const { selectedMonth, setSelectedMonth, insights } = useData()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const menuRef = useRef(null)
  const notifRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function handleLogout() {
    await logoutUser()
    navigate('/login')
  }

  const alertInsights = (insights || []).filter((i) => i.severity === 'critical' || i.severity === 'warning')
  const initials = (user?.name || '?').split(' ').map((n) => n[0]).slice(0, 2).join('')

  return (
    <header className="h-16 bg-surface border-b border-line flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button className="md:hidden text-ink-muted hover:text-ink p-1" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <div className="hidden md:flex items-center gap-1 bg-bg rounded-lg px-1 py-1">
          <button
            className="p-1.5 rounded hover:bg-white text-ink-muted"
            onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-sm font-medium px-2 min-w-[130px] text-center">{monthLabel(selectedMonth)}</span>
          <button
            className="p-1.5 rounded hover:bg-white text-ink-muted"
            onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, 1))}
            aria-label="Next month"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" ref={notifRef}>
          <button
            className="relative p-2 rounded-full hover:bg-bg text-ink-muted"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {alertInsights.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-critical" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 card p-2 max-h-96 overflow-y-auto">
              <p className="text-xs font-semibold text-ink-muted px-2 py-1.5">Notifications</p>
              {alertInsights.length === 0 && (
                <p className="text-sm text-ink-muted px-2 py-4 text-center">You're all caught up.</p>
              )}
              {alertInsights.map((i) => (
                <div key={i.id} className="px-2 py-2 hover:bg-bg rounded text-sm text-ink">
                  {i.severity === 'critical' ? '🔴' : '🟡'} {i.message}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            className="flex items-center gap-2 rounded-full hover:bg-bg pl-1 pr-2 py-1"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
              style={{ background: user?.avatarColor || '#1B2A4A' }}
            >
              {initials}
            </span>
            <span className="hidden sm:block text-sm font-medium">{user?.name?.split(' ')[0]}</span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 card p-1.5">
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-bg text-left"
                onClick={() => { setMenuOpen(false); navigate('/profile') }}
              >
                <UserIcon size={15} /> Profile
              </button>
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-bg text-left"
                onClick={() => { setMenuOpen(false); navigate('/profile') }}
              >
                <Settings size={15} /> Settings
              </button>
              <div className="h-px bg-line my-1" />
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-critical-soft text-critical text-left"
                onClick={handleLogout}
              >
                <LogOut size={15} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
