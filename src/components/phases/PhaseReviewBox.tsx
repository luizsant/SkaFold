import { useState } from 'react'
import { ArrowRight, Check, CheckCircle2, Copy, FileText } from 'lucide-react'
import { DocKey, DocStatus, SkaFoldProject } from '../../types/project'
import { generatePhasePrompt } from '../../utils/promptGenerator'

interface PhaseReviewBoxProps {
  project: SkaFoldProject
  docKey: DocKey
  title: string
  nextPhaseLabel: string
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoNextPhase: () => void
}

export function PhaseReviewBox({
  project,
  docKey,
  title,
  nextPhaseLabel,
  onSetDocStatus,
  onGoNextPhase,
}: PhaseReviewBoxProps) {
  const [copied, setCopied] = useState(false)
  const promptText = generatePhasePrompt(project, docKey)
  const meta = project.docsMeta[docKey]
  const isApproved = meta.status === 'aprovado'

  const handleCopy = async () => {
    await navigator.clipboard.writeText(promptText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="sk-hero rounded-2xl p-6">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
              Revisão & Prompt da Fase
            </div>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Você pode copiar o prompt desta fase individualmente ou aprovar o documento e seguir até o Prompt Inicial Mestre.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold border"
              style={{
                background: isApproved ? 'var(--accent-soft)' : 'var(--warn-soft)',
                borderColor: isApproved ? 'var(--accent-border)' : 'transparent',
                color: isApproved ? 'var(--accent)' : 'var(--warn)',
              }}
            >
              {meta.status} · v{meta.version}
            </span>
          </div>
        </div>
      </div>

      <div className="sk-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h3 className="text-sm font-semibold">Prompt pronto para esta fase</h3>
          </div>
          <button type="button" onClick={handleCopy} className="sk-btn-ghost text-xs">
            {copied ? <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado!' : 'Copiar prompt da fase'}
          </button>
        </div>

        <pre
          className="rounded-xl p-4 text-xs leading-relaxed overflow-x-auto max-h-[360px] overflow-y-auto whitespace-pre-wrap border"
          style={{
            background: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {promptText}
        </pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => onSetDocStatus(docKey, isApproved ? 'rascunho' : 'aprovado')}
          className="sk-btn-ghost"
        >
          <CheckCircle2
            className="w-4 h-4"
            style={{ color: isApproved ? 'var(--accent)' : 'var(--text-muted)' }}
          />
          {isApproved ? 'Documento aprovado (voltar para rascunho)' : 'Aprovar este documento (v1.0)'}
        </button>

        <button
          type="button"
          onClick={() => {
            if (!isApproved) onSetDocStatus(docKey, 'aprovado')
            onGoNextPhase()
          }}
          className="sk-btn-primary"
        >
          {isApproved ? `Ir para ${nextPhaseLabel}` : `Aprovar e ir para ${nextPhaseLabel}`}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
