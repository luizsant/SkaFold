import { ArrowLeft, ArrowRight, Check, Plus, Star, Trash2 } from 'lucide-react'
import { createId } from '../../data/presets'
import { DocKey, DocStatus, Priority, SkaFoldProject } from '../../types/project'
import { Field, StepHeaderCard, StringListEditor } from '../ui/FormControls'
import { PhaseReviewBox } from './PhaseReviewBox'

export const PORQUE_STEPS = [
  { id: 'intro', code: 'Intro', label: 'Visão geral' },
  { id: '1.1', code: '1.1', label: 'Cenário & Dor' },
  { id: '1.2', code: '1.2', label: 'Metas & Sucesso' },
  { id: '1.3', code: '1.3', label: 'Perfis & Atores' },
  { id: '1.4', code: '1.4', label: 'Fronteiras' },
  { id: '1.5', code: '1.5', label: 'Limitações' },
  { id: '1.6', code: '1.6', label: 'Premissas' },
  { id: '1.7', code: '1.7', label: 'Riscos' },
  { id: 'revisao', code: '★', label: 'Revisão' },
] as const

interface PhasePorqueProps {
  project: SkaFoldProject
  step: string
  onStepChange: (step: string) => void
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoBackInicio: () => void
  onGoNextPhase: () => void
}

export function PhasePorque({
  project,
  step,
  onStepChange,
  onUpdateProject,
  onSetDocStatus,
  onGoBackInicio,
  onGoNextPhase,
}: PhasePorqueProps) {
  const { brd } = project
  const stepIdx = Math.max(0, PORQUE_STEPS.findIndex((s) => s.id === step))

  const stepFilled: Record<string, boolean> = {
    '1.1': Boolean(brd.problem.description.trim()),
    '1.2': brd.objectives.some((o) => o.goal.trim()),
    '1.3': brd.stakeholders.length > 0,
    '1.4': brd.scope.inScope.length > 0 || brd.scope.outOfScope.length > 0,
    '1.5': Boolean(brd.constraints.timeline.trim() || brd.constraints.budget.trim() || brd.constraints.hardLimits.trim()),
    '1.6': brd.assumptions.length > 0,
    '1.7': brd.risks.length > 0,
  }

  const filledCount = Object.values(stepFilled).filter(Boolean).length
  const pct = Math.round((filledCount / 7) * 100)

  const goPrev = () => {
    if (stepIdx <= 0) onGoBackInicio()
    else onStepChange(PORQUE_STEPS[stepIdx - 1].id)
  }

  const goNext = () => {
    if (stepIdx < PORQUE_STEPS.length - 1) onStepChange(PORQUE_STEPS[stepIdx + 1].id)
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar matching reference */}
      <div className="sk-card px-4 py-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Etapa 1: Contexto (BRD)</span>
          <span style={{ color: 'var(--text-muted)' }}>
            {filledCount} de 7 blocos preenchidos · {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-elevated)' }}>
          <div
            className="h-full rounded-full transition-all duration-300 sk-progress-fill"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PORQUE_STEPS.filter((s) => s.id !== 'intro').map((s) => {
            const active = s.id === step
            const done = stepFilled[s.id]
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onStepChange(s.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer transition-colors"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {s.id === 'revisao' ? (
                  <Star className="w-3 h-3" />
                ) : done ? (
                  <span
                    className="w-4 h-4 rounded-full inline-flex items-center justify-center"
                    style={{ background: 'var(--success-solid)', color: 'var(--success-ink)' }}
                  >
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

      {/* Step Content */}
      {step === 'intro' && (
        <div className="space-y-5">
          <div className="sk-hero rounded-2xl p-6 sm:p-8">
            <div className="relative z-10 flex items-start gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-extrabold shrink-0 border"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
              >
                1
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  ETAPA 1 DE 5 · BRD
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">Contexto &amp; Propósito</h2>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Mapeie a dor real, os resultados esperados, os perfis envolvidos e as fronteiras do escopo.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {PORQUE_STEPS.filter((s) => s.id !== 'intro' && s.id !== 'revisao').map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onStepChange(s.id)}
                      className="px-3 py-1 rounded-full text-xs border cursor-pointer"
                      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <span className="font-mono mr-1" style={{ color: 'var(--accent)' }}>
                        {s.code}
                      </span>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="sk-card p-6 space-y-5">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              São <strong style={{ color: 'var(--text-primary)' }}>7 blocos objetivos</strong>; você preenche no seu ritmo e pode revisar a qualquer momento.
            </p>
            <div className="sk-card-elevated px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Dica de ouro:</strong> concentre-se no problema e nas metas — escolhas de stack e bibliotecas entram apenas na Etapa 4 (Arquitetura).
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold">Roteiro desta etapa</h3>
              <ol className="space-y-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {[
                  ['1.1', 'Qual dor ou gargalo motivou este projeto?'],
                  ['1.2', 'Quais resultados concretos queremos atingir?'],
                  ['1.3', 'Quem vai operar ou se beneficiar do sistema?'],
                  ['1.4', 'O que faz parte desta entrega e o que fica de fora?'],
                  ['1.5', 'Quais limitações de prazo, custo ou infra existem?'],
                  ['1.6', 'Quais premissas estamos assumindo como verdade?'],
                  ['1.7', 'Quais riscos podem comprometer a entrega?'],
                ].map(([code, q]) => (
                  <li key={code}>
                    <button
                      type="button"
                      onClick={() => onStepChange(code)}
                      className="hover:underline text-left cursor-pointer"
                    >
                      <span className="font-mono font-semibold mr-3" style={{ color: 'var(--accent)' }}>
                        {code}
                      </span>
                      {q}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button type="button" onClick={onGoBackInicio} className="sk-btn-ghost">
                <ArrowLeft className="w-4 h-4" />
                Início
              </button>
              <button type="button" onClick={() => onStepChange('1.1')} className="sk-btn-primary">
                Começar
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {step === '1.1' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="CONTEXTO · BLOCO 1.1 · CENÁRIO & DOR"
            stepNumber="1.1"
            title="Qual dor ou gargalo motivou este projeto?"
            subtitle="Descreva o atrito operacional atual antes de pensar em telas ou ferramentas."
          />

          <Field
            label="Descrição do gargalo"
            hint="O que trava, atrasa ou falha hoje no processo? Se tiver números, inclua."
          >
            <textarea
              rows={4}
              className="sk-input"
              value={brd.problem.description}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  brd: { ...p.brd, problem: { ...p.brd.problem, description: e.target.value } },
                }))
              }
              placeholder="Ex.: Demandas de clientes ficam espalhadas entre e-mails e mensagens soltas, causando retrabalho e atrasos..."
            />
          </Field>

          <Field label="Quem é impactado?" hint="Operadores, equipe interna, clientes ou parceiros?">
            <textarea
              rows={3}
              className="sk-input"
              value={brd.problem.affectedPeople}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  brd: { ...p.brd, problem: { ...p.brd.problem, affectedPeople: e.target.value } },
                }))
              }
              placeholder="Ex.: Profissionais que gerenciam vários projetos em paralelo e clientes aguardando entregas..."
            />
          </Field>

          <Field label="Como isso é contornado hoje?" hint="Qual planilha, documento solto ou processo manual sustenta a rotina atual?">
            <textarea
              rows={3}
              className="sk-input"
              value={brd.problem.currentWorkaround}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  brd: { ...p.brd, problem: { ...p.brd.problem, currentWorkaround: e.target.value } },
                }))
              }
              placeholder="Ex.: Documento de texto atualizado manualmente toda segunda-feira cruzando e-mails antigos..."
            />
          </Field>
        </div>
      )}

      {step === '1.2' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="CONTEXTO · BLOCO 1.2 · METAS & SUCESSO"
            stepNumber="1.2"
            title="Quais resultados concretos queremos atingir?"
            subtitle="Cadastre de 1 a 7 metas verificáveis com indicador de medição e alvo numérico."
          />

          <div className="space-y-4">
            {brd.objectives.map((obj, idx) => (
              <div key={obj.id} className="sk-card-elevated p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    Objetivo {idx + 1}
                  </span>
                  {brd.objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: { ...p.brd, objectives: p.brd.objectives.filter((o) => o.id !== obj.id) },
                        }))
                      }
                      className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <Field label="O que se quer alcançar">
                  <input
                    className="sk-input"
                    value={obj.goal}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        brd: {
                          ...p.brd,
                          objectives: p.brd.objectives.map((o) =>
                            o.id === obj.id ? { ...o, goal: e.target.value } : o
                          ),
                        },
                      }))
                    }
                    placeholder="Ex.: Consolidar todas as entregas ativas em uma visão única"
                  />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Field label="Como medir">
                    <input
                      className="sk-input"
                      value={obj.metric}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            objectives: p.brd.objectives.map((o) =>
                              o.id === obj.id ? { ...o, metric: e.target.value } : o
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: Tempo para montar o plano da semana"
                    />
                  </Field>
                  <Field label="Meta">
                    <input
                      className="sk-input"
                      value={obj.target}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            objectives: p.brd.objectives.map((o) =>
                              o.id === obj.id ? { ...o, target: e.target.value } : o
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: menos de 3 minutos"
                    />
                  </Field>
                  <Field label="Prioridade">
                    <select
                      className="sk-input"
                      value={obj.priority}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            objectives: p.brd.objectives.map((o) =>
                              o.id === obj.id ? { ...o, priority: e.target.value as Priority } : o
                            ),
                          },
                        }))
                      }
                    >
                      <option value="Alta">Alta</option>
                      <option value="Média">Média</option>
                      <option value="Baixa">Baixa</option>
                    </select>
                  </Field>
                </div>
              </div>
            ))}
          </div>

          {brd.objectives.length < 7 && (
            <button
              type="button"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  brd: {
                    ...p.brd,
                    objectives: [
                      ...p.brd.objectives,
                      { id: createId('obj'), goal: '', metric: '', target: '', priority: 'Média' },
                    ],
                  },
                }))
              }
              className="sk-btn-ghost"
            >
              <Plus className="w-4 h-4" />
              Adicionar objetivo
            </button>
          )}
        </div>
      )}

      {step === '1.3' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="POR QUÊ · ETAPA 1.3 · PESSOAS"
            stepNumber="1.3"
            title="Quem está envolvido?"
            subtitle="Mapeie usuários diretos, tomadores de decisão e pessoas impactadas pelo projeto."
          />

          <div className="space-y-3">
            {brd.stakeholders.map((stk) => (
              <div key={stk.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-3">
                  <Field label="Pessoa / Perfil">
                    <input
                      className="sk-input"
                      value={stk.name}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            stakeholders: p.brd.stakeholders.map((s) =>
                              s.id === stk.id ? { ...s, name: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: Dev autônomo"
                    />
                  </Field>
                </div>
                <div className="md:col-span-3">
                  <Field label="Papel">
                    <input
                      className="sk-input"
                      value={stk.role}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            stakeholders: p.brd.stakeholders.map((s) =>
                              s.id === stk.id ? { ...s, role: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      placeholder="Usuário principal"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Principal necessidade">
                    <input
                      className="sk-input"
                      value={stk.need}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            stakeholders: p.brd.stakeholders.map((s) =>
                              s.id === stk.id ? { ...s, need: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      placeholder="Ver prioridades do dia em segundos"
                    />
                  </Field>
                </div>
                <div className="md:col-span-2 flex items-center gap-2">
                  <select
                    className="sk-input"
                    value={stk.influence}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        brd: {
                          ...p.brd,
                          stakeholders: p.brd.stakeholders.map((s) =>
                            s.id === stk.id ? { ...s, influence: e.target.value as Priority } : s
                          ),
                        },
                      }))
                    }
                  >
                    <option value="Alta">Alta</option>
                    <option value="Média">Média</option>
                    <option value="Baixa">Baixa</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        brd: { ...p.brd, stakeholders: p.brd.stakeholders.filter((s) => s.id !== stk.id) },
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
                brd: {
                  ...p.brd,
                  stakeholders: [
                    ...p.brd.stakeholders,
                    { id: createId('stk'), name: '', role: '', need: '', influence: 'Alta' },
                  ],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar pessoa / perfil
          </button>
        </div>
      )}

      {step === '1.4' && (
        <div className="sk-card p-6 sm:p-7 space-y-6">
          <StepHeaderCard
            badge="POR QUÊ · ETAPA 1.4 · LIMITES DO PROJETO"
            stepNumber="1.4"
            title="O que entra e o que fica de fora?"
            subtitle="Dizer explicitamente o que NÃO será construído evita que o agente de IA inflacione o projeto."
          />

          <StringListEditor
            label="O que ENTRA nesta versão (No escopo)"
            hint="Principais entregas garantidas para esta versão."
            items={brd.scope.inScope}
            placeholder="Ex.: Quadro visual com drag-and-drop e limite de WIP"
            tone="positive"
            onChange={(inScope) =>
              onUpdateProject((p) => ({ ...p, brd: { ...p.brd, scope: { ...p.brd.scope, inScope } } }))
            }
          />

          <StringListEditor
            label="O que FICA DE FORA (Fora de escopo)"
            hint="Tudo que o agente de IA NÃO deve tentar criar agora."
            items={brd.scope.outOfScope}
            placeholder="Ex.: App mobile nativo, cobrança SaaS, chat em tempo real"
            tone="negative"
            onChange={(outOfScope) =>
              onUpdateProject((p) => ({ ...p, brd: { ...p.brd, scope: { ...p.brd.scope, outOfScope } } }))
            }
          />
        </div>
      )}

      {step === '1.5' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="POR QUÊ · ETAPA 1.5 · RESTRIÇÕES"
            stepNumber="1.5"
            title="Existe algum limite que não se pode ultrapassar?"
            subtitle="Prazo, orçamento, equipe, infraestrutura obrigatória (ex.: Docker local) ou compliance."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Prazo desejado">
              <input
                className="sk-input"
                value={brd.constraints.timeline}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    brd: { ...p.brd, constraints: { ...p.brd.constraints, timeline: e.target.value } },
                  }))
                }
                placeholder="Ex.: MVP em 1 semana"
              />
            </Field>
            <Field label="Orçamento / Custo de infra">
              <input
                className="sk-input"
                value={brd.constraints.budget}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    brd: { ...p.brd, constraints: { ...p.brd.constraints, budget: e.target.value } },
                  }))
                }
                placeholder="Ex.: Custo zero (self-hosted em Docker)"
              />
            </Field>
            <Field label="Equipe disponível">
              <input
                className="sk-input"
                value={brd.constraints.team}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    brd: { ...p.brd, constraints: { ...p.brd.constraints, team: e.target.value } },
                  }))
                }
                placeholder="Ex.: 1 pessoa + Agente de IA"
              />
            </Field>
            <Field label="Regras obrigatórias / Compliance">
              <input
                className="sk-input"
                value={brd.constraints.mandatoryRules}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    brd: { ...p.brd, constraints: { ...p.brd.constraints, mandatoryRules: e.target.value } },
                  }))
                }
                placeholder="Ex.: LGPD, rodar 100% offline/local"
              />
            </Field>
          </div>

          <Field label="Outros limites inegociáveis">
            <textarea
              rows={3}
              className="sk-input"
              value={brd.constraints.hardLimits}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  brd: { ...p.brd, constraints: { ...p.brd.constraints, hardLimits: e.target.value } },
                }))
              }
              placeholder="Ex.: Não depender de APIs pagas nem exigir login para começar a usar."
            />
          </Field>
        </div>
      )}

      {step === '1.6' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="POR QUÊ · ETAPA 1.6 · SUPOSIÇÕES"
            stepNumber="1.6"
            title="O que você está supondo?"
            subtitle="Premissas assumidas como verdade hoje que simplificam o projeto — e como validá-las."
          />

          <div className="space-y-3">
            {brd.assumptions.map((item) => (
              <div key={item.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-6">
                  <Field label="Suposição">
                    <input
                      className="sk-input"
                      value={item.statement}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            assumptions: p.brd.assumptions.map((a) =>
                              a.id === item.id ? { ...a, statement: e.target.value } : a
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: Uso inicial individual em navegador moderno"
                    />
                  </Field>
                </div>
                <div className="md:col-span-5">
                  <Field label="Como validar">
                    <input
                      className="sk-input"
                      value={item.validationPlan}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            assumptions: p.brd.assumptions.map((a) =>
                              a.id === item.id ? { ...a, validationPlan: e.target.value } : a
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: Testar em Chrome, Firefox e celular"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        brd: { ...p.brd, assumptions: p.brd.assumptions.filter((a) => a.id !== item.id) },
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
                brd: {
                  ...p.brd,
                  assumptions: [...p.brd.assumptions, { id: createId('ass'), statement: '', validationPlan: '' }],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar suposição
          </button>
        </div>
      )}

      {step === '1.7' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="POR QUÊ · ETAPA 1.7 · RISCOS"
            stepNumber="1.7"
            title="O que pode dar errado?"
            subtitle="Antecipe riscos técnicos ou de uso e defina uma mitigação simples."
          />

          <div className="space-y-3">
            {brd.risks.map((item) => (
              <div key={item.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-5">
                  <Field label="Risco">
                    <input
                      className="sk-input"
                      value={item.risk}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            risks: p.brd.risks.map((r) => (r.id === item.id ? { ...r, risk: e.target.value } : r)),
                          },
                        }))
                      }
                      placeholder="Ex.: Perda de dados ao limpar cache"
                    />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Impacto">
                    <select
                      className="sk-input"
                      value={item.impact}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            risks: p.brd.risks.map((r) =>
                              r.id === item.id ? { ...r, impact: e.target.value as Priority } : r
                            ),
                          },
                        }))
                      }
                    >
                      <option value="Alta">Alta</option>
                      <option value="Média">Média</option>
                      <option value="Baixa">Baixa</option>
                    </select>
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Mitigação">
                    <input
                      className="sk-input"
                      value={item.mitigation}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          brd: {
                            ...p.brd,
                            risks: p.brd.risks.map((r) =>
                              r.id === item.id ? { ...r, mitigation: e.target.value } : r
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: Botão de exportar/importar JSON"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        brd: { ...p.brd, risks: p.brd.risks.filter((r) => r.id !== item.id) },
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
                brd: {
                  ...p.brd,
                  risks: [...p.brd.risks, { id: createId('rsk'), risk: '', impact: 'Média', mitigation: '' }],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar risco
          </button>
        </div>
      )}

      {step === 'revisao' && (
        <PhaseReviewBox
          project={project}
          docKey="brd"
          title="Revisão da Etapa 1 · Contexto (BRD)"
          nextPhaseLabel="Etapa 2: Produto (PRD)"
          onSetDocStatus={onSetDocStatus}
          onGoNextPhase={onGoNextPhase}
        />
      )}

      {/* Footer nav for middle steps */}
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
