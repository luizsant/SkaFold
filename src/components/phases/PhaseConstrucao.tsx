import { useMemo, useState } from 'react'
import {
  Check,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FolderGit2,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { BUILTIN_SKILLS } from '../../data/skillsCatalog'
import { createId } from '../../data/presets'
import { DocKey, ExecutionMode, PhaseId, SkaFoldProject, TargetAgent } from '../../types/project'
import { generateAllAgentReadyFiles } from '../../utils/agentFilesGenerator'
import { ProjectHealthReport } from '../../utils/healthEngine'
import {
  exportProjectJson,
  exportProjectZip,
  generateBrdMarkdown,
  generateConstitutionMarkdown,
  generateDesignMarkdown,
  generateMasterPrompt,
  generatePhasePrompt,
  generatePrdMarkdown,
  generateSecurityMarkdown,
  generateSkillsMarkdown,
  generateTrdMarkdown,
} from '../../utils/promptGenerator'
import { DiagramsSuite } from '../DiagramsSuite'
import { ReadinessAuditCard } from '../ReadinessAuditCard'
import { Field } from '../ui/FormControls'

interface PhaseConstrucaoProps {
  project: SkaFoldProject
  health: ProjectHealthReport
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onJumpTo: (phase: PhaseId, step?: string) => void
}

const AGENTS: TargetAgent[] = [
  'Antigravity',
  'Claude Code',
  'Cursor',
  'Windsurf',
  'GitHub Copilot',
  'Outro / Genérico',
]

const MODES: { id: ExecutionMode; label: string; desc: string }[] = [
  {
    id: 'master_prompt',
    label: 'Prompt Inicial Mestre (Tudo de uma vez)',
    desc: 'Entrega todo o planejamento consolidado com ordem clara para o agente construir o MVP ponta a ponta.',
  },
  {
    id: 'spec_first_files',
    label: 'Spec-First (/docs antes do código)',
    desc: 'Orienta o agente a gravar primeiro `docs/01-BRD.md`..`06-SKILLS` no repositório e depois executar.',
  },
  {
    id: 'phased_prompts',
    label: 'Execução por Marcos (com pausas)',
    desc: 'O agente pausa após cada bloco (Fundação -> Core -> UI -> Docker/QA) pedindo sua validação.',
  },
]

export function PhaseConstrucao({
  project,
  health,
  onUpdateProject,
  onJumpTo,
}: PhaseConstrucaoProps) {
  const [outputTab, setOutputTab] = useState<'master' | 'agent_files' | 'phases' | 'docs' | 'diagrams'>('master')
  const [selectedPhasePrompt, setSelectedPhasePrompt] = useState<DocKey>('brd')
  const [selectedDocPreview, setSelectedDocPreview] = useState<DocKey | 'skills' | 'security'>('brd')
  const [selectedAgentFilePath, setSelectedAgentFilePath] = useState<string>('CLAUDE.md')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [exportingZip, setExportingZip] = useState(false)

  const masterPrompt = useMemo(() => generateMasterPrompt(project), [project])
  const approxTokens = Math.ceil(masterPrompt.length / 4)

  const agentFiles = useMemo(() => generateAllAgentReadyFiles(project), [project])
  const activeAgentFile =
    agentFiles.find((f) => f.path === selectedAgentFilePath) ?? agentFiles[0]

  const phasePromptText = useMemo(
    () => generatePhasePrompt(project, selectedPhasePrompt),
    [project, selectedPhasePrompt]
  )

  const docPreviewText = useMemo(() => {
    switch (selectedDocPreview) {
      case 'brd':
        return generateBrdMarkdown(project)
      case 'prd':
        return generatePrdMarkdown(project)
      case 'constituicao':
        return generateConstitutionMarkdown(project)
      case 'trd':
        return generateTrdMarkdown(project)
      case 'design':
        return generateDesignMarkdown(project)
      case 'skills':
        return generateSkillsMarkdown(project)
      case 'security':
        return generateSecurityMarkdown(project)
    }
  }, [project, selectedDocPreview])

  const copyText = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2200)
  }

  const handleZipExport = async () => {
    setExportingZip(true)
    try {
      await exportProjectZip(project)
      onUpdateProject((p) => ({ ...p, lastBackupAt: new Date().toISOString() }))
    } finally {
      setExportingZip(false)
    }
  }

  const handleJsonExport = () => {
    exportProjectJson(project)
    onUpdateProject((p) => ({ ...p, lastBackupAt: new Date().toISOString() }))
  }

  const toggleSkill = (skillId: string) => {
    onUpdateProject((p) => {
      const exists = p.construcao.selectedSkillIds.includes(skillId)
      const selectedSkillIds = exists
        ? p.construcao.selectedSkillIds.filter((id) => id !== skillId)
        : [...p.construcao.selectedSkillIds, skillId]
      return { ...p, construcao: { ...p.construcao, selectedSkillIds } }
    })
  }

  const currentViewerText =
    outputTab === 'master'
      ? masterPrompt
      : outputTab === 'agent_files'
        ? activeAgentFile?.content ?? ''
        : outputTab === 'phases'
          ? phasePromptText
          : docPreviewText

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="sk-hero rounded-2xl p-6 sm:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
            >
              <Rocket className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--accent)' }}>
                FASE 6 · CONSTRUÇÃO, AGENT-READY & PROMPT INICIAL MESTRE
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Pronto para iniciar o Vibe Coding</h2>
              <p className="text-sm mt-1 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
                Copie o <strong style={{ color: 'var(--text-primary)' }}>Prompt Inicial Mestre</strong> ou baixe o pacote{' '}
                <strong style={{ color: 'var(--text-primary)' }}>Agent-Ready (.zip)</strong> já com{' '}
                <code>CLAUDE.md</code>, <code>AGENTS.md</code>, <code>.cursor/rules</code>, <code>.windsurfrules</code>,{' '}
                <code>.agents/skills/*/SKILL.md</code>, <code>public/logo.svg</code>, <code>.env.example</code> e todos os <code>/docs</code>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText(masterPrompt, 'hero-master')}
              className="sk-btn-primary"
            >
              {copiedId === 'hero-master' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedId === 'hero-master' ? 'Prompt Mestre Copiado!' : 'Copiar Prompt Inicial'}
            </button>
            <button
              type="button"
              onClick={handleZipExport}
              disabled={exportingZip}
              className="sk-btn-ghost"
            >
              <FileArchive className="w-4 h-4" />
              {exportingZip ? 'Gerando ZIP...' : 'Baixar ZIP Agent-Ready'}
            </button>
          </div>
        </div>
      </div>

      {/* Readiness Score + Anti-Hallucination Audit */}
      <ReadinessAuditCard health={health} onJumpTo={onJumpTo} compact />

      {/* Agent & Execution Mode */}
      <div className="sk-card p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Field label="Agente / IDE alvo" hint="O prompt adapta o cabeçalho e o estilo de comando para sua ferramenta.">
            <div className="flex flex-wrap gap-2">
              {AGENTS.map((agent) => {
                const active = project.construcao.targetAgent === agent
                return (
                  <button
                    key={agent}
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({ ...p, construcao: { ...p.construcao, targetAgent: agent } }))
                    }
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {agent}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Modo de execução do prompt">
            <div className="space-y-2">
              {MODES.map((m) => {
                const active = project.construcao.executionMode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({ ...p, construcao: { ...p.construcao, executionMode: m.id } }))
                    }
                    className="w-full text-left p-3 rounded-xl border cursor-pointer transition-colors"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="text-xs font-bold" style={{ color: active ? 'var(--accent)' : 'var(--text-primary)' }}>
                      {m.label}
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {m.desc}
                    </div>
                  </button>
                )
              })}
            </div>
          </Field>
        </div>
      </div>

      {/* Skills Selector */}
      <div className="sk-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h3 className="text-base font-bold">Skills embutidas no Prompt & em .agents/skills/*/SKILL.md</h3>
          </div>
          <span className="text-xs font-mono" style={{ color: 'var(--accent)' }}>
            {project.construcao.selectedSkillIds.length} padrão + {project.construcao.customSkills.length} personalizadas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {BUILTIN_SKILLS.map((skill) => {
            const active = project.construcao.selectedSkillIds.includes(skill.id)
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => toggleSkill(skill.id)}
                className="text-left p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--bg-surface-elevated)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}>
                      {skill.category}
                    </span>
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center border"
                      style={{
                        background: active ? 'var(--success-solid)' : 'transparent',
                        borderColor: active ? 'var(--success-solid)' : 'var(--border-strong)',
                        color: 'var(--success-ink)',
                      }}
                    >
                      {active && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </div>
                  <div className="text-sm font-bold pt-1">{skill.name}</div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {skill.summary}
                  </p>
                </div>
                <div className="font-mono text-[10px]" style={{ color: 'var(--accent)' }}>
                  /{skill.slug}
                </div>
              </button>
            )
          })}
        </div>

        {/* Custom Skills */}
        <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold">Skills personalizadas do projeto</h4>
            <button
              type="button"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  construcao: {
                    ...p.construcao,
                    customSkills: [
                      ...p.construcao.customSkills,
                      { id: createId('csk'), slug: 'minha-skill', name: '', trigger: '', instructions: '' },
                    ],
                  },
                }))
              }
              className="sk-btn-ghost text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Nova skill
            </button>
          </div>

          {project.construcao.customSkills.map((sk) => (
            <div key={sk.id} className="sk-card-elevated p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-3">
                  <Field label="Slug">
                    <input
                      className="sk-input font-mono text-xs"
                      value={sk.slug}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          construcao: {
                            ...p.construcao,
                            customSkills: p.construcao.customSkills.map((x) =>
                              x.id === sk.id ? { ...x, slug: e.target.value } : x
                            ),
                          },
                        }))
                      }
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Nome da skill">
                    <input
                      className="sk-input"
                      value={sk.name}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          construcao: {
                            ...p.construcao,
                            customSkills: p.construcao.customSkills.map((x) =>
                              x.id === sk.id ? { ...x, name: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Ex.: Guardião de Fluxo WIP"
                    />
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field label="Quando ativar">
                    <input
                      className="sk-input"
                      value={sk.trigger}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          construcao: {
                            ...p.construcao,
                            customSkills: p.construcao.customSkills.map((x) =>
                              x.id === sk.id ? { ...x, trigger: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Ao editar colunas e cartões"
                    />
                  </Field>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => ({
                        ...p,
                        construcao: {
                          ...p.construcao,
                          customSkills: p.construcao.customSkills.filter((x) => x.id !== sk.id),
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
              <Field label="Instruções da skill">
                <textarea
                  rows={2}
                  className="sk-input"
                  value={sk.instructions}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      construcao: {
                        ...p.construcao,
                        customSkills: p.construcao.customSkills.map((x) =>
                          x.id === sk.id ? { ...x, instructions: e.target.value } : x
                        ),
                      },
                    }))
                  }
                  placeholder="Descreva as regras que o agente deve seguir ao ativar esta skill..."
                />
              </Field>
            </div>
          ))}
        </div>

        <Field label="Instruções finais extras (opcional)">
          <textarea
            rows={2}
            className="sk-input"
            value={project.construcao.extraInstructions}
            onChange={(e) =>
              onUpdateProject((p) => ({
                ...p,
                construcao: { ...p.construcao, extraInstructions: e.target.value },
              }))
            }
            placeholder="Ex.: Inclua dados de seed iniciais no primeiro boot e um README com comandos Docker."
          />
        </Field>
      </div>

      {/* Output Viewer */}
      <div className="sk-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['master', 'Prompt Inicial Mestre'],
                ['agent_files', `Arquivos IDE (${agentFiles.length})`],
                ['phases', 'Prompts por Fase (1–5)'],
                ['docs', 'Specs (/docs)'],
                ['diagrams', 'Diagramas (Mermaid)'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setOutputTab(id)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                style={{
                  background: outputTab === id ? 'var(--accent-soft)' : 'var(--bg-input)',
                  borderColor: outputTab === id ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: outputTab === id ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleJsonExport} className="sk-btn-ghost text-xs">
              <Download className="w-3.5 h-3.5" />
              Backup JSON
            </button>
            <button type="button" onClick={handleZipExport} disabled={exportingZip} className="sk-btn-ghost text-xs">
              <FileArchive className="w-3.5 h-3.5" />
              Baixar ZIP Agent-Ready
            </button>
            {outputTab !== 'diagrams' && (
              <button
                type="button"
                onClick={() => copyText(currentViewerText, 'viewer-copy')}
                className="sk-btn-primary text-xs"
              >
                {copiedId === 'viewer-copy' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === 'viewer-copy' ? 'Copiado!' : 'Copiar conteúdo'}
              </button>
            )}
          </div>
        </div>

        {outputTab === 'master' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <code>PROMPT_INICIAL.md</code> — cole diretamente na primeira mensagem do seu agente de Vibe Coding
              </span>
              <span className="font-mono">
                {masterPrompt.length.toLocaleString('pt-BR')} chars · ~{approxTokens.toLocaleString('pt-BR')} tokens
              </span>
            </div>
            <pre
              className="rounded-xl p-5 text-xs leading-relaxed overflow-x-auto max-h-[560px] overflow-y-auto whitespace-pre-wrap border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {masterPrompt}
            </pre>
          </div>
        )}

        {outputTab === 'agent_files' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <FolderGit2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Todos estes arquivos vão prontos na raiz do pacote <strong>ZIP Agent-Ready</strong> — basta extrair no repositório novo.
            </div>
            <div className="flex flex-wrap gap-1.5">
              {agentFiles.map((f) => {
                const active = activeAgentFile?.path === f.path
                return (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setSelectedAgentFilePath(f.path)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface-elevated)',
                      borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>
            {activeAgentFile && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                  <span>{activeAgentFile.path}</span>
                  <span>{activeAgentFile.ide}</span>
                </div>
                <pre
                  className="rounded-xl p-5 text-xs leading-relaxed overflow-x-auto max-h-[520px] overflow-y-auto whitespace-pre-wrap border"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  {activeAgentFile.content}
                </pre>
              </div>
            )}
          </div>
        )}

        {outputTab === 'phases' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['brd', '1 · BRD'],
                  ['prd', '2 · PRD'],
                  ['constituicao', '3 · Constituição'],
                  ['trd', '4 · TRD'],
                  ['design', '5 · Design'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedPhasePrompt(k)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer"
                  style={{
                    background: selectedPhasePrompt === k ? 'var(--accent-soft)' : 'var(--bg-surface-elevated)',
                    borderColor: selectedPhasePrompt === k ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: selectedPhasePrompt === k ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <pre
              className="rounded-xl p-5 text-xs leading-relaxed overflow-x-auto max-h-[520px] overflow-y-auto whitespace-pre-wrap border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {phasePromptText}
            </pre>
          </div>
        )}

        {outputTab === 'docs' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['brd', '01-BRD.md'],
                  ['prd', '02-PRD.md'],
                  ['constituicao', '03-CONSTITUICAO.md'],
                  ['trd', '04-TRD.md'],
                  ['design', '05-DESIGN.md'],
                  ['skills', '06-SKILLS-E-PLANO.md'],
                  ['security', '08-SEGURANCA.md'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedDocPreview(k)}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer"
                  style={{
                    background: selectedDocPreview === k ? 'var(--accent-soft)' : 'var(--bg-surface-elevated)',
                    borderColor: selectedDocPreview === k ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: selectedDocPreview === k ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <pre
              className="rounded-xl p-5 text-xs leading-relaxed overflow-x-auto max-h-[520px] overflow-y-auto whitespace-pre-wrap border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {docPreviewText}
            </pre>
          </div>
        )}

        {outputTab === 'diagrams' && <DiagramsSuite project={project} />}
      </div>
    </div>
  )
}
