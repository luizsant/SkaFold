import { ArrowLeft, ArrowRight, Check, Plus, Star, Trash2 } from 'lucide-react'
import { createId } from '../../data/presets'
import { DocKey, DocStatus, MoSCoW, SkaFoldProject } from '../../types/project'
import { Field, StepHeaderCard } from '../ui/FormControls'
import { PhaseReviewBox } from './PhaseReviewBox'

export const OQUE_STEPS = [
  { id: 'intro', code: 'Intro', label: 'Visão geral' },
  { id: '2.1', code: '2.1', label: 'Visão do produto' },
  { id: '2.2', code: '2.2', label: 'Jornadas' },
  { id: '2.3', code: '2.3', label: 'Requisitos (RF)' },
  { id: '2.4', code: '2.4', label: 'Features' },
  { id: '2.5', code: '2.5', label: 'Não-funcionais' },
  { id: '2.6', code: '2.6', label: 'Métricas' },
  { id: 'revisao', code: '★', label: 'Revisão' },
] as const

interface PhaseOqueProps {
  project: SkaFoldProject
  step: string
  onStepChange: (step: string) => void
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoPrevPhase: () => void
  onGoNextPhase: () => void
}

export function PhaseOque({
  project,
  step,
  onStepChange,
  onUpdateProject,
  onSetDocStatus,
  onGoPrevPhase,
  onGoNextPhase,
}: PhaseOqueProps) {
  const { prd } = project
  const stepIdx = Math.max(0, OQUE_STEPS.findIndex((s) => s.id === step))

  const stepFilled: Record<string, boolean> = {
    '2.1': Boolean(prd.vision.oneLiner.trim()),
    '2.2': prd.journeys.length > 0,
    '2.3': prd.requirements.length > 0,
    '2.4': prd.features.length > 0,
    '2.5': Boolean(prd.nonFunctional.performance.trim() || prd.nonFunctional.security.trim()),
    '2.6': prd.metrics.length > 0,
  }
  const filledCount = Object.values(stepFilled).filter(Boolean).length
  const pct = Math.round((filledCount / 6) * 100)

  const goPrev = () => {
    if (stepIdx <= 0) onGoPrevPhase()
    else onStepChange(OQUE_STEPS[stepIdx - 1].id)
  }

  const goNext = () => {
    if (stepIdx < OQUE_STEPS.length - 1) onStepChange(OQUE_STEPS[stepIdx + 1].id)
  }

  return (
    <div className="space-y-5">
      <div className="sk-card px-4 py-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Etapa 2: Produto (PRD)</span>
          <span style={{ color: 'var(--text-muted)' }}>
            {filledCount} de 6 blocos preenchidos · {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-elevated)' }}>
          <div className="h-full rounded-full transition-all duration-300 sk-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {OQUE_STEPS.filter((s) => s.id !== 'intro').map((s) => {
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

      {step === 'intro' && (
        <div className="space-y-5">
          <div className="sk-hero rounded-2xl p-6 sm:p-8">
            <div className="relative z-10 flex items-start gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-extrabold shrink-0 border"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
              >
                2
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  ETAPA 2 DE 5 · PRD
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">Definição de Produto &amp; Requisitos</h2>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Converta suas metas em jornadas de uso, Requisitos Funcionais (RF-XX) testáveis e recorte do MVP.
                </p>
              </div>
            </div>
          </div>

          <div className="sk-card p-6 space-y-4">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Os <strong style={{ color: 'var(--text-primary)' }}>Requisitos Funcionais (RF-01, RF-02...)</strong> nascem aqui e passam a aparecer automaticamente no Painel do Projeto e no Prompt Inicial Mestre.
            </p>
            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button type="button" onClick={onGoPrevPhase} className="sk-btn-ghost">
                <ArrowLeft className="w-4 h-4" />
                Voltar à Fase 1
              </button>
              <button type="button" onClick={() => onStepChange('2.1')} className="sk-btn-primary">
                Começar Fase 2
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {step === '2.1' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="O QUÊ · ETAPA 2.1 · VISÃO DO PRODUTO"
            stepNumber="2.1"
            title="Qual é a visão do produto?"
            subtitle="Defina em poucas linhas o que é o sistema, qual valor ele entrega e para quem."
          />

          <Field label="Resumo em uma frase">
            <input
              className="sk-input"
              value={prd.vision.oneLiner}
              onChange={(e) =>
                onUpdateProject((p) => ({ ...p, prd: { ...p.prd, vision: { ...p.prd.vision, oneLiner: e.target.value } } }))
              }
              placeholder="Ex.: Um quadro Kanban pessoal minimalista que torna gargalos visíveis em 5 segundos."
            />
          </Field>

          <Field label="Proposta de valor">
            <textarea
              rows={3}
              className="sk-input"
              value={prd.vision.valueProposition}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  prd: { ...p.prd, vision: { ...p.prd.vision, valueProposition: e.target.value } },
                }))
              }
              placeholder="Por que essa solução é melhor do que a gambiarra atual?"
            />
          </Field>

          <Field label="Público-alvo principal">
            <input
              className="sk-input"
              value={prd.vision.targetAudience}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  prd: { ...p.prd, vision: { ...p.prd.vision, targetAudience: e.target.value } },
                }))
              }
              placeholder="Ex.: Desenvolvedores independentes e pequenas equipes"
            />
          </Field>
        </div>
      )}

      {step === '2.2' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="O QUÊ · ETAPA 2.2 · JORNADAS"
            stepNumber="2.2"
            title="Como o usuário usa o sistema?"
            subtitle="Descreva os fluxos principais passo a passo, da ação inicial até o resultado esperado."
          />

          <div className="space-y-4">
            {prd.journeys.map((j, idx) => (
              <div key={j.id} className="sk-card-elevated p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    Jornada {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({ ...p, prd: { ...p.prd, journeys: p.prd.journeys.filter((x) => x.id !== j.id) } }))
                    }
                    className="p-1.5 rounded-lg cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field label="Título da jornada">
                    <input
                      className="sk-input"
                      value={j.title}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, journeys: p.prd.journeys.map((x) => (x.id === j.id ? { ...x, title: e.target.value } : x)) },
                        }))
                      }
                      placeholder="Ex.: Criar e priorizar nova tarefa"
                    />
                  </Field>
                  <Field label="Ator / Persona">
                    <input
                      className="sk-input"
                      value={j.actor}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, journeys: p.prd.journeys.map((x) => (x.id === j.id ? { ...x, actor: e.target.value } : x)) },
                        }))
                      }
                      placeholder="Ex.: Usuário principal"
                    />
                  </Field>
                </div>
                <Field label="Passo a passo">
                  <textarea
                    rows={2}
                    className="sk-input"
                    value={j.steps}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        prd: { ...p.prd, journeys: p.prd.journeys.map((x) => (x.id === j.id ? { ...x, steps: e.target.value } : x)) },
                      }))
                    }
                    placeholder="1. Abre o app → 2. Clica em Novo → 3. Salva..."
                  />
                </Field>
                <Field label="Resultado esperado">
                  <input
                    className="sk-input"
                    value={j.expectedOutcome}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        prd: {
                          ...p.prd,
                          journeys: p.prd.journeys.map((x) => (x.id === j.id ? { ...x, expectedOutcome: e.target.value } : x)),
                        },
                      }))
                    }
                    placeholder="Ex.: Item aparece na lista e persiste após reload"
                  />
                </Field>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => ({
                ...p,
                prd: {
                  ...p.prd,
                  journeys: [...p.prd.journeys, { id: createId('jrn'), actor: '', title: '', steps: '', expectedOutcome: '' }],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar jornada
          </button>
        </div>
      )}

      {step === '2.3' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="O QUÊ · ETAPA 2.3 · REQUISITOS FUNCIONAIS"
            stepNumber="2.3"
            title="Requisitos Funcionais (RF)"
            subtitle="Cada requisito precisa de um código (RF-01), prioridade MoSCoW e um critério de aceite verificável."
          />

          <div className="space-y-4">
            {prd.requirements.map((rf) => (
              <div key={rf.id} className="sk-card-elevated p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-2">
                    <Field label="Código">
                      <input
                        className="sk-input font-mono"
                        value={rf.code}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              requirements: p.prd.requirements.map((r) => (r.id === rf.id ? { ...r, code: e.target.value } : r)),
                            },
                          }))
                        }
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-6">
                    <Field label="Título do requisito">
                      <input
                        className="sk-input"
                        value={rf.title}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              requirements: p.prd.requirements.map((r) => (r.id === rf.id ? { ...r, title: e.target.value } : r)),
                            },
                          }))
                        }
                        placeholder="Ex.: Gestão completa de cartões (CRUD)"
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-3">
                    <Field label="Prioridade MoSCoW">
                      <select
                        className="sk-input"
                        value={rf.priority}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              requirements: p.prd.requirements.map((r) =>
                                r.id === rf.id ? { ...r, priority: e.target.value as MoSCoW } : r
                              ),
                            },
                          }))
                        }
                      >
                        <option value="Must">Must (Obrigatório)</option>
                        <option value="Should">Should (Importante)</option>
                        <option value="Could">Could (Desejável)</option>
                        <option value="Wont">Won't (Agora não)</option>
                      </select>
                    </Field>
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, requirements: p.prd.requirements.filter((r) => r.id !== rf.id) },
                        }))
                      }
                      className="p-2.5 rounded-xl border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <Field label="Descrição">
                  <textarea
                    rows={2}
                    className="sk-input"
                    value={rf.description}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        prd: {
                          ...p.prd,
                          requirements: p.prd.requirements.map((r) => (r.id === rf.id ? { ...r, description: e.target.value } : r)),
                        },
                      }))
                    }
                    placeholder="O que exatamente o usuário pode fazer?"
                  />
                </Field>

                <Field label="Critério de aceite (como testar se está pronto)">
                  <input
                    className="sk-input"
                    value={rf.acceptanceCriteria}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        prd: {
                          ...p.prd,
                          requirements: p.prd.requirements.map((r) =>
                            r.id === rf.id ? { ...r, acceptanceCriteria: e.target.value } : r
                          ),
                        },
                      }))
                    }
                    placeholder="Ex.: Cartão criado aparece imediatamente e continua lá após recarregar a página."
                  />
                </Field>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => {
                const nextNum = String(p.prd.requirements.length + 1).padStart(2, '0')
                return {
                  ...p,
                  prd: {
                    ...p.prd,
                    requirements: [
                      ...p.prd.requirements,
                      {
                        id: createId('rf'),
                        code: `RF-${nextNum}`,
                        title: '',
                        description: '',
                        priority: 'Must',
                        acceptanceCriteria: '',
                        status: 'pendente',
                      },
                    ],
                  },
                }
              })
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar Requisito Funcional (RF)
          </button>
        </div>
      )}

      {step === '2.4' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="O QUÊ · ETAPA 2.4 · FEATURES"
            stepNumber="2.4"
            title="Features & Releases"
            subtitle="Agrupe os requisitos em blocos entregáveis para o agente implementar em ordem lógica."
          />

          <div className="space-y-4">
            {prd.features.map((feat) => (
              <div key={feat.id} className="sk-card-elevated p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-2">
                    <Field label="Código">
                      <input
                        className="sk-input font-mono"
                        value={feat.code}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              features: p.prd.features.map((f) => (f.id === feat.id ? { ...f, code: e.target.value } : f)),
                            },
                          }))
                        }
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-4">
                    <Field label="Nome da feature">
                      <input
                        className="sk-input"
                        value={feat.name}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              features: p.prd.features.map((f) => (f.id === feat.id ? { ...f, name: e.target.value } : f)),
                            },
                          }))
                        }
                        placeholder="Ex.: Quadro Kanban Core"
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-2">
                    <Field label="Release">
                      <select
                        className="sk-input"
                        value={feat.release}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              features: p.prd.features.map((f) =>
                                f.id === feat.id ? { ...f, release: e.target.value as 'MVP' | 'v1.1' | 'Futuro' } : f
                              ),
                            },
                          }))
                        }
                      >
                        <option value="MVP">MVP</option>
                        <option value="v1.1">v1.1</option>
                        <option value="Futuro">Futuro</option>
                      </select>
                    </Field>
                  </div>
                  <div className="md:col-span-3">
                    <Field label="RFs vinculados">
                      <input
                        className="sk-input font-mono"
                        value={feat.linkedRfCodes}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            prd: {
                              ...p.prd,
                              features: p.prd.features.map((f) =>
                                f.id === feat.id ? { ...f, linkedRfCodes: e.target.value } : f
                              ),
                            },
                          }))
                        }
                        placeholder="RF-01, RF-02"
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, features: p.prd.features.filter((f) => f.id !== feat.id) },
                        }))
                      }
                      className="p-2.5 rounded-xl border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <Field label="Resumo da entrega">
                  <input
                    className="sk-input"
                    value={feat.description}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        prd: {
                          ...p.prd,
                          features: p.prd.features.map((f) => (f.id === feat.id ? { ...f, description: e.target.value } : f)),
                        },
                      }))
                    }
                    placeholder="O que compõe este bloco de entrega?"
                  />
                </Field>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => {
                const nextNum = String(p.prd.features.length + 1).padStart(2, '0')
                return {
                  ...p,
                  prd: {
                    ...p.prd,
                    features: [
                      ...p.prd.features,
                      {
                        id: createId('feat'),
                        code: `F-${nextNum}`,
                        name: '',
                        release: 'MVP',
                        linkedRfCodes: '',
                        description: '',
                        status: 'pendente',
                      },
                    ],
                  },
                }
              })
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar Feature
          </button>
        </div>
      )}

      {step === '2.5' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="O QUÊ · ETAPA 2.5 · REQUISITOS NÃO-FUNCIONAIS"
            stepNumber="2.5"
            title="Qualidade, performance e segurança"
            subtitle="Defina os requisitos invisíveis que garantem um software robusto."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Performance">
              <input
                className="sk-input"
                value={prd.nonFunctional.performance}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    prd: { ...p.prd, nonFunctional: { ...p.prd.nonFunctional, performance: e.target.value } },
                  }))
                }
                placeholder="Ex.: Resposta de UI < 50ms; carregamento < 1.5s"
              />
            </Field>
            <Field label="Segurança">
              <input
                className="sk-input"
                value={prd.nonFunctional.security}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    prd: { ...p.prd, nonFunctional: { ...p.prd.nonFunctional, security: e.target.value } },
                  }))
                }
                placeholder="Ex.: Sanitização XSS, sem segredos no código"
              />
            </Field>
            <Field label="Acessibilidade">
              <input
                className="sk-input"
                value={prd.nonFunctional.accessibility}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    prd: { ...p.prd, nonFunctional: { ...p.prd.nonFunctional, accessibility: e.target.value } },
                  }))
                }
                placeholder="Ex.: Contraste WCAG AA, navegação por teclado"
              />
            </Field>
            <Field label="Disponibilidade / Offline">
              <input
                className="sk-input"
                value={prd.nonFunctional.availability}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    prd: { ...p.prd, nonFunctional: { ...p.prd.nonFunctional, availability: e.target.value } },
                  }))
                }
                placeholder="Ex.: 100% funcional offline / local em Docker"
              />
            </Field>
          </div>
          <Field label="Compatibilidade (navegadores, telas, SO)">
            <input
              className="sk-input"
              value={prd.nonFunctional.compatibility}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  prd: { ...p.prd, nonFunctional: { ...p.prd.nonFunctional, compatibility: e.target.value } },
                }))
              }
              placeholder="Ex.: Chrome, Firefox, Safari e Edge em desktop e mobile"
            />
          </Field>
        </div>
      )}

      {step === '2.6' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="O QUÊ · ETAPA 2.6 · MÉTRICAS"
            stepNumber="2.6"
            title="Como saber se o produto deu certo?"
            subtitle="Indicadores práticos para acompanhar depois de lançar."
          />

          <div className="space-y-3">
            {prd.metrics.map((m) => (
              <div key={m.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-4">
                  <Field label="Nome da métrica">
                    <input
                      className="sk-input"
                      value={m.name}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, metrics: p.prd.metrics.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)) },
                        }))
                      }
                      placeholder="Ex.: Tempo de leitura de status"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Como calcular">
                    <input
                      className="sk-input"
                      value={m.formula}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, metrics: p.prd.metrics.map((x) => (x.id === m.id ? { ...x, formula: e.target.value } : x)) },
                        }))
                      }
                      placeholder="Ex.: Segundos até achar bloqueios"
                    />
                  </Field>
                </div>
                <div className="md:col-span-3">
                  <Field label="Meta">
                    <input
                      className="sk-input"
                      value={m.target}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          prd: { ...p.prd, metrics: p.prd.metrics.map((x) => (x.id === m.id ? { ...x, target: e.target.value } : x)) },
                        }))
                      }
                      placeholder="Ex.: < 5 segundos"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        prd: { ...p.prd, metrics: p.prd.metrics.filter((x) => x.id !== m.id) },
                      }))
                    }
                    className="p-2.5 rounded-xl border cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => ({
                ...p,
                prd: { ...p.prd, metrics: [...p.prd.metrics, { id: createId('met'), name: '', formula: '', target: '' }] },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar métrica
          </button>
        </div>
      )}

      {step === 'revisao' && (
        <PhaseReviewBox
          project={project}
          docKey="prd"
          title="Revisão da Etapa 2 · Produto (PRD)"
          nextPhaseLabel="Etapa 3: Diretrizes & Guardrails"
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
