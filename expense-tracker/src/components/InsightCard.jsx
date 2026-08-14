import { AlertCircle, AlertTriangle, Info, CheckCircle2 } from 'lucide-react'

const SEVERITY = {
  critical: { icon: AlertCircle, bar: 'border-l-critical', bg: 'bg-critical-soft', text: 'text-critical', tag: 'Critical' },
  warning: { icon: AlertTriangle, bar: 'border-l-warning', bg: 'bg-warning-soft', text: 'text-warning', tag: 'Warning' },
  info: { icon: Info, bar: 'border-l-info', bg: 'bg-info-soft', text: 'text-info', tag: 'Info' },
  success: { icon: CheckCircle2, bar: 'border-l-success', bg: 'bg-success-soft', text: 'text-success', tag: 'Good' }
}

export default function InsightCard({ severity = 'info', message, compact = false }) {
  const s = SEVERITY[severity] || SEVERITY.info
  const Icon = s.icon

  return (
    <div className={`card status-rule ${s.bar} flex items-start gap-3 ${compact ? 'p-3' : 'p-4'}`}>
      <div className={`w-7 h-7 rounded-full ${s.bg} flex items-center justify-center shrink-0`}>
        <Icon size={14} className={s.text} />
      </div>
      <div>
        {!compact && <span className={`text-[10px] font-semibold uppercase tracking-wide ${s.text}`}>{s.tag}</span>}
        <p className="text-sm text-ink leading-snug">{message}</p>
      </div>
    </div>
  )
}
