import { useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  BookmarkPlus,
  CheckCircle2,
  Download,
  FileArchive,
  GitCompare,
  Plus,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import { createId } from '../data/presets'
import { CheckpointItem, DocKey, DocStatus, PhaseId, Priority, SkaFoldProject, WorkStatus } from '../types/project'
import { captureSnapshot, diffSnapshots } from '../utils/checkpointDiff'
import { ProjectHealthReport } from '../utils/healthEngine'
import { exportProjectJson, exportProjectZip } from '../utils/promptGenerator'
import { DiagramsSuite } from './DiagramsSuite'
import { ReadinessAuditCard } from './ReadinessAuditCard'

interface ProjectDashboardProps {
  project: SkaFoldProject
  health: ProjectHealthReport
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onOpenPhase: (phase: PhaseId, step?: string) => void
}

const DOC_CARDS: { key: DocKey; label: string; phase: PhaseId }[] = [
  { key: 'brd', label: 'BRD · Contexto', phase: 'porque' },
  { key: 'prd', label: 'PRD · Produto', phase: 'oque' },
  { key: 'constituicao', label: 'Diretrizes', phase: 'regras' },
  { key: 'trd', label: 'TRD · Arquitetura', phase: 'como' },
  { key: 'design', label: 'UI · Visual & Logo', phase: 'visual' },
]

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Ainda não registrado'
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function relativeMinutes(iso: string): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000))
  if (diffMin === 0) return 'Sincronizado agora'
  if (diffMin === 1) return 'Sincronizado há 1 min'
  if (diffMin < 60) return `Sincronizado há ${diffMin} min`
  const h = Math.floor(diffMin / 60)
  return `Sincronizado há ${h}h`
}

function nextWorkStatus(cur: WorkStatus): WorkStatus {
  if (cur === 'pendente') return 'em_andamento'
  if (cur === 'em_andamento') return 'concluido'
  return 'pendente'
}

export function ProjectDashboard({
  project,
  health,
  onUpdateProject,
  onSetDocStatus,
  onOpenPhase,
}: ProjectDashboardProps) {
  const [newCorrection, setNewCorrection] = useState('')
  const [newCorrectionSeverity, setNewCorrectionSeverity] = useState<Priority>('Média')
  const [newCheckpointLabel, setNewCheckpointLabel] = useState('')
  const [expandedDiffId, setExpandedDiffId] = useState<string | null>(null)

  const handleAddCorrection = () => {
    if (!newCorrection.trim()) return
    onUpdateProject((p) => ({
      ...p,
      corrections: [
        {
          id: createId('cor'),
          title: newCorrection.trim(),
          severity: newCorrectionSeverity,
          area: 'Planejamento',
          resolved: false,
          createdAt: new Date().toISOString(),
        },
        ...p.corrections,
      ],
    }))
    setNewCorrection('')
  }

  const handleAddCheckpoint = () => {
    const label = newCheckpointLabel.trim() || `Checkpoint ${project.checkpoints.length + 1}`
    onUpdateProject((p) => ({
      ...p,
      checkpoints: [
        {
          id: createId('chk'),
          label,
          notes: health.currentPhaseSummary,
          createdAt: new Date().toISOString(),
          snapshotSummary: `${health.approvedDocs}/5 docs · ${health.deliveredRequirements}/${health.totalRequirements} RFs · ${health.completedFeatures}/${health.totalFeatures} features · ${p.trd.adrs.length} ADRs · Score ${health.readinessScore}/100`,
          snapshot: captureSnapshot(p),
        },
        ...p.checkpoints,
      ],
    }))
    setNewCheckpointLabel('')
  }

  const handleRestoreCheckpoint = (chk: CheckpointItem) => {
    if (!chk.snapshot) return
    if (
      !window.confirm(
        `Restaurar o projeto para o checkpoint "${chk.label}"? Um checkpoint automático de segurança do estado atual será criado antes.`
      )
    ) {
      return
    }
    const targetSnap = chk.snapshot
    onUpdateProject((p) => {
      const safetyCheckpoint: CheckpointItem = {
        id: createId('chk'),
        label: `Backup automático antes de restaurar "${chk.label}"`,
        notes: 'Salvo automaticamente pelo SkaFold',
        createdAt: new Date().toISOString(),
        snapshotSummary: `${health.approvedDocs}/5 docs · Score ${health.readinessScore}/100`,
        snapshot: captureSnapshot(p),
      }
      return {
        ...p,
        docsMeta: JSON.parse(JSON.stringify(targetSnap.docsMeta)),
        brd: JSON.parse(JSON.stringify(targetSnap.brd)),
        prd: JSON.parse(JSON.stringify(targetSnap.prd)),
        constituicao: JSON.parse(JSON.stringify(targetSnap.constituicao)),
        trd: JSON.parse(JSON.stringify(targetSnap.trd)),
        design: JSON.parse(JSON.stringify(targetSnap.design)),
        construcao: JSON.parse(JSON.stringify(targetSnap.construcao)),
        checkpoints: [safetyCheckpoint, ...p.checkpoints],
      }
    })
    setExpandedDiffId(null)
  }

  const healthColor =
    health.chainStatus === 'OK'
      ? 'var(--success)'
      : health.chainStatus === 'Atenção'
        ? 'var(--orange)'
        : 'var(--danger)'

  const currentSnapshot = captureSnapshot(project)

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="sk-hero rounded-2xl p-6 sm:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-5">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
            >
              <BarChart3 className="w-9 h-9" style={{ color: 'var(--accent)' }} />
            </div>

            <div className="space-y-2.5 min-w-0">
              <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                CENTRAL DO PROJETO
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight truncate">{project.name}</h1>
              <div className="flex flex-wrap gap-2">
                <span
                  className="px-3 py-1 rounded-full text-xs border"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  <strong style={{ color: 'var(--accent)' }}>Atualizado em</strong> {formatDateTime(project.updatedAt)}
                </span>
                <span
                  className="px-3 py-1 rounded-full text-xs border"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {relativeMinutes(project.updatedAt)}
                </span>
                <span
                  className="px-3 py-1 rounded-full text-xs border font-mono"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  Prontidão {health.readinessScore}/100
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button type="button" onClick={() => onOpenPhase('construcao')} className="sk-btn-primary">
              <Rocket className="w-4 h-4" />
              Gerar Prompt Inicial
            </button>
            <button
              type="button"
              onClick={async () => {
                await exportProjectZip(project)
                onUpdateProject((p) => ({ ...p, lastBackupAt: new Date().toISOString() }))
              }}
              className="sk-btn-ghost"
            >
              <FileArchive className="w-4 h-4" />
              ZIP Agent-Ready
            </button>
          </div>
        </div>
      </div>

      {/* Current Phase Status Strip */}
      <div className="sk-card px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <strong style={{ color: 'var(--text-primary)' }}>Fase atual:</strong> {health.currentPhaseSummary}
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="sk-card p-4 sm:p-5 space-y-2">
          <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Documentos aprovados
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold">
            <span style={{ color: 'var(--success)' }}>{health.approvedDocs}</span>{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--text-muted)' }}>
              de {health.totalDocs}
            </span>
          </div>
        </div>

        <div className="sk-card p-4 sm:p-5 space-y-2">
          <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Requisitos entregues
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold">
            <span style={{ color: 'var(--accent)' }}>{health.deliveredRequirements}</span>{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--text-muted)' }}>
              de {health.totalRequirements}
            </span>
          </div>
        </div>

        <div className="sk-card p-4 sm:p-5 space-y-2">
          <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Features concluídas
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold">
            <span style={{ color: 'var(--orange)' }}>{health.completedFeatures}</span>{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--text-muted)' }}>
              de {health.totalFeatures}
            </span>
          </div>
        </div>

        <div className="sk-card p-4 sm:p-5 space-y-2">
          <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Integridade do Spec
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold" style={{ color: healthColor }}>
            {health.chainStatus}
          </div>
        </div>

        <div className="sk-card p-4 sm:p-5 space-y-2 col-span-2 sm:col-span-1">
          <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Correções abertas
          </div>
          <div
            className="text-2xl sm:text-3xl font-extrabold"
            style={{ color: health.openCorrections > 0 ? 'var(--orange)' : 'var(--success)' }}
          >
            {health.openCorrections}
          </div>
        </div>
      </div>

      {/* Documentos (5 cards) */}
      <div className="sk-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Especificações do Projeto</h2>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Clique em qualquer especificação para editar na trilha
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {DOC_CARDS.map((d) => {
            const meta = project.docsMeta[d.key]
            const statusBg =
              meta.status === 'aprovado'
                ? 'var(--success-soft)'
                : meta.status === 'pendente'
                  ? 'var(--orange-soft)'
                  : 'var(--accent-soft)'
            const statusColor =
              meta.status === 'aprovado'
                ? 'var(--success)'
                : meta.status === 'pendente'
                  ? 'var(--orange)'
                  : 'var(--accent)'

            return (
              <div
                key={d.key}
                className="sk-card-elevated p-4 flex flex-col justify-between gap-3 transition-colors hover:border-[var(--border-strong)]"
              >
                <button
                  type="button"
                  onClick={() => onOpenPhase(d.phase)}
                  className="text-left space-y-2 cursor-pointer"
                >
                  <div className="font-bold text-base">{d.label}</div>
                  <div>
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      style={{ background: statusBg, color: statusColor }}
                    >
                      {meta.status}
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {d.key === 'design' && meta.status === 'pendente' && !project.design.letAgentDecide
                      ? 'aguardando definição visual'
                      : `versão ${meta.version}`}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSetDocStatus(
                      d.key,
                      meta.status === 'aprovado' ? 'rascunho' : 'aprovado'
                    )
                  }
                  className="text-[11px] font-medium text-left pt-2 border-t cursor-pointer hover:underline"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent)' }}
                >
                  {meta.status === 'aprovado' ? 'Reabrir rascunho' : 'Marcar como aprovado'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Readiness Audit */}
      <ReadinessAuditCard health={health} onJumpTo={onOpenPhase} />

      {/* Live Mermaid Diagrams */}
      <DiagramsSuite project={project} />

      {/* Requisitos funcionais */}
      <div className="sk-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Requisitos funcionais</h2>
          <button type="button" onClick={() => onOpenPhase('oque', '2.3')} className="sk-btn-ghost text-xs">
            Editar no PRD
          </button>
        </div>

        {project.prd.requirements.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Ainda não há requisitos mapeados. Cadastre-os na etapa Produto (PRD).
          </p>
        ) : (
          <div className="space-y-2.5">
            {project.prd.requirements.map((rf) => (
              <div
                key={rf.id}
                className="sk-card-elevated px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      {rf.code}
                    </span>
                    <span className="text-sm font-semibold">{rf.title || 'Sem título'}</span>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}
                    >
                      {rf.priority}
                    </span>
                  </div>
                  {rf.acceptanceCriteria && (
                    <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                      Aceite: {rf.acceptanceCriteria}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject((p) => ({
                      ...p,
                      prd: {
                        ...p.prd,
                        requirements: p.prd.requirements.map((r) =>
                          r.id === rf.id ? { ...r, status: nextWorkStatus(r.status) } : r
                        ),
                      },
                    }))
                  }
                  className="px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer shrink-0"
                  style={{
                    background:
                      rf.status === 'concluido'
                        ? 'var(--accent-soft)'
                        : rf.status === 'em_andamento'
                          ? 'var(--warn-soft)'
                          : 'var(--bg-surface)',
                    borderColor: rf.status === 'concluido' ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color:
                      rf.status === 'concluido'
                        ? 'var(--accent)'
                        : rf.status === 'em_andamento'
                          ? 'var(--warn)'
                          : 'var(--text-secondary)',
                  }}
                >
                  {rf.status === 'concluido'
                    ? 'entregue'
                    : rf.status === 'em_andamento'
                      ? 'em andamento'
                      : 'pendente'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Features */}
      <div className="sk-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Features</h2>
          <button type="button" onClick={() => onOpenPhase('oque', '2.4')} className="sk-btn-ghost text-xs">
            Gerenciar Features
          </button>
        </div>

        {project.prd.features.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Nenhuma feature criada ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {project.prd.features.map((feat) => (
              <div key={feat.id} className="sk-card-elevated p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      {feat.code} · {feat.release}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: {
                            ...p.prd,
                            features: p.prd.features.map((f) =>
                              f.id === feat.id ? { ...f, status: nextWorkStatus(f.status) } : f
                            ),
                          },
                        }))
                      }
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer"
                      style={{
                        background:
                          feat.status === 'concluido'
                            ? 'var(--accent-soft)'
                            : feat.status === 'em_andamento'
                              ? 'var(--warn-soft)'
                              : 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color:
                          feat.status === 'concluido'
                            ? 'var(--accent)'
                            : feat.status === 'em_andamento'
                              ? 'var(--warn)'
                              : 'var(--text-secondary)',
                      }}
                    >
                      {feat.status === 'concluido'
                        ? 'concluída'
                        : feat.status === 'em_andamento'
                          ? 'em andamento'
                          : 'pendente'}
                    </button>
                  </div>
                  <div className="text-sm font-bold">{feat.name || 'Sem nome'}</div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {feat.description || 'Sem descrição.'}
                  </p>
                </div>
                {feat.linkedRfCodes && (
                  <div className="text-[11px] font-mono pt-2 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                    RFs: {feat.linkedRfCodes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Integridade do Spec + Pendências */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="sk-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            {health.issues.length === 0 ? (
              <ShieldCheck className="w-5 h-5" style={{ color: 'var(--success)' }} />
            ) : (
              <AlertTriangle className="w-5 h-5" style={{ color: healthColor }} />
            )}
            <h2 className="text-lg font-bold">Integridade do Spec</h2>
          </div>

          {health.issues.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Tudo consistente: nenhuma divergência encontrada entre BRD, PRD, Diretrizes e TRD.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {health.issues.map((issue) => (
                <li
                  key={issue.id}
                  className="rounded-xl p-3.5 border text-xs space-y-1.5"
                  style={{
                    background: issue.level === 'error' ? 'var(--danger-soft)' : 'var(--warn-soft)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span style={{ color: issue.level === 'error' ? 'var(--danger)' : 'var(--warn)' }}>
                      {issue.area}
                    </span>
                    <span className="uppercase text-[10px]">{issue.level === 'error' ? 'Erro' : 'Aviso'}</span>
                  </div>
                  <div style={{ color: 'var(--text-primary)' }}>{issue.message}</div>
                  <div className="flex items-center justify-between gap-2">
                    <span style={{ color: 'var(--text-secondary)' }}>{issue.actionHint}</span>
                    {issue.targetPhase && (
                      <button
                        type="button"
                        onClick={() => onOpenPhase(issue.targetPhase!, issue.targetStep)}
                        className="underline font-semibold shrink-0 cursor-pointer"
                        style={{ color: 'var(--accent)' }}
                      >
                        Abrir
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sk-card p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold">Pendências</h2>

          <div className="divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold">Última manutenção</div>
                <div style={{ color: 'var(--text-muted)' }}>{formatDateTime(project.lastMaintenanceAt)}</div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateProject((p) => ({ ...p, lastMaintenanceAt: new Date().toISOString() }))}
                className="sk-btn-ghost text-xs py-1.5 px-3"
              >
                <Wrench className="w-3.5 h-3.5" />
                Registrar agora
              </button>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold">Última cópia de segurança</div>
                <div style={{ color: 'var(--text-muted)' }}>{formatDateTime(project.lastBackupAt)}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportProjectJson(project)
                  onUpdateProject((p) => ({ ...p, lastBackupAt: new Date().toISOString() }))
                }}
                className="sk-btn-ghost text-xs py-1.5 px-3"
              >
                <Download className="w-3.5 h-3.5" />
                Fazer backup
              </button>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Correções & Ajustes abertos
            </div>
            <div className="flex gap-2">
              <input
                className="sk-input text-xs py-2"
                value={newCorrection}
                onChange={(e) => setNewCorrection(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCorrection()}
                placeholder="Registrar correção ou pendência..."
              />
              <select
                className="sk-input text-xs py-2 w-24 shrink-0"
                value={newCorrectionSeverity}
                onChange={(e) => setNewCorrectionSeverity(e.target.value as Priority)}
              >
                <option value="Alta">Alta</option>
                <option value="Média">Média</option>
                <option value="Baixa">Baixa</option>
              </select>
              <button type="button" onClick={handleAddCorrection} className="sk-btn-ghost px-3 py-2 shrink-0">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {project.corrections.length > 0 && (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                {project.corrections.map((cor) => (
                  <li
                    key={cor.id}
                    className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl border"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          corrections: p.corrections.map((c) =>
                            c.id === cor.id ? { ...c, resolved: !c.resolved } : c
                          ),
                        }))
                      }
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        style={{ color: cor.resolved ? 'var(--accent)' : 'var(--text-muted)' }}
                      />
                      <span className={cor.resolved ? 'line-through opacity-60' : ''}>{cor.title}</span>
                    </button>
                    <span className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                      {cor.severity}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Decisões técnicas (ADRs) + Checkpoints with Diff & Restore */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="sk-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Decisões técnicas (ADRs)</h2>
            <button type="button" onClick={() => onOpenPhase('como', '4.6')} className="sk-btn-ghost text-xs">
              Editar no TRD
            </button>
          </div>

          {project.trd.adrs.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Nenhuma decisão técnica registrada ainda. Adicione ADRs na Fase 4 (Como / TRD).
            </p>
          ) : (
            <div className="space-y-2.5">
              {project.trd.adrs.map((adr) => (
                <div key={adr.id} className="sk-card-elevated p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      <span className="font-mono mr-2" style={{ color: 'var(--accent)' }}>
                        {adr.code}
                      </span>
                      {adr.title || 'Sem título'}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {adr.status}
                    </span>
                  </div>
                  {adr.decision && (
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {adr.decision}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sk-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Checkpoints & Diff</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Salve retratos completos, compare mudanças e restaure versões com 1 clique.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              className="sk-input text-xs py-2"
              value={newCheckpointLabel}
              onChange={(e) => setNewCheckpointLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCheckpoint()}
              placeholder="Ex.: Antes de mudar escopo / v1.0..."
            />
            <button type="button" onClick={handleAddCheckpoint} className="sk-btn-ghost text-xs shrink-0">
              <BookmarkPlus className="w-4 h-4" />
              Salvar retrato
            </button>
          </div>

          {project.checkpoints.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Nenhum checkpoint salvo ainda. Salve retratos do planejamento em marcos importantes.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {project.checkpoints.map((chk) => {
                const isExpanded = expandedDiffId === chk.id
                const diffs = isExpanded && chk.snapshot ? diffSnapshots(chk.snapshot, currentSnapshot) : []

                return (
                  <li key={chk.id} className="sk-card-elevated p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold">{chk.label}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{formatDateTime(chk.createdAt)}</span>
                    </div>
                    <div className="text-[11px] font-mono" style={{ color: 'var(--accent)' }}>
                      {chk.snapshotSummary}
                    </div>

                    {chk.snapshot ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setExpandedDiffId(isExpanded ? null : chk.id)}
                          className="sk-btn-ghost text-[11px] py-1 px-2.5"
                        >
                          <GitCompare className="w-3 h-3" />
                          {isExpanded ? 'Ocultar Diff' : 'Ver Diff vs atual'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRestoreCheckpoint(chk)}
                          className="sk-btn-ghost text-[11px] py-1 px-2.5"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restaurar
                        </button>
                      </div>
                    ) : (
                      <div className="text-[11px] italic" style={{ color: 'var(--text-muted)' }}>
                        Marco histórico (sem snapshot para diff)
                      </div>
                    )}

                    {isExpanded && chk.snapshot && (
                      <div
                        className="rounded-xl p-3 border text-xs space-y-1.5 mt-2"
                        style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="font-semibold text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          Diferenças desde este checkpoint até o estado atual:
                        </div>
                        {diffs.length === 0 ? (
                          <div style={{ color: 'var(--text-muted)' }}>
                            Nenhuma alteração detectada desde este checkpoint.
                          </div>
                        ) : (
                          <ul className="space-y-1 max-h-48 overflow-y-auto">
                            {diffs.map((d, i) => (
                              <li key={`${d.area}-${i}`} className="flex items-start gap-2 text-[11px]">
                                <span
                                  className="font-mono font-bold px-1.5 rounded shrink-0"
                                  style={{
                                    background:
                                      d.type === 'added'
                                        ? 'var(--accent-soft)'
                                        : d.type === 'removed'
                                          ? 'var(--danger-soft)'
                                          : 'var(--warn-soft)',
                                    color:
                                      d.type === 'added'
                                        ? 'var(--accent)'
                                        : d.type === 'removed'
                                          ? 'var(--danger)'
                                          : 'var(--warn)',
                                  }}
                                >
                                  {d.type === 'added' ? '+' : d.type === 'removed' ? '−' : '~'}
                                </span>
                                <span>
                                  <strong style={{ color: 'var(--text-secondary)' }}>[{d.area}]</strong> {d.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
