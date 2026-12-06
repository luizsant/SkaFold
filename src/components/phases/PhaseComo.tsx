import { ArrowLeft, ArrowRight, Check, Layers, Plus, ShieldCheck, Sparkles, Star, Trash2 } from 'lucide-react'
import { createId } from '../../data/presets'
import {
  FULLSTACK_SECURITY_IDS,
  getSafeSecurity,
  LOCAL_FIRST_SECURITY_IDS,
  SECURITY_CONTROLS,
} from '../../data/securityControls'
import { STACK_BLUEPRINTS, StackBlueprint } from '../../data/stackBlueprints'
import { DataSensitivity, DependencyCategory, DocKey, DocStatus, SkaFoldProject } from '../../types/project'
import { Field, StepHeaderCard } from '../ui/FormControls'
import { PhaseReviewBox } from './PhaseReviewBox'

export const COMO_STEPS = [
  { id: 'intro', code: 'Intro', label: 'Visão geral' },
  { id: '4.1', code: '4.1', label: 'Arquitetura' },
  { id: '4.2', code: '4.2', label: 'Stack' },
  { id: '4.3', code: '4.3', label: 'Dependências' },
  { id: '4.4', code: '4.4', label: 'Modelo de dados' },
  { id: '4.5', code: '4.5', label: 'Integrações & Env' },
  { id: '4.6', code: '4.6', label: 'ADRs' },
  { id: '4.7', code: '4.7', label: 'Segurança' },
  { id: 'revisao', code: '★', label: 'Revisão' },
] as const

interface PhaseComoProps {
  project: SkaFoldProject
  step: string
  onStepChange: (step: string) => void
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoPrevPhase: () => void
  onGoNextPhase: () => void
}

export function PhaseComo({
  project,
  step,
  onStepChange,
  onUpdateProject,
  onSetDocStatus,
  onGoPrevPhase,
  onGoNextPhase,
}: PhaseComoProps) {
  const { trd } = project
  const security = getSafeSecurity(trd.security)
  const stepIdx = Math.max(0, COMO_STEPS.findIndex((s) => s.id === step))

  const stepFilled: Record<string, boolean> = {
    '4.1': Boolean(trd.architecture.pattern.trim() || trd.architecture.summary.trim()),
    '4.2': Boolean(trd.stack.frontend.trim() || trd.stack.backend.trim()),
    '4.3': trd.dependencies.length > 0,
    '4.4': trd.dataModel.length > 0,
    '4.5': trd.integrations.length > 0,
    '4.6': trd.adrs.length > 0,
    '4.7': security.selectedControlIds.length > 0 || security.accessRoles.length > 0 || Boolean(security.lgpdNotes.trim()),
  }
  const filledCount = Object.values(stepFilled).filter(Boolean).length
  const pct = Math.round((filledCount / 7) * 100)

  const updateSecurity = (patch: Partial<typeof security>) => {
    onUpdateProject((p) => ({
      ...p,
      trd: {
        ...p.trd,
        security: { ...getSafeSecurity(p.trd.security), ...patch },
      },
    }))
  }

  const toggleSecurityControl = (controlId: string) => {
    const exists = security.selectedControlIds.includes(controlId)
    const selectedControlIds = exists
      ? security.selectedControlIds.filter((id) => id !== controlId)
      : [...security.selectedControlIds, controlId]
    updateSecurity({ selectedControlIds })
  }

  const goPrev = () => {
    if (stepIdx <= 0) onGoPrevPhase()
    else onStepChange(COMO_STEPS[stepIdx - 1].id)
  }

  const goNext = () => {
    if (stepIdx < COMO_STEPS.length - 1) onStepChange(COMO_STEPS[stepIdx + 1].id)
  }

  const applyBlueprint = (bp: StackBlueprint) => {
    const hasExisting =
      Boolean(trd.architecture.pattern.trim()) ||
      Boolean(trd.stack.frontend.trim()) ||
      trd.dependencies.length > 0
    if (
      hasExisting &&
      !window.confirm(
        `Aplicar o blueprint "${bp.name}"? Isso substituirá os campos atuais da Fase 4 (Como / TRD).`
      )
    ) {
      return
    }
    onUpdateProject((p) => ({
      ...p,
      trd: bp.buildTrd(),
    }))
    onStepChange('4.1')
  }

  return (
    <div className="space-y-5">
      <div className="sk-card px-4 py-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Etapa 4: Arquitetura &amp; Dependências (TRD)</span>
          <span style={{ color: 'var(--text-muted)' }}>
            {filledCount} de 7 blocos preenchidos · {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-elevated)' }}>
          <div className="h-full rounded-full transition-all duration-300 sk-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {COMO_STEPS.filter((s) => s.id !== 'intro').map((s) => {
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
                4
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  FASE 4 DE 5 · TRD
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">Como o sistema será construído</h2>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Agora entramos na engenharia: arquitetura, estrutura de pastas, stack, dependências exatas, dados e decisões técnicas (ADRs).
                </p>
              </div>
            </div>
          </div>

          <div className="sk-card p-6 space-y-5">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Listar explicitamente as <strong style={{ color: 'var(--text-primary)' }}>dependências aprovadas</strong> e a{' '}
              <strong style={{ color: 'var(--text-primary)' }}>árvore de pastas</strong> evita que a IA instale pacotes desnecessários ou misture responsabilidades.
            </p>

            {/* 1-Click Stack Blueprints */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h3 className="text-sm font-bold">Blueprints de Arquitetura & Stack em 1 clique</h3>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Escolha um modelo pronto para pré-preencher arquitetura, pastas, stack, dependências, variáveis .env e ADR inicial — depois você personaliza como quiser.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {STACK_BLUEPRINTS.map((bp) => (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => applyBlueprint(bp)}
                    className="sk-card-elevated p-4 text-left space-y-2.5 cursor-pointer transition-colors hover:border-[var(--accent-border)] flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent)' }}>
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span>{bp.name}</span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {bp.tagline}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {bp.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full text-[10px] font-mono"
                          style={{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button type="button" onClick={onGoPrevPhase} className="sk-btn-ghost">
                <ArrowLeft className="w-4 h-4" />
                Voltar à Fase 3
              </button>
              <button type="button" onClick={() => onStepChange('4.1')} className="sk-btn-primary">
                Começar manualmente
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {step === '4.1' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="COMO · ETAPA 4.1 · ARQUITETURA"
            stepNumber="4.1"
            title="Arquitetura geral & estrutura de pastas"
            subtitle="Escolha o estilo arquitetural e mostre como o repositório deve ser organizado."
          />

          <Field label="Padrão arquitetural">
            <input
              className="sk-input"
              value={trd.architecture.pattern}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  trd: { ...p.trd, architecture: { ...p.trd.architecture, pattern: e.target.value } },
                }))
              }
              placeholder="Ex.: SPA React + API REST Fastify + PostgreSQL em Docker Compose"
            />
          </Field>

          <Field label="Resumo arquitetural">
            <textarea
              rows={3}
              className="sk-input"
              value={trd.architecture.summary}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  trd: { ...p.trd, architecture: { ...p.trd.architecture, summary: e.target.value } },
                }))
              }
              placeholder="Explique as camadas principais e como elas conversam..."
            />
          </Field>

          <Field label="Estrutura de pastas esperada">
            <textarea
              rows={6}
              className="sk-input font-mono text-xs"
              value={trd.architecture.folderStructure}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  trd: { ...p.trd, architecture: { ...p.trd.architecture, folderStructure: e.target.value } },
                }))
              }
              placeholder={`src/\n  types/\n  components/\n  services/\nDockerfile\ndocker-compose.yml`}
            />
          </Field>

          <Field label="Fluxo de dados principal">
            <input
              className="sk-input"
              value={trd.architecture.dataFlow}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  trd: { ...p.trd, architecture: { ...p.trd.architecture, dataFlow: e.target.value } },
                }))
              }
              placeholder="Ex.: UI -> Service API -> Validação Zod -> Repositório -> Postgres"
            />
          </Field>
        </div>
      )}

      {step === '4.2' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="COMO · ETAPA 4.2 · STACK TECNOLÓGICA"
            stepNumber="4.2"
            title="Stack tecnológica do projeto"
            subtitle="Defina cada camada claramente; se algo não existir (ex.: sem auth), diga explicitamente."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Frontend">
              <input
                className="sk-input"
                value={trd.stack.frontend}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, trd: { ...p.trd, stack: { ...p.trd.stack, frontend: e.target.value } } }))
                }
                placeholder="Ex.: React 19 + TypeScript + Vite + Tailwind CSS v4"
              />
            </Field>
            <Field label="Backend">
              <input
                className="sk-input"
                value={trd.stack.backend}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, trd: { ...p.trd, stack: { ...p.trd.stack, backend: e.target.value } } }))
                }
                placeholder="Ex.: Node.js 22 + Fastify (ou Local-First sem backend)"
              />
            </Field>
            <Field label="Banco de dados / Persistência">
              <input
                className="sk-input"
                value={trd.stack.database}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, trd: { ...p.trd, stack: { ...p.trd.stack, database: e.target.value } } }))
                }
                placeholder="Ex.: PostgreSQL 16 + Drizzle ORM (ou localStorage + JSON)"
              />
            </Field>
            <Field label="Autenticação & Permissões">
              <input
                className="sk-input"
                value={trd.stack.auth}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, trd: { ...p.trd, stack: { ...p.trd.stack, auth: e.target.value } } }))
                }
                placeholder="Ex.: JWT HttpOnly (ou Não se aplica na v1)"
              />
            </Field>
            <Field label="Infraestrutura / Docker / Deploy">
              <input
                className="sk-input"
                value={trd.stack.infrastructure}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    trd: { ...p.trd, stack: { ...p.trd.stack, infrastructure: e.target.value } },
                  }))
                }
                placeholder="Ex.: Docker multi-stage + docker-compose + Nginx"
              />
            </Field>
            <Field label="Testes automatizados">
              <input
                className="sk-input"
                value={trd.stack.testing}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, trd: { ...p.trd, stack: { ...p.trd.stack, testing: e.target.value } } }))
                }
                placeholder="Ex.: Vitest + Testing Library + tsc -b"
              />
            </Field>
          </div>
          <Field label="Observabilidade / Logs">
            <input
              className="sk-input"
              value={trd.stack.observability}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  trd: { ...p.trd, stack: { ...p.trd.stack, observability: e.target.value } },
                }))
              }
              placeholder="Ex.: Logs estruturados JSON + endpoint /health"
            />
          </Field>
        </div>
      )}

      {step === '4.3' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="COMO · ETAPA 4.3 · DEPENDÊNCIAS"
            stepNumber="4.3"
            title="Dependências & pacotes aprovados"
            subtitle="Liste as bibliotecas que o agente deve usar e o que deve evitar."
          />

          <div className="space-y-3">
            {trd.dependencies.map((dep) => (
              <div key={dep.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-3">
                  <Field label="Pacote">
                    <input
                      className="sk-input font-mono"
                      value={dep.name}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            dependencies: p.trd.dependencies.map((d) =>
                              d.id === dep.id ? { ...d, name: e.target.value } : d
                            ),
                          },
                        }))
                      }
                      placeholder="lucide-react"
                    />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Categoria">
                    <select
                      className="sk-input"
                      value={dep.category}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            dependencies: p.trd.dependencies.map((d) =>
                              d.id === dep.id ? { ...d, category: e.target.value as DependencyCategory } : d
                            ),
                          },
                        }))
                      }
                    >
                      <option value="Frontend">Frontend</option>
                      <option value="Backend">Backend</option>
                      <option value="Banco/ORM">Banco/ORM</option>
                      <option value="Infra/DevOps">Infra/DevOps</option>
                      <option value="Qualidade">Qualidade</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Versão">
                    <input
                      className="sk-input font-mono"
                      value={dep.version}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            dependencies: p.trd.dependencies.map((d) =>
                              d.id === dep.id ? { ...d, version: e.target.value } : d
                            ),
                          },
                        }))
                      }
                      placeholder="^0.469.0"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Finalidade">
                    <input
                      className="sk-input"
                      value={dep.purpose}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            dependencies: p.trd.dependencies.map((d) =>
                              d.id === dep.id ? { ...d, purpose: e.target.value } : d
                            ),
                          },
                        }))
                      }
                      placeholder="Ícones leves e consistentes"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        trd: { ...p.trd, dependencies: p.trd.dependencies.filter((d) => d.id !== dep.id) },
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
                trd: {
                  ...p.trd,
                  dependencies: [
                    ...p.trd.dependencies,
                    { id: createId('dep'), name: '', category: 'Frontend', version: 'latest', purpose: '' },
                  ],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar dependência
          </button>

          <Field label="Pacotes ou abordagens a EVITAR">
            <input
              className="sk-input"
              value={trd.avoidPackages}
              onChange={(e) =>
                onUpdateProject((p) => ({ ...p, trd: { ...p.trd, avoidPackages: e.target.value } }))
              }
              placeholder="Ex.: Evitar Redux, Moment.js, jQuery ou bibliotecas pesadas de UI"
            />
          </Field>
        </div>
      )}

      {step === '4.4' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="COMO · ETAPA 4.4 · MODELO DE DADOS"
            stepNumber="4.4"
            title="Entidades e relacionamentos"
            subtitle="Quais dados o sistema armazena e como eles se conectam?"
          />

          <div className="space-y-3">
            {trd.dataModel.map((ent) => (
              <div key={ent.id} className="sk-card-elevated p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-4">
                    <Field label="Entidade / Tabela">
                      <input
                        className="sk-input font-semibold"
                        value={ent.entity}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            trd: {
                              ...p.trd,
                              dataModel: p.trd.dataModel.map((e2) => (e2.id === ent.id ? { ...e2, entity: e.target.value } : e2)),
                            },
                          }))
                        }
                        placeholder="Ex.: Card"
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-7">
                    <Field label="Relacionamentos">
                      <input
                        className="sk-input"
                        value={ent.relations}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            trd: {
                              ...p.trd,
                              dataModel: p.trd.dataModel.map((e2) =>
                                e2.id === ent.id ? { ...e2, relations: e.target.value } : e2
                              ),
                            },
                          }))
                        }
                        placeholder="Ex.: N:1 com Column"
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: { ...p.trd, dataModel: p.trd.dataModel.filter((e2) => e2.id !== ent.id) },
                        }))
                      }
                      className="p-2.5 rounded-xl border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <Field label="Campos principais">
                  <input
                    className="sk-input font-mono text-xs"
                    value={ent.fields}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        trd: {
                          ...p.trd,
                          dataModel: p.trd.dataModel.map((e2) => (e2.id === ent.id ? { ...e2, fields: e.target.value } : e2)),
                        },
                      }))
                    }
                    placeholder="id, title, status, priority, createdAt, updatedAt"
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
                trd: { ...p.trd, dataModel: [...p.trd.dataModel, { id: createId('ent'), entity: '', fields: '', relations: '' }] },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar entidade
          </button>
        </div>
      )}

      {step === '4.5' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="COMO · ETAPA 4.5 · INTEGRAÇÕES & ENV"
            stepNumber="4.5"
            title="Integrações externas & variáveis de ambiente"
            subtitle="Documente serviços conectados e nomes das variáveis (.env) — nunca coloque segredos reais aqui."
          />

          <div className="space-y-3">
            {trd.integrations.map((item) => (
              <div key={item.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-3">
                  <Field label="Serviço / API">
                    <input
                      className="sk-input"
                      value={item.service}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            integrations: p.trd.integrations.map((x) =>
                              x.id === item.id ? { ...x, service: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: PostgreSQL / OpenAI"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Finalidade">
                    <input
                      className="sk-input"
                      value={item.purpose}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            integrations: p.trd.integrations.map((x) =>
                              x.id === item.id ? { ...x, purpose: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Persistência de dados"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Variáveis (.env)">
                    <input
                      className="sk-input font-mono text-xs"
                      value={item.envVars}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            integrations: p.trd.integrations.map((x) =>
                              x.id === item.id ? { ...x, envVars: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="DATABASE_URL, APP_PORT"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        trd: { ...p.trd, integrations: p.trd.integrations.filter((x) => x.id !== item.id) },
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
                trd: {
                  ...p.trd,
                  integrations: [...p.trd.integrations, { id: createId('int'), service: '', purpose: '', envVars: '' }],
                },
              }))
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar integração
          </button>
        </div>
      )}

      {step === '4.6' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="COMO · ETAPA 4.6 · DECISÕES TÉCNICAS (ADRs)"
            stepNumber="4.6"
            title="Architecture Decision Records (ADRs)"
            subtitle="Registre as decisões técnicas importantes e seus motivos. Elas aparecem também no Painel do Projeto."
          />

          <div className="space-y-4">
            {trd.adrs.map((adr) => (
              <div key={adr.id} className="sk-card-elevated p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-2">
                    <Field label="Código">
                      <input
                        className="sk-input font-mono"
                        value={adr.code}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            trd: { ...p.trd, adrs: p.trd.adrs.map((a) => (a.id === adr.id ? { ...a, code: e.target.value } : a)) },
                          }))
                        }
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-6">
                    <Field label="Título da decisão">
                      <input
                        className="sk-input"
                        value={adr.title}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            trd: { ...p.trd, adrs: p.trd.adrs.map((a) => (a.id === adr.id ? { ...a, title: e.target.value } : a)) },
                          }))
                        }
                        placeholder="Ex.: Servir SPA em Nginx Alpine via Docker multi-stage"
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-3">
                    <Field label="Status">
                      <select
                        className="sk-input"
                        value={adr.status}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            trd: {
                              ...p.trd,
                              adrs: p.trd.adrs.map((a) =>
                                a.id === adr.id
                                  ? { ...a, status: e.target.value as 'Aceita' | 'Proposta' | 'Substituída' }
                                  : a
                              ),
                            },
                          }))
                        }
                      >
                        <option value="Aceita">Aceita</option>
                        <option value="Proposta">Proposta</option>
                        <option value="Substituída">Substituída</option>
                      </select>
                    </Field>
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject((p) => ({ ...p, trd: { ...p.trd, adrs: p.trd.adrs.filter((a) => a.id !== adr.id) } }))
                      }
                      className="p-2.5 rounded-xl border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field label="Contexto">
                    <textarea
                      rows={2}
                      className="sk-input"
                      value={adr.context}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: { ...p.trd, adrs: p.trd.adrs.map((a) => (a.id === adr.id ? { ...a, context: e.target.value } : a)) },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Decisão tomada">
                    <textarea
                      rows={2}
                      className="sk-input"
                      value={adr.decision}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: { ...p.trd, adrs: p.trd.adrs.map((a) => (a.id === adr.id ? { ...a, decision: e.target.value } : a)) },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Alternativas descartadas">
                    <input
                      className="sk-input"
                      value={adr.alternatives}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            adrs: p.trd.adrs.map((a) => (a.id === adr.id ? { ...a, alternatives: e.target.value } : a)),
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Consequências / Trade-offs">
                    <input
                      className="sk-input"
                      value={adr.consequences}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          trd: {
                            ...p.trd,
                            adrs: p.trd.adrs.map((a) => (a.id === adr.id ? { ...a, consequences: e.target.value } : a)),
                          },
                        }))
                      }
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => {
                const nextNum = String(p.trd.adrs.length + 1).padStart(2, '0')
                return {
                  ...p,
                  trd: {
                    ...p.trd,
                    adrs: [
                      ...p.trd.adrs,
                      {
                        id: createId('adr'),
                        code: `ADR-${nextNum}`,
                        title: '',
                        status: 'Aceita',
                        context: '',
                        decision: '',
                        alternatives: '',
                        consequences: '',
                      },
                    ],
                  },
                }
              })
            }
            className="sk-btn-ghost"
          >
            <Plus className="w-4 h-4" />
            Adicionar ADR
          </button>
        </div>
      )}

      {step === '4.7' && (
        <div className="sk-card p-6 sm:p-7 space-y-6">
          <StepHeaderCard
            badge="ARQUITETURA · BLOCO 4.7 · SEGURANÇA & PRIVACIDADE"
            stepNumber="4.7"
            title="Segurança, Privacidade (LGPD) & Hardening"
            subtitle="Defina a sensibilidade dos dados, papéis de acesso (RBAC / anti-IDOR) e os controles OWASP + Docker que serão gravados em docs/08-SEGURANCA.md e no Prompt Mestre."
          />

          {/* Data Sensitivity */}
          <Field
            label="Classificação dos dados tratados"
            hint="Quanto mais sensível o dado, mais rigorosa será a auditoria automática do SkaFold."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  'Públicos / Locais',
                  'Dados Pessoais (LGPD / PII)',
                  'Financeiros / Pagamentos',
                  'Sensíveis (Saúde / Documentos / Credenciais)',
                ] as DataSensitivity[]
              ).map((level) => {
                const active = security.dataSensitivity === level
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => updateSecurity({ dataSensitivity: level })}
                    className="text-left px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {level}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field
            label="Privacidade, LGPD & Retenção de dados"
            hint="Ex.: Quais campos são pessoais, se precisa de consentimento, exclusão de conta ou criptografia."
          >
            <textarea
              rows={2}
              className="sk-input"
              value={security.lgpdNotes}
              onChange={(e) => updateSecurity({ lgpdNotes: e.target.value })}
              placeholder="Ex.: Armazenamento 100% local sem telemetria; ou dados de clientes criptografados em trânsito (TLS) com opção de exclusão definitiva."
            />
          </Field>

          {/* OWASP & Docker Checklist */}
          <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" style={{ color: 'var(--success)' }} />
                <h3 className="text-sm font-bold">
                  Checklist OWASP + Docker Hardening ({security.selectedControlIds.length}/{SECURITY_CONTROLS.length})
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => updateSecurity({ selectedControlIds: [...LOCAL_FIRST_SECURITY_IDS] })}
                  className="sk-btn-ghost text-[11px] py-1 px-2.5"
                >
                  Preset Local-First
                </button>
                <button
                  type="button"
                  onClick={() => updateSecurity({ selectedControlIds: [...FULLSTACK_SECURITY_IDS] })}
                  className="sk-btn-ghost text-[11px] py-1 px-2.5"
                >
                  Preset Fullstack / Produção (Todos)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {SECURITY_CONTROLS.map((ctrl) => {
                const active = security.selectedControlIds.includes(ctrl.id)
                return (
                  <button
                    key={ctrl.id}
                    type="button"
                    onClick={() => toggleSecurityControl(ctrl.id)}
                    className="text-left p-3.5 rounded-xl border cursor-pointer transition-colors flex items-start justify-between gap-3"
                    style={{
                      background: active ? 'var(--success-soft)' : 'var(--bg-surface-elevated)',
                      borderColor: active ? 'var(--success-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded"
                          style={{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}
                        >
                          {ctrl.category}
                        </span>
                        <span className="text-xs font-bold">{ctrl.title}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {ctrl.summary}
                      </p>
                    </div>
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center border shrink-0 mt-0.5"
                      style={{
                        background: active ? 'var(--success-solid)' : 'transparent',
                        borderColor: active ? 'var(--success-solid)' : 'var(--border-strong)',
                        color: 'var(--success-ink)',
                      }}
                    >
                      {active && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* RBAC / Access Roles Matrix */}
          <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">Matriz de Acesso (RBAC / Multi-tenant / Anti-IDOR)</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Defina papéis e o que cada perfil pode acessar para evitar vazamento entre usuários.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSecurity({
                    accessRoles: [
                      ...security.accessRoles,
                      { id: createId('role'), role: '', permissions: '', isolationRule: '' },
                    ],
                  })
                }
                className="sk-btn-ghost text-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar papel
              </button>
            </div>

            {security.accessRoles.map((r) => (
              <div key={r.id} className="sk-card-elevated p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-3">
                  <Field label="Papel / Perfil">
                    <input
                      className="sk-input"
                      value={r.role}
                      onChange={(e) =>
                        updateSecurity({
                          accessRoles: security.accessRoles.map((x) =>
                            x.id === r.id ? { ...x, role: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Ex.: Admin / Vendedor"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Permissões">
                    <input
                      className="sk-input"
                      value={r.permissions}
                      onChange={(e) =>
                        updateSecurity({
                          accessRoles: security.accessRoles.map((x) =>
                            x.id === r.id ? { ...x, permissions: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Criar/editar próprios registros; ler relatórios"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Regra de isolamento (anti-IDOR)">
                    <input
                      className="sk-input"
                      value={r.isolationRule}
                      onChange={(e) =>
                        updateSecurity({
                          accessRoles: security.accessRoles.map((x) =>
                            x.id === r.id ? { ...x, isolationRule: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Só acessa registros onde owner_id == auth.uid()"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      updateSecurity({
                        accessRoles: security.accessRoles.filter((x) => x.id !== r.id),
                      })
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Ameaças específicas & Pontos críticos">
              <textarea
                rows={3}
                className="sk-input"
                value={security.threatNotes}
                onChange={(e) => updateSecurity({ threatNotes: e.target.value })}
                placeholder="Ex.: Upload de arquivos maliciosos, webhooks falsificados (validar assinatura HMAC), abuso de endpoints de IA..."
              />
            </Field>
            <Field label="Política de Segredos & Hardening Docker">
              <textarea
                rows={3}
                className="sk-input"
                value={security.secretsAndDockerPolicy}
                onChange={(e) => updateSecurity({ secretsAndDockerPolicy: e.target.value })}
                placeholder="Ex.: Nunca subir .env real; banco acessível apenas na rede interna do Docker Compose; container sem privilégios root."
              />
            </Field>
          </div>
        </div>
      )}

      {step === 'revisao' && (
        <PhaseReviewBox
          project={project}
          docKey="trd"
          title="Revisão da Etapa 4 · Arquitetura (TRD)"
          nextPhaseLabel="Etapa 5: Interface & UX"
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
