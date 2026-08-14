import { Loader2 } from 'lucide-react'

export default function Loading({ label = 'Loading your financial data…', full = false }) {
  return (
    <div className={full ? 'min-h-[60vh] flex items-center justify-center' : 'py-16 flex items-center justify-center'}>
      <div className="flex flex-col items-center gap-3 text-ink-muted">
        <Loader2 className="animate-spin" size={22} />
        <p className="text-sm">{label}</p>
      </div>
    </div>
  )
}
