import { ArrowLeft, ArrowRight, Check, Sparkles, Star } from 'lucide-react'
import { DocKey, DocStatus, SkaFoldProject } from '../../types/project'
import { Field, StepHeaderCard, StringListEditor } from '../ui/FormControls'
import { PhaseReviewBox } from './PhaseReviewBox'

export const VISUAL_STEPS = [
  { id: 'intro', code: 'Intro', label: 'Visão geral' },
  { id: '5.1', code: '5.1', label: 'Identidade' },
  { id: '5.2', code: '5.2', label: 'Cores & Fontes' },
  { id: '5.3', code: '5.3', label: 'Layout & Telas' },
  { id: '5.4', code: '5.4', label: 'Componentes & A11y' },
  { id: 'revisao', code: '★', label: 'Revisão' },
] as const

interface PhaseVisualProps {
  project: SkaFoldProject
  step: string
  onStepChange: (step: string) => void
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoPrevPhase: () => void
  onGoNextPhase: () => void
}

export function PhaseVisual({
  project,
  step,
  onStepChange,
  onUpdateProject,
  onSetDocStatus,
  onGoPrevPhase,
  onGoNextPhase,
}: PhaseVisualProps) {
  const { design } = project
  const stepIdx = Math.max(0, VISUAL_STEPS.findIndex((s) => s.id === step))

  const stepFilled: Record<string, boolean> = design.letAgentDecide
    ? { '5.1': true, '5.2': true, '5.3': true, '5.4': true }
    : {
        '5.1': Boolean(design.identity.visualTone.trim()),
        '5.2': Boolean(design.tokens.primaryColor.trim() && design.tokens.headingFont.trim()),
        '5.3': Boolean(design.layout.navigationPattern.trim() || design.layout.keyScreens.length > 0),
        '5.4': Boolean(design.componentsAndUx.keyComponents.trim() || design.componentsAndUx.accessibilityNotes.trim()),
      }
  const filledCount = Object.values(stepFilled).filter(Boolean).length
  const pct = Math.round((filledCount / 4) * 100)

  const goPrev = () => {
    if (stepIdx <= 0) onGoPrevPhase()
    else onStepChange(VISUAL_STEPS[stepIdx - 1].id)
  }

  const goNext = () => {
    if (stepIdx < VISUAL_STEPS.length - 1) onStepChange(VISUAL_STEPS[stepIdx + 1].id)
  }

  return (
    <div className="space-y-5">
      <div className="sk-card px-4 py-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Etapa 5: Interface &amp; Experiência (UI)</span>
          <span style={{ color: 'var(--text-muted)' }}>
            {design.letAgentDecide ? 'Autonomia visual ativada · 100%' : `${filledCount} de 4 blocos preenchidos · ${pct}%`}
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-elevated)' }}>
          <div className="h-full rounded-full transition-all duration-300 sk-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {VISUAL_STEPS.filter((s) => s.id !== 'intro').map((s) => {
            const active = s.id === step
            const done = stepFilled[s.id]
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onStepChange(s.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {s.id === 'revisao' ? (
                  <Star className="w-3 h-3" />
                ) : done ? (
                  <span className="w-4 h-4 rounded-full inline-flex items-center justify-center" style={{ background: 'var(--success-solid)', color: 'var(--success-ink)' }}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="font-mono text-[10px] opacity-70">{s.code}</span>
                )}
                <span>{s.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Prominent toggle: Let agent decide */}
      <div
        className="sk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border"
        style={{
          borderColor: design.letAgentDecide ? 'var(--accent-border)' : 'var(--border-subtle)',
          background: design.letAgentDecide ? 'var(--accent-soft)' : 'var(--bg-surface)',
        }}
      >
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <div className="text-sm font-bold">Deixar o agente de IA decidir o visual por mim</div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Se ativado, o Prompt Inicial dará liberdade criativa ao agente mantendo boas práticas de contraste, tema e responsividade.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateProject((p) => ({
              ...p,
              design: { ...p.design, letAgentDecide: !p.design.letAgentDecide },
            }))
          }
          className={design.letAgentDecide ? 'sk-btn-primary shrink-0 text-xs' : 'sk-btn-ghost shrink-0 text-xs'}
        >
          {design.letAgentDecide ? 'Ativado (Agente decide)' : 'Ativar modo automático'}
        </button>
      </div>

      {step === 'intro' && (
        <div className="space-y-5">
          <div className="sk-hero rounded-2xl p-6 sm:p-8">
            <div className="relative z-10 flex items-start gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-extrabold shrink-0 border"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
              >
                5
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  FASE 5 DE 5 · DESIGN SPEC
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">A cara do seu projeto</h2>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Identidade visual, paleta de cores, tipografia, telas principais e microinterações.
                </p>
              </div>
            </div>
          </div>

          <div className="sk-card p-6 flex items-center justify-between">
            <button type="button" onClick={onGoPrevPhase} className="sk-btn-ghost">
              <ArrowLeft className="w-4 h-4" />
              Voltar à Fase 4
            </button>
            <button
              type="button"
              onClick={() => onStepChange(design.letAgentDecide ? 'revisao' : '5.1')}
              className="sk-btn-primary"
            >
              {design.letAgentDecide ? 'Ir direto para Revisão' : 'Começar Fase 5'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === '5.1' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.1 · IDENTIDADE"
            stepNumber="5.1"
            title="Identidade e tom visual"
            subtitle="Qual sensação a interface precisa transmitir logo no primeiro segundo?"
          />

          <Field label="Tom visual">
            <input
              className="sk-input"
              value={design.identity.visualTone}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, identity: { ...p.design.identity, visualTone: e.target.value } },
                }))
              }
              placeholder="Ex.: Minimalista técnico, escuro elegante com destaques em verde esmeralda"
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Referências visuais">
              <input
                className="sk-input"
                value={design.identity.references}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, identity: { ...p.design.identity, references: e.target.value } },
                  }))
                }
                placeholder="Ex.: Linear, Stripe, Raycast, Vercel"
              />
            </Field>
            <Field label="Suporte a tema">
              <select
                className="sk-input"
                value={design.identity.themeSupport}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: {
                      ...p.design,
                      identity: {
                        ...p.design.identity,
                        themeSupport: e.target.value as 'Automático (Claro/Escuro)' | 'Dark-first' | 'Light-first',
                      },
                    },
                  }))
                }
              >
                <option value="Automático (Claro/Escuro)">Automático (Claro/Escuro)</option>
                <option value="Dark-first">Dark-first</option>
                <option value="Light-first">Light-first</option>
              </select>
            </Field>
          </div>

          <Field label="Voz e linguagem dos textos (microcopy)">
            <input
              className="sk-input"
              value={design.identity.brandVoice}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, identity: { ...p.design.identity, brandVoice: e.target.value } },
                }))
              }
              placeholder="Ex.: Português claro, direto, amigável e sem jargão técnico para o usuário final"
            />
          </Field>
        </div>
      )}

      {step === '5.2' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.2 · TOKENS"
            stepNumber="5.2"
            title="Paleta de cores & tipografia"
            subtitle="Defina os tokens visuais base que o agente vai usar no CSS/Tailwind."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Cor primária">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(design.tokens.primaryColor) ? design.tokens.primaryColor : '#8b5cf6'}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, tokens: { ...p.design.tokens, primaryColor: e.target.value } },
                    }))
                  }
                  className="w-11 h-11 rounded-xl border cursor-pointer bg-transparent p-1"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <input
                  className="sk-input font-mono"
                  value={design.tokens.primaryColor}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, tokens: { ...p.design.tokens, primaryColor: e.target.value } },
                    }))
                  }
                />
              </div>
            </Field>
            <Field label="Cor de destaque (accent)">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(design.tokens.accentColor) ? design.tokens.accentColor : '#f97316'}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, tokens: { ...p.design.tokens, accentColor: e.target.value } },
                    }))
                  }
                  className="w-11 h-11 rounded-xl border cursor-pointer bg-transparent p-1"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <input
                  className="sk-input font-mono"
                  value={design.tokens.accentColor}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, tokens: { ...p.design.tokens, accentColor: e.target.value } },
                    }))
                  }
                />
              </div>
            </Field>
            <Field label="Fonte de títulos">
              <input
                className="sk-input"
                value={design.tokens.headingFont}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, tokens: { ...p.design.tokens, headingFont: e.target.value } },
                  }))
                }
                placeholder="Ex.: Inter, Space Grotesk, Plus Jakarta Sans"
              />
            </Field>
            <Field label="Fonte de corpo">
              <input
                className="sk-input"
                value={design.tokens.bodyFont}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, tokens: { ...p.design.tokens, bodyFont: e.target.value } },
                  }))
                }
                placeholder="Ex.: Inter, DM Sans"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Estilo de superfícies">
              <input
                className="sk-input"
                value={design.tokens.surfaceStyle}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, tokens: { ...p.design.tokens, surfaceStyle: e.target.value } },
                  }))
                }
              />
            </Field>
            <Field label="Arredondamento / Bordas">
              <input
                className="sk-input"
                value={design.tokens.borderRadius}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, tokens: { ...p.design.tokens, borderRadius: e.target.value } },
                  }))
                }
              />
            </Field>
          </div>
        </div>
      )}

      {step === '5.3' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.3 · LAYOUT & TELAS"
            stepNumber="5.3"
            title="Estrutura de navegação e telas principais"
            subtitle="Descreva as páginas ou visões que o usuário vai percorrer."
          />

          <Field label="Padrão de navegação">
            <input
              className="sk-input"
              value={design.layout.navigationPattern}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, layout: { ...p.design.layout, navigationPattern: e.target.value } },
                }))
              }
              placeholder="Ex.: Topbar limpa com abas + botão de ação principal à direita"
            />
          </Field>

          <StringListEditor
            label="Telas-chave do sistema"
            items={design.layout.keyScreens}
            placeholder="Ex.: Tela principal do quadro Kanban com colunas lado a lado"
            onChange={(keyScreens) =>
              onUpdateProject((p) => ({
                ...p,
                design: { ...p.design, layout: { ...p.design.layout, keyScreens } },
              }))
            }
          />

          <Field label="Responsividade">
            <input
              className="sk-input"
              value={design.layout.responsiveness}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, layout: { ...p.design.layout, responsiveness: e.target.value } },
                }))
              }
            />
          </Field>
        </div>
      )}

      {step === '5.4' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.4 · COMPONENTES & ACESSIBILIDADE"
            stepNumber="5.4"
            title="Componentes, microinterações & acessibilidade"
            subtitle="Detalhes que deixam a interface viva, confiável e agradável de usar."
          />

          <Field label="Componentes essenciais">
            <textarea
              rows={3}
              className="sk-input"
              value={design.componentsAndUx.keyComponents}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    componentsAndUx: { ...p.design.componentsAndUx, keyComponents: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Cards interativos, modal de edição, badges de status, barra de filtros, toasts"
            />
          </Field>

          <Field label="Microinterações e feedback">
            <input
              className="sk-input"
              value={design.componentsAndUx.microinteractions}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    componentsAndUx: { ...p.design.componentsAndUx, microinteractions: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Realce suave ao arrastar, confirmação ao copiar/salvar, estados vazios educativos"
            />
          </Field>

          <Field label="Notas de acessibilidade">
            <input
              className="sk-input"
              value={design.componentsAndUx.accessibilityNotes}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    componentsAndUx: { ...p.design.componentsAndUx, accessibilityNotes: e.target.value },
                  },
                }))
              }
            />
          </Field>
        </div>
      )}

      {step === 'revisao' && (
        <PhaseReviewBox
          project={project}
          docKey="design"
          title="Revisão da Etapa 5 · Interface & UX"
          nextPhaseLabel="Etapa 6: Build & Prompt Inicial"
          onSetDocStatus={onSetDocStatus}
          onGoNextPhase={onGoNextPhase}
        />
      )}

      {step !== 'intro' && step !== 'revisao' && (
        <div className="flex items-center justify-between pt-2">
          <button type="button" onClick={goPrev} className="sk-btn-ghost">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <button type="button" onClick={goNext} className="sk-btn-primary">
            Próxima etapa
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
