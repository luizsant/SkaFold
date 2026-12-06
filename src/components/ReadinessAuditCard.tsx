import { ArrowUpRight, CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react'
import { PhaseId } from '../types/project'
import { ProjectHealthReport } from '../utils/healthEngine'

interface ReadinessAuditCardProps {
  health: ProjectHealthReport
  onJumpTo: (phase: PhaseId, step?: string) => void
  compact?: boolean
}

export function ReadinessAuditCard({ health, onJumpTo, compact = false }: ReadinessAuditCardProps) {
  const missing = health.readinessChecks.filter((c) => !c.passed)
  const passed = health.readinessChecks.filter((c) => c.passed)

  const scoreColor =
    health.readinessScore >= 85
      ? 'var(--success)'
      : health.readinessScore >= 60
        ? 'var(--orange)'
        : 'var(--danger)'

  return (
    <div className="sk-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center border shrink-0"
            style={{
              background: 'var(--bg-input)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <span className="text-xl font-extrabold leading-none" style={{ color: scoreColor }}>
              {health.readinessScore}
            </span>
            <span className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--text-muted)' }}>
              /100
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold">Score de Prontidão & Auditoria Anti-Alucinação</h3>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{
                  background: health.readinessScore >= 70 ? 'var(--accent-soft)' : 'var(--warn-soft)',
                  color: scoreColor,
                }}
              >
                {health.readinessGrade}
              </span>
            </div>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Avalia se o Prompt Inicial tem clareza, limites e critérios suficientes para o agente de IA construir certo de primeira sem inventar escopo.
            </p>
          </div>
        </div>
      </div>

      {/* 5 Pillars bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {health.pillarScores.map((p) => (
          <div key={p.pillar} className="sk-card-elevated p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold truncate">{p.pillar}</span>
              <span className="font-mono" style={{ color: 'var(--accent)' }}>
                {p.percent}%
              </span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-input)' }}>
              <div
                className="h-full rounded-full transition-all duration-300 sk-progress-fill"
                style={{ width: `${p.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Missing items (Actionable fixes) */}
      {missing.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--warn)' }}>
            <ShieldAlert className="w-4 h-4" />
            Pontos cegos detectados ({missing.length}) — corrija para Blindar o Prompt:
          </div>
          <div className="space-y-2">
            {(compact ? missing.slice(0, 5) : missing).map((item) => (
              <div
                key={item.id}
                className="rounded-xl px-3.5 py-2.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="space-y-0.5">
                  <div className="font-semibold flex items-center gap-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}>
                      +{item.weight} pts
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <div style={{ color: 'var(--text-muted)' }}>{item.advice}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpTo(item.targetPhase, item.targetStep)}
                  className="sk-btn-ghost text-xs py-1.5 px-3 shrink-0"
                >
                  Corrigir
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          className="rounded-xl p-4 border flex items-center gap-3 text-sm"
          style={{ background: 'var(--success-soft)', borderColor: 'var(--success-border)', color: 'var(--success)' }}
        >
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span className="font-semibold">
            100/100! Seu planejamento passou em todas as {passed.length} verificações anti-alucinação. Prompt pronto para decolar!
          </span>
        </div>
      )}

      {/* Passed summary */}
      {missing.length > 0 && passed.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {passed.map((item) => (
            <span
              key={item.id}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border"
              style={{
                background: 'var(--bg-surface-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <CheckCircle2 className="w-3 h-3" style={{ color: 'var(--success)' }} />
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
