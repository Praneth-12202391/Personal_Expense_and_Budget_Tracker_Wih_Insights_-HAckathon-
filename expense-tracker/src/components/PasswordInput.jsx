import { useState } from 'react'
import { Eye, EyeOff, Check, X } from 'lucide-react'

const MASK_STYLES = [
  { id: 'dots', label: '● Dots', fontStyle: 'disc' },
  { id: 'stars', label: '★ Stars', fontStyle: 'star' },
  { id: 'diamonds', label: '◆ Diamonds', fontStyle: 'diamond' },
  { id: 'squares', label: '■ Squares', fontStyle: 'square' }
]

export default function PasswordInput({
  id = 'password',
  label = 'Password',
  value = '',
  onChange,
  autoComplete = 'current-password',
  error,
  showRequirements = true,
  placeholder = '••••••••'
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [maskStyle, setMaskStyle] = useState('dots')

  const checks = {
    length: value.length >= 8,
    lowercase: /[a-z]/.test(value),
    uppercase: /[A-Z]/.test(value),
    number: /[0-9]/.test(value),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
  }

  // Generate masked visual string when hidden according to chosen mask character
  const renderMaskedValue = () => {
    if (showPassword || !value) return value
    switch (maskStyle) {
      case 'stars':
        return '★'.repeat(value.length)
      case 'diamonds':
        return '◆'.repeat(value.length)
      case 'squares':
        return '■'.repeat(value.length)
      default:
        return '●'.repeat(value.length)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="label !mb-0" htmlFor={id}>
          {label}
        </label>
        <div className="flex items-center gap-1 text-[11px] text-ink-muted">
          <span>Mask:</span>
          {MASK_STYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => setMaskStyle(style.id)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                maskStyle === style.id ? 'bg-brand text-white font-bold' : 'bg-bg text-ink-muted hover:bg-line'
              }`}

            >
              {style.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          className="input pr-10 tracking-wider font-mono text-sm"
          value={showPassword ? value : value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink-muted transition-colors"
          onClick={() => setShowPassword((s) => !s)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      {error && <p className="field-error">{error}</p>}

      {showRequirements && (
        <div className="mt-2 p-2.5 bg-bg/80 border border-line/80 rounded-md text-xs space-y-1.5">
          <div className="font-medium text-ink-muted text-[11px] uppercase tracking-wider">Required Password Characters:</div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
            <RequirementItem met={checks.length} label="Min 8 characters" />
            <RequirementItem met={checks.uppercase} label="Uppercase (A-Z)" />
            <RequirementItem met={checks.lowercase} label="Lowercase (a-z)" />
            <RequirementItem met={checks.number} label="Number (0-9)" />
            <RequirementItem met={checks.special} label="Special (!@#$%...)" />
          </div>
        </div>
      )}
    </div>
  )
}

function RequirementItem({ met, label }) {
  return (
    <div className={`flex items-center gap-1.5 transition-colors ${met ? 'text-success font-medium' : 'text-ink-faint'}`}>
      {met ? <Check size={12} className="text-success stroke-[2.5]" /> : <X size={12} className="text-ink-faint stroke-[2]" />}
      <span>{label}</span>
    </div>
  )
}
