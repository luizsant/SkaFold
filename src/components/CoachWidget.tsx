import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import { COACH_TIPS } from '../data/coachTips'

interface CoachWidgetProps {
  contextKey: string
}

export function CoachWidget({ contextKey }: CoachWidgetProps) {
  const tips = COACH_TIPS[contextKey] ?? COACH_TIPS['inicio:overview']
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(true)

  useEffect(() => {
    setIndex(0)
  }, [contextKey])

  const tip = tips[Math.min(index, tips.length - 1)]

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 max-w-[350px] pointer-events-none">
      {open && tip && (
        <div className="sk-coach-bubble rounded-2xl p-4 w-[330px] sm:w-[350px] pointer-events-auto">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="text-sm font-bold leading-snug" style={{ color: 'var(--accent)' }}>
              {tip.title}
            </h4>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Minimizar assistente"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed mb-2.5" style={{ color: 'var(--text-primary)' }}>
            {tip.body}
          </p>

          {(tip.good || tip.avoid) && (
            <ul className="space-y-1.5 text-xs mb-2.5">
              {tip.good && (
                <li className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <span className="font-semibold" style={{ color: 'var(--success)' }}>
                    • Bom:{' '}
                  </span>
                  <span className="italic">{tip.good}</span>
                </li>
              )}
              {tip.avoid && (
                <li className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <span className="font-semibold" style={{ color: 'var(--orange)' }}>
                    • Evite:{' '}
                  </span>
                  <span className="italic">{tip.avoid}</span>
                </li>
              )}
            </ul>
          )}

          {tip.extra && (
            <p className="text-[11px] leading-relaxed mb-3" style={{ color: 'var(--text-muted)' }}>
              {tip.extra}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="w-7 h-7 rounded-full flex items-center justify-center border disabled:opacity-35 cursor-pointer"
              style={{
                background: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
              aria-label="Dica anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              {index + 1} de {tips.length}
            </span>

            <button
              type="button"
              disabled={index >= tips.length - 1}
              onClick={() => setIndex((i) => Math.min(tips.length - 1, i + 1))}
              className="w-7 h-7 rounded-full flex items-center justify-center disabled:opacity-35 cursor-pointer"
              style={{
                background: 'var(--btn-primary-bg)',
                color: 'var(--accent-ink)',
              }}
              aria-label="Próxima dica"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="pointer-events-auto h-12 px-4 rounded-full flex items-center gap-2 font-semibold text-xs border shadow-lg cursor-pointer transition-transform hover:scale-[1.02]"
        style={{
          background: 'var(--bg-surface-elevated)',
          borderColor: 'var(--accent-border)',
          color: 'var(--text-primary)',
        }}
        title="Assistente contextual SkaFold"
      >
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Sparkles className="w-4 h-4" />
        </span>
        <span>{open ? 'Ocultar Coach' : 'Coach SkaFold'}</span>
      </button>
    </div>
  )
}
