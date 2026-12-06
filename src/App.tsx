import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Bot,
  Check,
  LayoutDashboard,
  Layers,
  Lock,
  Monitor,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react'
import { AiCompletionSummary, AiStudioModal } from './components/AiStudioModal'
import { CoachWidget } from './components/CoachWidget'
import { ProjectDashboard } from './components/ProjectDashboard'
import { ToastBanner, ToastNotice } from './components/ToastBanner'
import { PhaseComo } from './components/phases/PhaseComo'
import { PhaseConstrucao } from './components/phases/PhaseConstrucao'
import { PhaseInicio } from './components/phases/PhaseInicio'
import { PhaseOque } from './components/phases/PhaseOque'
import { PhasePorque } from './components/phases/PhasePorque'
import { PhaseRegras } from './components/phases/PhaseRegras'
import { PhaseVisual } from './components/phases/PhaseVisual'
import { useProjectsStore } from './hooks/useProjectsStore'
import { AppView, PhaseId } from './types/project'
import { AiAction } from './utils/aiAssistant'
import { evaluateProjectHealth } from './utils/healthEngine'

export function App() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    updateProject,
    setDocStatus,
    createNewProject,
    loadPreset,
    importProjectJson,
    deleteProject,
    themeMode,
    cycleTheme,
  } = useProjectsStore()

  const [view, setView] = useState<AppView>('planejamento')
  const [phase, setPhase] = useState<PhaseId>('inicio')
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [aiModalAction, setAiModalAction] = useState<AiAction>('full_plan')
  const [toast, setToast] = useState<ToastNotice | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const [stepByPhase, setStepByPhase] = useState<Record<PhaseId, string>>({
    inicio: 'overview',
    porque: 'intro',
    oque: 'intro',
    regras: 'intro',
    como: 'intro',
    visual: 'intro',
    construcao: 'main',
  })

  const health = useMemo(() => evaluateProjectHealth(activeProject), [activeProject])

  const openPhase = useCallback((nextPhase: PhaseId, step?: string) => {
    setView('planejamento')
    setPhase(nextPhase)
    if (step) {
      setStepByPhase((prev) => ({ ...prev, [nextPhase]: step }))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>, durationMs = 7000) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current)
    }
    setToast({ ...notice, id: Date.now() })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
      toastTimerRef.current = null
    }, durationMs)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const openAiStudio = useCallback((initialAction: AiAction = 'full_plan') => {
    setAiModalAction(initialAction)
    setAiModalOpen(true)
  }, [])

  const handleAiCompleted = useCallback(
    (summary: AiCompletionSummary) => {
      showToast(
        {
          title: summary.title,
          detail: summary.detail,
          actionLabel: summary.action === 'audit_plan' ? undefined : 'Abrir Prompt Inicial',
          onAction:
            summary.action === 'audit_plan'
              ? undefined
              : () => {
                  setAiModalOpen(false)
                  openPhase('construcao')
                },
        },
        9000
      )
    },
    [openPhase, showToast]
  )

  const coachContextKey = useMemo(() => {
    if (view === 'painel') return 'painel:main'
    if (phase === 'inicio') return 'inicio:overview'
    if (phase === 'construcao') return 'construcao:main'
    return `${phase}:${stepByPhase[phase]}`
  }, [view, phase, stepByPhase])

  const themeLabel = themeMode === 'auto' ? 'Automático' : themeMode === 'dark' ? 'Escuro' : 'Claro'
  const ThemeIcon = themeMode === 'auto' ? Monitor : themeMode === 'dark' ? Moon : Sun

  const navItems: {
    id: PhaseId
    label: string
    badge?: string
    done?: boolean
    locked?: boolean
  }[] = [
    { id: 'inicio', label: 'Início' },
    {
      id: 'porque',
      label: '1 · Contexto',
      badge: `${health.phaseProgress.porque.completed}/${health.phaseProgress.porque.total}`,
      done: health.phaseProgress.porque.isDone,
    },
    {
      id: 'oque',
      label: '2 · Produto',
      badge: `${health.phaseProgress.oque.completed}/${health.phaseProgress.oque.total}`,
      done: health.phaseProgress.oque.isDone,
      locked: health.phaseProgress.porque.completed === 0 && health.phaseProgress.oque.completed === 0,
    },
    {
      id: 'regras',
      label: '3 · Diretrizes',
      badge: `${health.phaseProgress.regras.completed}/${health.phaseProgress.regras.total}`,
      done: health.phaseProgress.regras.isDone,
      locked: health.phaseProgress.oque.completed === 0 && health.phaseProgress.regras.completed === 0,
    },
    {
      id: 'como',
      label: '4 · Arquitetura',
      badge: `${health.phaseProgress.como.completed}/${health.phaseProgress.como.total}`,
      done: health.phaseProgress.como.isDone,
      locked: health.phaseProgress.regras.completed === 0 && health.phaseProgress.como.completed === 0,
    },
    {
      id: 'visual',
      label: '5 · Visual & Logo',
      badge: activeProject.design.letAgentDecide
        ? 'IA'
        : `${health.phaseProgress.visual.completed}/${health.phaseProgress.visual.total}`,
      done: health.phaseProgress.visual.isDone,
    },
    {
      id: 'construcao',
      label: '6 · Build & Prompt',
      badge: 'Prompt',
      done: health.phaseProgress.construcao.isDone,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ background: 'color-mix(in srgb, var(--bg-page) 88%, transparent)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Project Switcher */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => openPhase('inicio')}
              className="flex items-center gap-2 font-bold text-sm cursor-pointer shrink-0"
            >
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center border"
                style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
              >
                <Layers className="w-4 h-4" />
              </span>
              <span>SkaFold</span>
            </button>

            <span style={{ color: 'var(--border-strong)' }}>/</span>

            <div className="flex items-center gap-1.5 min-w-0">
              <select
                aria-label="Selecionar projeto"
                className="bg-transparent text-xs sm:text-sm font-semibold px-2 py-1 rounded-lg border cursor-pointer max-w-[160px] truncate"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                value={activeProject.id}
                onChange={(e) => setActiveProjectId(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id} style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                    {p.name}
                  </option>
                ))}
              </select>
              {projects.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Remover o projeto "${activeProject.name}"?`)) {
                      deleteProject(activeProject.id)
                    }
                  }}
                  className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                  title="Excluir projeto atual"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* View Switcher + Theme */}
          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-xl p-0.5 border"
              style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <button
                type="button"
                onClick={() => setView('planejamento')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  background: view === 'planejamento' ? 'var(--accent-soft)' : 'transparent',
                  color: view === 'planejamento' ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                Planejamento
              </button>
              <button
                type="button"
                onClick={() => setView('painel')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  background: view === 'painel' ? 'var(--accent-soft)' : 'transparent',
                  color: view === 'painel' ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Central
                <span
                  className="text-[10px] font-mono px-1.5 py-0.2 rounded-full"
                  style={{ background: 'var(--bg-input)', color: 'var(--accent)' }}
                >
                  {health.approvedDocs}/5
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => openAiStudio('full_plan')}
              className="sk-btn-ghost text-xs py-1.5 px-3"
              style={{ borderColor: 'var(--orange-border)' }}
              title="Assistente IA (BYOK / Ollama Local)"
            >
              <Bot className="w-3.5 h-3.5" style={{ color: 'var(--orange)' }} />
              <span className="hidden md:inline">Assistente IA</span>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              className="sk-btn-ghost text-xs py-1.5 px-3"
              title="Alternar tema (Automático / Escuro / Claro)"
            >
              <ThemeIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{themeLabel}</span>
            </button>
          </div>
        </div>

        {/* Phase Tabs Row (when in Planejamento view) */}
        {view === 'planejamento' && (
          <div className="max-w-6xl mx-auto px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const active = phase === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openPhase(item.id)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    background: active ? 'var(--bg-surface-elevated)' : 'transparent',
                    borderColor: active ? 'var(--border-strong)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <span>{item.label}</span>
                  {item.done ? (
                    <span
                      className="w-4 h-4 rounded-full inline-flex items-center justify-center"
                      style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  ) : item.locked ? (
                    <span className="opacity-60" title="Você pode abrir a qualquer momento, mas recomenda-se concluir a fase anterior">
                      <Lock className="w-3 h-3" />
                    </span>
                  ) : item.badge ? (
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[10px] font-mono"
                      style={{ background: 'var(--bg-surface-elevated)', color: 'var(--text-muted)' }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-7 pb-24">
        {view === 'painel' ? (
          <ProjectDashboard
            project={activeProject}
            health={health}
            onUpdateProject={updateProject}
            onSetDocStatus={setDocStatus}
            onOpenPhase={(p, step) => openPhase(p, step)}
          />
        ) : (
          <>
            {phase === 'inicio' && (
              <PhaseInicio
                project={activeProject}
                onUpdateProject={updateProject}
                onGoPhase={(p) => openPhase(p)}
                onOpenDashboard={() => setView('painel')}
                onOpenAiStudio={() => openAiStudio('full_plan')}
                onLoadPreset={(preset) => {
                  loadPreset(preset)
                  openPhase('inicio')
                }}
                onCreateNew={(name) => {
                  createNewProject(name)
                  openPhase('porque', 'intro')
                }}
                onImportJson={importProjectJson}
              />
            )}

            {phase === 'porque' && (
              <PhasePorque
                project={activeProject}
                step={stepByPhase.porque}
                onStepChange={(s) => setStepByPhase((prev) => ({ ...prev, porque: s }))}
                onUpdateProject={updateProject}
                onSetDocStatus={setDocStatus}
                onGoBackInicio={() => openPhase('inicio')}
                onGoNextPhase={() => openPhase('oque', 'intro')}
              />
            )}

            {phase === 'oque' && (
              <PhaseOque
                project={activeProject}
                step={stepByPhase.oque}
                onStepChange={(s) => setStepByPhase((prev) => ({ ...prev, oque: s }))}
                onUpdateProject={updateProject}
                onSetDocStatus={setDocStatus}
                onGoPrevPhase={() => openPhase('porque', 'revisao')}
                onGoNextPhase={() => openPhase('regras', 'intro')}
              />
            )}

            {phase === 'regras' && (
              <PhaseRegras
                project={activeProject}
                step={stepByPhase.regras}
                onStepChange={(s) => setStepByPhase((prev) => ({ ...prev, regras: s }))}
                onUpdateProject={updateProject}
                onSetDocStatus={setDocStatus}
                onGoPrevPhase={() => openPhase('oque', 'revisao')}
                onGoNextPhase={() => openPhase('como', 'intro')}
              />
            )}

            {phase === 'como' && (
              <PhaseComo
                project={activeProject}
                step={stepByPhase.como}
                onStepChange={(s) => setStepByPhase((prev) => ({ ...prev, como: s }))}
                onUpdateProject={updateProject}
                onSetDocStatus={setDocStatus}
                onGoPrevPhase={() => openPhase('regras', 'revisao')}
                onGoNextPhase={() => openPhase('visual', 'intro')}
              />
            )}

            {phase === 'visual' && (
              <PhaseVisual
                project={activeProject}
                step={stepByPhase.visual}
                onStepChange={(s) => setStepByPhase((prev) => ({ ...prev, visual: s }))}
                onUpdateProject={updateProject}
                onSetDocStatus={setDocStatus}
                onGoPrevPhase={() => openPhase('como', 'revisao')}
                onGoNextPhase={() => openPhase('construcao')}
                onOpenAiDesign={() => openAiStudio('suggest_design')}
                onNotify={(msg) => showToast({ title: msg }, 4000)}
              />
            )}

            {phase === 'construcao' && (
              <PhaseConstrucao
                project={activeProject}
                health={health}
                onUpdateProject={updateProject}
                onJumpTo={(p, step) => openPhase(p, step)}
              />
            )}
          </>
        )}
      </main>

      <AiStudioModal
        open={aiModalOpen}
        initialAction={aiModalAction}
        onClose={() => setAiModalOpen(false)}
        project={activeProject}
        onUpdateProject={updateProject}
        onOpenPrompt={() => openPhase('construcao')}
        onOpenVisual={() => openPhase('visual', 'intro')}
        onCompleted={handleAiCompleted}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      {/* Footer matching reference */}
      <footer
        className="border-t py-3.5 px-4 text-xs"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <strong style={{ color: 'var(--accent)' }}>SkaFold</strong>
            <span>Planejador Spec-Driven para Vibe Coding</span>
            <span
              className="px-2 py-0.5 rounded-full font-mono text-[10px]"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {activeProject.skafoldVersion}
            </span>
          </div>
          <div>Salvo localmente no navegador · Pronto para Docker</div>
        </div>
      </footer>

      {/* Contextual Floating Coach */}
      <CoachWidget contextKey={coachContextKey} />
    </div>
  )
}

export default App
