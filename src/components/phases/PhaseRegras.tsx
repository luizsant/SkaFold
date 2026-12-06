import { ArrowLeft, ArrowRight, Check, Plus, Star, Trash2 } from 'lucide-react'
import { createId } from '../../data/presets'
import { DocKey, DocStatus, SkaFoldProject } from '../../types/project'
import { Field, StepHeaderCard, StringListEditor } from '../ui/FormControls'
import { PhaseReviewBox } from './PhaseReviewBox'

export const REGRAS_STEPS = [
  { id: 'intro', code: 'Intro', label: 'Visão geral' },
  { id: '3.1', code: '3.1', label: 'Princípios' },
  { id: '3.2', code: '3.2', label: 'Regras de negócio' },
  { id: '3.3', code: '3.3', label: 'Padrões de código' },
  { id: '3.4', code: '3.4', label: 'Limites da IA' },
  { id: '3.5', code: '3.5', label: 'Pronto (DoD)' },
  { id: 'revisao', code: '★', label: 'Revisão' },
] as const

interface PhaseRegrasProps {
  project: SkaFoldProject
  step: string
  onStepChange: (step: string) => void
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoPrevPhase: () => void
  onGoNextPhase: () => void
}

export function PhaseRegras({
  project,
  step,
  onStepChange,
  onUpdateProject,
  onSetDocStatus,
  onGoPrevPhase,
  onGoNextPhase,
}: PhaseRegrasProps) {
  const { constituicao: c } = project
  const stepIdx = Math.max(0, REGRAS_STEPS.findIndex((s) => s.id === step))

  const stepFilled: Record<string, boolean> = {
    '3.1': c.principles.length > 0,
    '3.2': c.businessRules.length > 0,
    '3.3': Boolean(c.codingStandards.languageStyle.trim() || c.codingStandards.folderConventions.trim()),
    '3.4': c.aiBoundaries.strictlyForbidden.length > 0,
    '3.5': c.definitionOfDone.length > 0,
  }
  const filledCount = Object.values(stepFilled).filter(Boolean).length
  const pct = Math.round((filledCount / 5) * 100)

  const goPrev = () => {
    if (stepIdx <= 0) onGoPrevPhase()
    else onStepChange(REGRAS_STEPS[stepIdx - 1].id)
  }

  const goNext = () => {
    if (stepIdx < REGRAS_STEPS.length - 1) onStepChange(REGRAS_STEPS[stepIdx + 1].id)
  }

  return (
    <div className="space-y-5">
      <div className="sk-card px-4 py-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Etapa 3: Diretrizes &amp; Guardrails</span>
          <span style={{ color: 'var(--text-muted)' }}>
            {filledCount} de 5 blocos preenchidos · {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-elevated)' }}>
          <div className="h-full rounded-full transition-all duration-300 sk-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {REGRAS_STEPS.filter((s) => s.id !== 'intro').map((s) => {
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
                3
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  ETAPA 3 DE 5 · DIRETRIZES
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">Diretrizes, Padrões &amp; Guardrails</h2>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Princípios do projeto, regras de negócio críticas (RN-XX), convenções de código e limites claros para o agente de IA.
                </p>
              </div>
            </div>
          </div>

          <div className="sk-card p-6 space-y-4">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              A Constituição funciona como o manual de disciplina do Vibe Coding: ela impede que o agente quebre regras críticas ou tome decisões perigosas sem perguntar.
            </p>
            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button type="button" onClick={onGoPrevPhase} className="sk-btn-ghost">
                <ArrowLeft className="w-4 h-4" />
                Voltar à Fase 2
              </button>
              <button type="button" onClick={() => onStepChange('3.1')} className="sk-btn-primary">
                Começar Fase 3
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {step === '3.1' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="REGRAS · ETAPA 3.1 · PRINCÍPIOS"
            stepNumber="3.1"
            title="Princípios inegociáveis do projeto"
            subtitle="Valores que desempatam qualquer decisão de produto ou código."
          />

          <div className="space-y-3">
            {c.principles.map((item) => (
              <div key={item.id} className="sk-card-elevated p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    className="sk-input font-semibold"
                    value={item.title}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        constituicao: {
                          ...p.constituicao,
                          principles: p.constituicao.principles.map((x) =>
                            x.id === item.id ? { ...x, title: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="Ex.: Simplicidade acima de abstração"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        constituicao: {
                          ...p.constituicao,
                          principles: p.constituicao.principles.filter((x) => x.id !== item.id),
                        },
                      }))
                    }
                    className="p-2.5 rounded-xl border cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  className="sk-input"
                  value={item.description}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      constituicao: {
                        ...p.constituicao,
                        principles: p.constituicao.principles.map((x) =>
                          x.id === item.id ? { ...x, description: e.target.value } : x
                        ),
                      },
                    }))
                  }
                  placeholder="Explique como esse princípio deve guiar o código e a interface..."
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => ({
                ...p,
                constituicao: {
                  ...p.constituicao,
                  principles: [...p.constituicao.principles, { id: createId('pri'), title: '', description: '' }],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar princípio
          </button>
        </div>
      )}

      {step === '3.2' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="REGRAS · ETAPA 3.2 · REGRAS DE NEGÓCIO"
            stepNumber="3.2"
            title="Regras de negócio críticas (RN)"
            subtitle="Validações, limites, cálculos e casos de borda que o sistema precisa respeitar sempre."
          />

          <div className="space-y-3">
            {c.businessRules.map((item) => (
              <div key={item.id} className="sk-card-elevated p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-2">
                    <Field label="Código">
                      <input
                        className="sk-input font-mono"
                        value={item.code}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            constituicao: {
                              ...p.constituicao,
                              businessRules: p.constituicao.businessRules.map((x) =>
                                x.id === item.id ? { ...x, code: e.target.value } : x
                              ),
                            },
                          }))
                        }
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-9">
                    <Field label="Regra">
                      <input
                        className="sk-input"
                        value={item.rule}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            constituicao: {
                              ...p.constituicao,
                              businessRules: p.constituicao.businessRules.map((x) =>
                                x.id === item.id ? { ...x, rule: e.target.value } : x
                              ),
                            },
                          }))
                        }
                        placeholder='Ex.: Coluna "Em Andamento" tem limite padrão de 3 tarefas'
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          constituicao: {
                            ...p.constituicao,
                            businessRules: p.constituicao.businessRules.filter((x) => x.id !== item.id),
                          },
                        }))
                      }
                      className="p-2.5 rounded-xl border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <Field label="Exceção / Caso de borda">
                  <input
                    className="sk-input"
                    value={item.edgeCase}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        constituicao: {
                          ...p.constituicao,
                          businessRules: p.constituicao.businessRules.map((x) =>
                            x.id === item.id ? { ...x, edgeCase: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="Ex.: Usuário pode ajustar o limite entre 0 (ilimitado) e 20"
                  />
                </Field>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => {
                const nextNum = String(p.constituicao.businessRules.length + 1).padStart(2, '0')
                return {
                  ...p,
                  constituicao: {
                    ...p.constituicao,
                    businessRules: [
                      ...p.constituicao.businessRules,
                      { id: createId('rn'), code: `RN-${nextNum}`, rule: '', edgeCase: '' },
                    ],
                  },
                }
              })
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar regra de negócio (RN)
          </button>
        </div>
      )}

      {step === '3.3' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="REGRAS · ETAPA 3.3 · PADRÕES DE CÓDIGO"
            stepNumber="3.3"
            title="Padrões de código, testes & Git"
            subtitle="Defina a higiene técnica que o agente deve manter em todos os arquivos gerados."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Estilo de linguagem & tipagem">
              <input
                className="sk-input"
                value={c.codingStandards.languageStyle}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    constituicao: {
                      ...p.constituicao,
                      codingStandards: { ...p.constituicao.codingStandards, languageStyle: e.target.value },
                    },
                  }))
                }
                placeholder="Ex.: TypeScript strict, sem `any`, funções puras"
              />
            </Field>
            <Field label="Convenção de pastas">
              <input
                className="sk-input"
                value={c.codingStandards.folderConventions}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    constituicao: {
                      ...p.constituicao,
                      codingStandards: { ...p.constituicao.codingStandards, folderConventions: e.target.value },
                    },
                  }))
                }
                placeholder="Ex.: Modular por domínio (src/types, src/components, src/utils)"
              />
            </Field>
            <Field label="Nomenclatura">
              <input
                className="sk-input"
                value={c.codingStandards.namingRules}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    constituicao: {
                      ...p.constituicao,
                      codingStandards: { ...p.constituicao.codingStandards, namingRules: e.target.value },
                    },
                  }))
                }
                placeholder="Ex.: Componentes PascalCase, hooks use*, funções camelCase"
              />
            </Field>
            <Field label="Política de testes">
              <input
                className="sk-input"
                value={c.codingStandards.testingPolicy}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    constituicao: {
                      ...p.constituicao,
                      codingStandards: { ...p.constituicao.codingStandards, testingPolicy: e.target.value },
                    },
                  }))
                }
                placeholder="Ex.: Testes unitários nas regras críticas + build sem warnings"
              />
            </Field>
          </div>
          <Field label="Fluxo Git">
            <input
              className="sk-input"
              value={c.codingStandards.gitWorkflow}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  constituicao: {
                    ...p.constituicao,
                    codingStandards: { ...p.constituicao.codingStandards, gitWorkflow: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Conventional Commits (feat:, fix:, docs:, chore:)"
            />
          </Field>
        </div>
      )}

      {step === '3.4' && (
        <div className="sk-card p-6 sm:p-7 space-y-6">
          <StepHeaderCard
            badge="REGRAS · ETAPA 3.4 · LIMITES DA IA"
            stepNumber="3.4"
            title="Guardrails do agente de IA"
            subtitle="Controle exatamente o que o agente pode fazer livremente, o que precisa confirmar e o que é proibido."
          />

          <StringListEditor
            label="Pode executar com autonomia"
            items={c.aiBoundaries.allowedAutonomously}
            placeholder="Ex.: Criar componentes previstos no TRD e rodar testes"
            tone="positive"
            onChange={(allowedAutonomously) =>
              onUpdateProject((p) => ({
                ...p,
                constituicao: {
                  ...p.constituicao,
                  aiBoundaries: { ...p.constituicao.aiBoundaries, allowedAutonomously },
                },
              }))
            }
          />

          <StringListEditor
            label="Exige sua confirmação antes"
            items={c.aiBoundaries.requiresConfirmation}
            placeholder="Ex.: Instalar pacote novo fora do TRD ou mudar schema"
            onChange={(requiresConfirmation) =>
              onUpdateProject((p) => ({
                ...p,
                constituicao: {
                  ...p.constituicao,
                  aiBoundaries: { ...p.constituicao.aiBoundaries, requiresConfirmation },
                },
              }))
            }
          />

          <StringListEditor
            label="Estritamente PROIBIDO"
            items={c.aiBoundaries.strictlyForbidden}
            placeholder="Ex.: Hardcodar chaves de API ou inventar telas fora do escopo"
            tone="negative"
            onChange={(strictlyForbidden) =>
              onUpdateProject((p) => ({
                ...p,
                constituicao: {
                  ...p.constituicao,
                  aiBoundaries: { ...p.constituicao.aiBoundaries, strictlyForbidden },
                },
              }))
            }
          />
        </div>
      )}

      {step === '3.5' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="REGRAS · ETAPA 3.5 · DEFINIÇÃO DE PRONTO (DoD)"
            stepNumber="3.5"
            title="Quando uma entrega é considerada pronta?"
            subtitle="Checklist objetivo que o agente precisa validar antes de encerrar."
          />

          <StringListEditor
            label="Critérios de Pronto (Definition of Done)"
            items={c.definitionOfDone}
            placeholder="Ex.: `npm run build` passa sem erros e Docker sobe limpo"
            tone="positive"
            onChange={(definitionOfDone) =>
              onUpdateProject((p) => ({
                ...p,
                constituicao: { ...p.constituicao, definitionOfDone },
              }))
            }
          />
        </div>
      )}

      {step === 'revisao' && (
        <PhaseReviewBox
          project={project}
          docKey="constituicao"
          title="Revisão da Etapa 3 · Diretrizes & Guardrails"
          nextPhaseLabel="Etapa 4: Arquitetura (TRD)"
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
