import React, { useState } from 'react'
import { Plus, Trash2, Info } from 'lucide-react'

interface FieldProps {
  label: string
  hint?: string
  children: React.ReactNode
}

export function Field({ label, hint, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </label>
        {hint && (
          <span
            title={hint}
            className="inline-flex items-center justify-center rounded-full p-0.5 cursor-help"
            style={{ color: 'var(--text-muted)' }}
          >
            <Info className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
      {hint && (
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {hint}
        </p>
      )}
      {children}
    </div>
  )
}

interface StringListEditorProps {
  label: string
  hint?: string
  items: string[]
  placeholder: string
  onChange: (items: string[]) => void
  tone?: 'default' | 'positive' | 'negative'
}

export function StringListEditor({
  label,
  hint,
  items,
  placeholder,
  onChange,
  tone = 'default',
}: StringListEditorProps) {
  const [draft, setDraft] = useState('')

  const handleAdd = () => {
    const trimmed = draft.trim()
    if (!trimmed) return
    onChange([...items, trimmed])
    setDraft('')
  }

  const badgeBg =
    tone === 'positive'
      ? 'var(--success-soft)'
      : tone === 'negative'
        ? 'var(--danger-soft)'
        : 'var(--bg-surface-elevated)'
  const badgeColor =
    tone === 'positive'
      ? 'var(--success)'
      : tone === 'negative'
        ? 'var(--danger)'
        : 'var(--text-secondary)'

  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-2">
        <input
          className="sk-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAdd()
            }
          }}
          placeholder={placeholder}
        />
        <button type="button" onClick={handleAdd} className="sk-btn-ghost shrink-0">
          <Plus className="w-4 h-4" />
          Adicionar
        </button>
      </div>

      {items.length > 0 && (
        <ul className="space-y-2 pt-1">
          {items.map((item, idx) => (
            <li
              key={`${item}-${idx}`}
              className="flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm border"
              style={{
                background: badgeBg,
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="leading-relaxed">
                <span className="font-mono text-xs mr-2 opacity-75" style={{ color: badgeColor }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item}
              </span>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="p-1 rounded-lg hover:opacity-80 shrink-0 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Remover item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  )
}

interface StepHeaderCardProps {
  badge: string
  stepNumber: string
  title: string
  subtitle: string
}

export function StepHeaderCard({ badge, stepNumber, title, subtitle }: StepHeaderCardProps) {
  return (
    <div className="sk-hero rounded-2xl p-6 mb-6">
      <div className="relative z-10 flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shrink-0 border"
          style={{
            background: 'var(--bg-input)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent)',
          }}
        >
          {stepNumber}
        </div>
        <div className="min-w-0">
          <div
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: 'var(--accent)' }}
          >
            {badge}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h2>
          <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  )
}
