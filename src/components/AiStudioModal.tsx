import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  Palette,
  RefreshCw,
  Rocket,
  Sparkles,
  Square,
  Wand2,
  X,
} from 'lucide-react'
import { createId } from '../data/presets'
import { SkaFoldProject } from '../types/project'
import {
  AiAction,
  AiProvider,
  AiSettings,
  DEFAULT_MODELS,
  LlmProgress,
  OllamaModelInfo,
  fetchOllamaModels,
  loadAiSettings,
  runAuditPlan,
  runFullPlanFromIdea,
  runSuggestDesign,
  runSuggestPrd,
  runSuggestTrd,
  saveAiSettings,
} from '../utils/aiAssistant'
import { captureSnapshot } from '../utils/checkpointDiff'
import { generateMasterPrompt } from '../utils/promptGenerator'

export interface AiCompletionSummary {
  action: AiAction
  title: string
  detail: string
  highlights: string[]
  elapsedMs: number
  tokens: number
}

interface AiStudioModalProps {
  open: boolean
  initialAction?: AiAction
  onClose: () => void
  project: SkaFoldProject
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onOpenPrompt?: () => void
  onOpenVisual?: () => void
  onCompleted?: (summary: AiCompletionSummary) => void
}

const PROVIDERS: { id: AiProvider; label: string; hint: string }[] = [
  { id: 'ollama', label: 'Ollama (Local)', hint: 'Sem chave! Exige Ollama rodando (ex.: http://localhost:11434 com CORS liberado).' },
  { id: 'openrouter', label: 'OpenRouter', hint: 'Uma chave única para centenas de modelos (Claude, Gemini, GPT, DeepSeek, Llama — inclusive modelos :free).' },
  { id: 'gemini', label: 'Google Gemini', hint: 'Chave Gemini AI Studio (salva apenas no seu navegador).' },
  { id: 'anthropic', label: 'Anthropic Claude', hint: 'Chave Anthropic Console (chamada direta do navegador).' },
  { id: 'openai', label: 'OpenAI', hint: 'Chave OpenAI API ou endpoint compatível.' },
]

const OPENROUTER_SUGGESTIONS = [
  'google/gemini-2.5-flash',
  'anthropic/claude-3.7-sonnet',
  'openai/gpt-4o-mini',
  'deepseek/deepseek-chat-v3-0324',
  'meta-llama/llama-3.3-70b-instruct:free',
]

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  const gb = bytes / (1024 ** 3)
  if (gb >= 1) return `${gb.toFixed(1)} GB`
  return `${Math.round(bytes / (1024 ** 2))} MB`
}

function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return min > 0 ? `${min}m ${String(sec).padStart(2, '0')}s` : `${sec}s`
}

export function AiStudioModal({
  open,
  initialAction,
  onClose,
  project,
  onUpdateProject,
  onOpenPrompt,
  onOpenVisual,
  onCompleted,
}: AiStudioModalProps) {
  const [settings, setSettings] = useState<AiSettings>(loadAiSettings)
  const [action, setAction] = useState<AiAction>(initialAction ?? 'full_plan')
  const [idea, setIdea] = useState(project.summary || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [completion, setCompletion] = useState<AiCompletionSummary | null>(null)
  const [auditResult, setAuditResult] = useState<string | null>(null)
  const [progress, setProgress] = useState<LlmProgress | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  const [ollamaModels, setOllamaModels] = useState<OllamaModelInfo[]>([])
  const [ollamaStatus, setOllamaStatus] = useState<'idle' | 'checking' | 'online' | 'offline'>('idle')
  const [ollamaStatusMsg, setOllamaStatusMsg] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const runStartRef = useRef<number>(0)
  const latestTokensRef = useRef<number>(0)
  const completionRef = useRef<HTMLDivElement | null>(null)
  const originalTitleRef = useRef<string>(typeof document !== 'undefined' ? document.title : 'SkaFold')

  useEffect(() => {
    if (open && initialAction) {
      setAction(initialAction)
    }
  }, [open, initialAction])

  useEffect(() => {
    if (open && !idea.trim() && project.summary.trim()) {
      setIdea(project.summary)
    }
  }, [open, project.summary, idea])

  const refreshOllamaModels = useCallback(async (baseUrl: string) => {
    setOllamaStatus('checking')
    setOllamaStatusMsg(null)
    try {
      const models = await fetchOllamaModels(baseUrl)
      setOllamaModels(models)
      setOllamaStatus('online')
    } catch (err) {
      setOllamaModels([])
      setOllamaStatus('offline')
      setOllamaStatusMsg(err instanceof Error ? err.message : 'Ollama indisponível.')
    }
  }, [])

  useEffect(() => {
    if (!open || settings.provider !== 'ollama') return
    const timer = window.setTimeout(() => {
      void refreshOllamaModels(settings.baseUrl)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [open, settings.provider, settings.baseUrl, refreshOllamaModels])

  useEffect(() => {
    if (!loading) return
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - runStartRef.current)
    }, 500)
    return () => window.clearInterval(interval)
  }, [loading])

  useEffect(() => {
    if (completion && completionRef.current) {
      completionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [completion])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      if (typeof document !== 'undefined') {
        document.title = originalTitleRef.current
      }
    }
  }, [])

  if (!open) return null

  const updateSettings = (patch: Partial<AiSettings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    saveAiSettings(next)
  }

  const handleProviderChange = (provider: AiProvider) => {
    updateSettings({
      provider,
      model: DEFAULT_MODELS[provider],
      baseUrl: provider === 'ollama' ? 'http://localhost:11434' : provider === 'openai' ? 'https://api.openai.com/v1' : '',
    })
  }

  const handleCancel = () => {
    abortRef.current?.abort()
  }

  const handleCopyUpdatedPrompt = async () => {
    await navigator.clipboard.writeText(generateMasterPrompt(project))
    setCopiedPrompt(true)
    setTimeout(() => setCopiedPrompt(false), 2200)
  }

  const flashDocumentTitle = (doneTitle: string) => {
    if (typeof document === 'undefined') return
    document.title = doneTitle
    const restore = () => {
      document.title = originalTitleRef.current
      window.removeEventListener('focus', restore)
    }
    window.addEventListener('focus', restore)
    window.setTimeout(restore, 8000)
  }

  const handleRun = async () => {
    setError(null)
    setCompletion(null)
    setAuditResult(null)
    setProgress(null)
    setElapsedMs(0)
    latestTokensRef.current = 0
    runStartRef.current = Date.now()
    setLoading(true)

    if (typeof document !== 'undefined') {
      originalTitleRef.current = document.title.replace(/^[⏳✅]\s+[^·]+·\s*/, '') || 'SkaFold'
      document.title = `⏳ IA escrevendo... · ${originalTitleRef.current}`
    }

    const controller = new AbortController()
    abortRef.current = controller

    const callOptions = {
      signal: controller.signal,
      onProgress: (p: LlmProgress) => {
        latestTokensRef.current = p.tokens + p.thinkingTokens
        setProgress(p)
        setElapsedMs(p.elapsedMs)
      },
    }

    try {
      if (action === 'audit_plan') {
        const report = await runAuditPlan(settings, project, callOptions)
        const finalElapsed = Date.now() - runStartRef.current
        setElapsedMs(finalElapsed)
        setAuditResult(report)

        const doneSummary: AiCompletionSummary = {
          action: 'audit_plan',
          title: 'Auditoria concluída com sucesso!',
          detail: 'A IA finalizou a revisão crítica do seu planejamento e listou os pontos de melhoria abaixo.',
          highlights: ['Relatório de auditoria pronto', `${report.length.toLocaleString('pt-BR')} caracteres`],
          elapsedMs: finalElapsed,
          tokens: latestTokensRef.current,
        }
        setCompletion(doneSummary)
        onCompleted?.(doneSummary)
        flashDocumentTitle(`✅ Auditoria concluída · ${originalTitleRef.current}`)
        return
      }

      let patch: Partial<SkaFoldProject>
      if (action === 'full_plan') {
        if (idea.trim().length < 10) {
          throw new Error('Descreva sua ideia com pelo menos uma frase clara antes de gerar o planejamento.')
        }
        patch = await runFullPlanFromIdea(settings, idea.trim(), project, callOptions)
      } else if (action === 'suggest_prd') {
        patch = await runSuggestPrd(settings, project, callOptions)
      } else if (action === 'suggest_trd') {
        patch = await runSuggestTrd(settings, project, callOptions)
      } else {
        patch = await runSuggestDesign(settings, project, callOptions)
      }

      onUpdateProject((prev) => ({
        ...prev,
        ...patch,
        checkpoints: [
          {
            id: createId('chk'),
            label: `Antes do Assistente IA (${action})`,
            notes: 'Backup automático antes de aplicar rascunho gerado por IA',
            createdAt: new Date().toISOString(),
            snapshotSummary: `Checkpoint automático · ${prev.prd.requirements.length} RFs`,
            snapshot: captureSnapshot(prev),
          },
          ...prev.checkpoints,
        ],
      }))

      const finalElapsed = Date.now() - runStartRef.current
      setElapsedMs(finalElapsed)

      const highlights: string[] = []
      if (patch.brd) highlights.push('Contexto (BRD)')
      if (patch.prd) {
        highlights.push(`${patch.prd.requirements.length} RFs`)
        highlights.push(`${patch.prd.features.length} Features`)
      }
      if (patch.constituicao) highlights.push('Diretrizes & Regras')
      if (patch.trd) {
        highlights.push(`Stack + ${patch.trd.dependencies.length} Deps`)
        if (patch.trd.adrs.length > 0) highlights.push(`${patch.trd.adrs.length} ADRs`)
      }
      if (patch.design) {
        highlights.push('Visual & Logo SVG')
      }
      highlights.push('Prompt Inicial atualizado')
      highlights.push('Checkpoint de segurança salvo')

      const titleMap: Record<Exclude<AiAction, 'audit_plan'>, string> = {
        full_plan: 'Planejamento & Prompt Inicial concluídos!',
        suggest_prd: 'PRD (Requisitos & Features) concluído!',
        suggest_trd: 'Arquitetura, Stack & ADRs concluídos!',
        suggest_design: 'Identidade Visual & Logo SVG concluídos!',
      }

      const detailMap: Record<Exclude<AiAction, 'audit_plan'>, string> = {
        full_plan:
          'A IA terminou de preencher todas as camadas (incluindo Visual & Logo) e atualizou o Prompt Inicial Mestre. Você já pode abrir ou copiar o prompt!',
        suggest_prd:
          'Requisitos funcionais, visão e features do MVP foram aplicados ao projeto e incorporados ao Prompt Inicial.',
        suggest_trd:
          'Arquitetura, stack, dependências, modelo de dados e ADRs foram aplicados e atualizados no Prompt Inicial.',
        suggest_design:
          'Paleta de cores, tipografia, telas-chave e o logo vetorial em SVG foram preenchidos na Etapa 5 (Visual & Logo) e no Prompt Inicial.',
      }

      const doneSummary: AiCompletionSummary = {
        action,
        title: titleMap[action],
        detail: detailMap[action],
        highlights,
        elapsedMs: finalElapsed,
        tokens: latestTokensRef.current,
      }
      setCompletion(doneSummary)
      onCompleted?.(doneSummary)
      flashDocumentTitle(`✅ Concluído! · ${originalTitleRef.current}`)
    } catch (err) {
      if (typeof document !== 'undefined') {
        document.title = originalTitleRef.current
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Execução cancelada.')
      } else {
        setError(err instanceof Error ? err.message : 'Falha ao consultar o provedor de IA.')
      }
    } finally {
      abortRef.current = null
      setLoading(false)
    }
  }

  const selectedModelMissingInOllama =
    settings.provider === 'ollama' &&
    ollamaStatus === 'online' &&
    ollamaModels.length > 0 &&
    !ollamaModels.some((m) => m.name === settings.model.trim())

  const totalTokens = (progress?.tokens ?? 0) + (progress?.thinkingTokens ?? 0)
  const tokensPerSec = elapsedMs > 1500 && totalTokens > 0 ? totalTokens / (elapsedMs / 1000) : 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div
        className="sk-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
        style={{ borderColor: 'var(--accent-border)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border"
              style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
            >
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Assistente IA · Ideia → Rascunho (BYOK / Ollama)</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Suas chaves ficam salvas 100% localmente no navegador (localStorage). Nada passa por servidor externo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Provider Selector */}
        <div className="sk-card-elevated p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <KeyRound className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            Provedor &amp; Modelo
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PROVIDERS.map((p) => {
              const active = settings.provider === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleProviderChange(p.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                  style={{
                    background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {p.label}
                </button>
              )
            })}
          </div>

          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {PROVIDERS.find((p) => p.id === settings.provider)?.hint}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {settings.provider === 'ollama' ? (
              <div>
                <label className="text-[11px] font-semibold block mb-1">URL do Ollama</label>
                <input
                  className="sk-input text-xs py-2 font-mono"
                  value={settings.baseUrl}
                  onChange={(e) => updateSettings({ baseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                />
              </div>
            ) : (
              <div>
                <label className="text-[11px] font-semibold block mb-1">API Key (local)</label>
                <input
                  type="password"
                  className="sk-input text-xs py-2 font-mono"
                  value={settings.apiKey}
                  onChange={(e) => updateSettings({ apiKey: e.target.value })}
                  placeholder="Cole sua API key..."
                />
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold block mb-1">Modelo</label>
              <input
                className="sk-input text-xs py-2 font-mono"
                value={settings.model}
                onChange={(e) => updateSettings({ model: e.target.value })}
                placeholder={DEFAULT_MODELS[settings.provider]}
              />
            </div>
          </div>

          {settings.provider === 'ollama' && (
            <div className="space-y-2.5 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className="inline-block w-2 h-2 rounded-full"
                    style={{
                      background:
                        ollamaStatus === 'online'
                          ? 'var(--success)'
                          : ollamaStatus === 'offline'
                            ? 'var(--danger)'
                            : 'var(--warn)',
                    }}
                  />
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {ollamaStatus === 'checking' && 'Verificando Ollama local...'}
                    {ollamaStatus === 'online' &&
                      (ollamaModels.length > 0
                        ? `Ollama online · ${ollamaModels.length} ${ollamaModels.length === 1 ? 'modelo instalado' : 'modelos instalados'}`
                        : 'Ollama online · nenhum modelo instalado (rode ollama pull)')}
                    {ollamaStatus === 'offline' && 'Ollama inacessível'}
                    {ollamaStatus === 'idle' && 'Aguardando verificação do Ollama'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshOllamaModels(settings.baseUrl)}
                  disabled={ollamaStatus === 'checking'}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer hover:opacity-85 disabled:opacity-50"
                  style={{
                    background: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <RefreshCw className={`w-3 h-3 ${ollamaStatus === 'checking' ? 'animate-spin' : ''}`} />
                  Detectar modelos
                </button>
              </div>

              {ollamaStatus === 'offline' && ollamaStatusMsg && (
                <div className="text-[11px]" style={{ color: 'var(--danger)' }}>
                  {ollamaStatusMsg}
                </div>
              )}

              {ollamaModels.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {ollamaModels.map((m) => {
                    const active = settings.model.trim() === m.name
                    const sizeLabel = formatBytes(m.sizeBytes)
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => updateSettings({ model: m.name })}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer"
                        style={{
                          background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                          borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                          color: active ? 'var(--accent)' : 'var(--text-secondary)',
                        }}
                      >
                        {m.name}
                        {sizeLabel ? ` · ${sizeLabel}` : ''}
                      </button>
                    )
                  })}
                </div>
              )}

              {selectedModelMissingInOllama && (
                <div className="text-[11px]" style={{ color: 'var(--warn)' }}>
                  O modelo <code className="font-mono">{settings.model}</code> não aparece na lista local. Clique em um dos modelos instalados acima.
                </div>
              )}

              <label className="flex items-start gap-2 text-[11px] cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  className="mt-0.5 accent-purple-500 cursor-pointer"
                  checked={!settings.ollamaThink}
                  onChange={(e) => updateSettings({ ollamaThink: !e.target.checked })}
                />
                <span style={{ color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Modo rápido (desativar raciocínio / thinking)</strong> — recomendado para modelos como Qwen3/3.5 responderem direto em JSON sem gastar milhares de tokens pensando.
                </span>
              </label>
            </div>
          )}

          {settings.provider === 'openrouter' && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Modelos populares no OpenRouter (clique para selecionar):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {OPENROUTER_SUGGESTIONS.map((slug) => {
                  const active = settings.model === slug
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => updateSettings({ model: slug })}
                      className="px-2 py-1 rounded-lg text-[10px] font-mono border cursor-pointer"
                      style={{
                        background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                        borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                        color: active ? 'var(--accent)' : 'var(--text-secondary)',
                      }}
                    >
                      {slug}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Action Selector */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            O que deseja gerar?
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                ['full_plan', 'Ideia → Planejamento Completo', 'Preenche todas as 5 fases (BRD, PRD, Regras, TRD, Visual & Logo) a partir de 1 parágrafo.'],
                ['suggest_prd', 'Gerar RFs & Features (PRD)', 'Lê seu BRD atual e sugere RFs com critérios de aceite e MVP.'],
                ['suggest_trd', 'Sugerir Stack, Deps & ADRs', 'Lê BRD + PRD e monta arquitetura, pacotes, entidades e ADRs.'],
                ['suggest_design', 'Gerar Visual & Logo (UI)', 'Cria paleta, tipografia, telas-chave e conceito + símbolo do logo SVG.'],
                ['audit_plan', 'Auditoria Crítica com IA', 'Aponta pontos cegos, casos de borda e melhorias anti-alucinação.'],
              ] as const
            ).map(([id, title, desc]) => {
              const active = action === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAction(id)}
                  className={`text-left p-3 rounded-xl border cursor-pointer ${id === 'audit_plan' ? 'sm:col-span-2' : ''}`}
                  style={{
                    background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: active ? 'var(--accent)' : 'var(--text-primary)' }}>
                    {title}
                  </div>
                  <div className="text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {desc}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {action === 'full_plan' && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold block">Descreva sua ideia de projeto</label>
            <textarea
              rows={4}
              className="sk-input text-sm"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Ex.: Quero um sistema web em Docker para gerenciar agendamentos de uma barbearia com 3 profissionais, lembretes no WhatsApp, controle de caixa do dia e visão simples no celular..."
            />
          </div>
        )}

        {loading && (
          <div
            className="rounded-xl p-3.5 text-xs border space-y-2"
            style={{
              background: 'var(--bg-input)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--accent)' }}>
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>
                  {settings.provider !== 'ollama'
                    ? 'Aguardando resposta do provedor...'
                    : !progress || progress.phase === 'connecting'
                      ? 'Conectando ao Ollama e processando prompt...'
                      : progress.phase === 'thinking'
                        ? `Modelo raciocinando (${progress.thinkingTokens} tokens)...`
                        : `Gerando resposta (${progress.tokens} tokens)...`}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {tokensPerSec > 0 && <span>{tokensPerSec.toFixed(1)} t/s</span>}
                <span>{formatElapsed(elapsedMs)}</span>
              </div>
            </div>

            {progress?.preview && (
              <pre
                className="rounded-lg p-2.5 text-[11px] leading-relaxed whitespace-pre-wrap break-words max-h-28 overflow-y-auto border font-mono"
                style={{
                  background: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {progress.preview}
              </pre>
            )}
          </div>
        )}

        {error && (
          <div
            className="rounded-xl p-3 text-xs border"
            style={{ background: 'var(--danger-soft)', borderColor: 'var(--border-subtle)', color: 'var(--danger)' }}
          >
            {error}
          </div>
        )}

        {/* Prominent Completion Notice Card */}
        {completion && (
          <div
            ref={completionRef}
            role="status"
            aria-live="polite"
            className="rounded-2xl p-4 border space-y-3"
            style={{
              background: 'var(--success-soft)',
              borderColor: 'var(--success-border)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: 'var(--success-solid)', color: 'var(--success-ink)' }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-sm font-extrabold" style={{ color: 'var(--success)' }}>
                    {completion.title}
                  </div>
                  <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {completion.detail}
                  </p>
                </div>
              </div>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-mono shrink-0 border"
                style={{
                  background: 'var(--bg-surface)',
                  borderColor: 'var(--success-border)',
                  color: 'var(--success)',
                }}
              >
                {formatElapsed(completion.elapsedMs)}
                {completion.tokens > 0 ? ` · ${completion.tokens} tok` : ''}
              </span>
            </div>

            {completion.highlights.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {completion.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border"
                    style={{
                      background: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Check className="w-3 h-3" style={{ color: 'var(--success)' }} />
                    {item}
                  </span>
                ))}
              </div>
            )}

            {completion.action !== 'audit_plan' && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onOpenPrompt && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenPrompt()
                    }}
                    className="sk-btn-primary text-xs py-2 px-3.5"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    Abrir Prompt Inicial Mestre
                  </button>
                )}
                {(completion.action === 'full_plan' || completion.action === 'suggest_design') && onOpenVisual && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenVisual()
                    }}
                    className="sk-btn-ghost text-xs py-2 px-3"
                  >
                    <Palette className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Ver Visual &amp; Logo
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyUpdatedPrompt}
                  className="sk-btn-ghost text-xs py-2 px-3"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPrompt ? 'Prompt Copiado!' : 'Copiar Prompt'}
                </button>
              </div>
            )}
          </div>
        )}

        {auditResult && (
          <div className="space-y-1.5">
            <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
              Resultado da Auditoria Crítica:
            </div>
            <pre
              className="rounded-xl p-4 text-xs leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {auditResult}
            </pre>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          {loading ? (
            <button
              type="button"
              onClick={handleCancel}
              className="sk-btn-ghost text-xs inline-flex items-center gap-1.5"
              style={{ color: 'var(--danger)' }}
            >
              <Square className="w-3.5 h-3.5" />
              Cancelar
            </button>
          ) : (
            <button type="button" onClick={onClose} className="sk-btn-ghost text-xs">
              Fechar
            </button>
          )}
          <button type="button" onClick={handleRun} disabled={loading} className="sk-btn-primary text-xs">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading
              ? progress && progress.tokens > 0
                ? `Gerando (${progress.tokens} tokens)...`
                : 'Processando com IA...'
              : completion
                ? 'Gerar novamente'
                : 'Executar Assistente IA'}
          </button>
        </div>
      </div>
    </div>
  )
}
