import { useState } from 'react'
import { Bot, CheckCircle2, KeyRound, Loader2, Sparkles, Wand2, X } from 'lucide-react'
import { createId } from '../data/presets'
import { SkaFoldProject } from '../types/project'
import {
  AiAction,
  AiProvider,
  AiSettings,
  DEFAULT_MODELS,
  loadAiSettings,
  runAuditPlan,
  runFullPlanFromIdea,
  runSuggestPrd,
  runSuggestTrd,
  saveAiSettings,
} from '../utils/aiAssistant'
import { captureSnapshot } from '../utils/checkpointDiff'

interface AiStudioModalProps {
  open: boolean
  onClose: () => void
  project: SkaFoldProject
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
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

export function AiStudioModal({ open, onClose, project, onUpdateProject }: AiStudioModalProps) {
  const [settings, setSettings] = useState<AiSettings>(loadAiSettings)
  const [action, setAction] = useState<AiAction>('full_plan')
  const [idea, setIdea] = useState(project.summary || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [auditResult, setAuditResult] = useState<string | null>(null)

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

  const handleRun = async () => {
    setError(null)
    setSuccessMsg(null)
    setAuditResult(null)
    setLoading(true)

    try {
      if (action === 'audit_plan') {
        const report = await runAuditPlan(settings, project)
        setAuditResult(report)
        return
      }

      let patch: Partial<SkaFoldProject>
      if (action === 'full_plan') {
        if (idea.trim().length < 10) {
          throw new Error('Descreva sua ideia com pelo menos uma frase clara antes de gerar o planejamento.')
        }
        patch = await runFullPlanFromIdea(settings, idea.trim(), project)
      } else if (action === 'suggest_prd') {
        patch = await runSuggestPrd(settings, project)
      } else {
        patch = await runSuggestTrd(settings, project)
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

      setSuccessMsg(
        'Planejamento preenchido com sucesso! Um Checkpoint automático de segurança foi salvo antes da alteração.'
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao consultar o provedor de IA.')
    } finally {
      setLoading(false)
    }
  }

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
            Provedor & Modelo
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
                ['full_plan', 'Ideia → Planejamento Completo', 'Preenche todas as 5 fases (BRD, PRD, Regras, TRD e Design) a partir de 1 parágrafo.'],
                ['suggest_prd', 'Gerar RFs & Features (PRD)', 'Lê seu BRD atual e sugere RFs com critérios de aceite e MVP.'],
                ['suggest_trd', 'Sugerir Stack, Deps & ADRs', 'Lê BRD + PRD e monta arquitetura, pacotes, entidades e ADRs.'],
                ['audit_plan', 'Auditoria Crítica com IA', 'Aponta pontos cegos, casos de borda e melhorias anti-alucinação.'],
              ] as const
            ).map(([id, title, desc]) => {
              const active = action === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAction(id)}
                  className="text-left p-3 rounded-xl border cursor-pointer"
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

        {error && (
          <div
            className="rounded-xl p-3 text-xs border"
            style={{ background: 'var(--danger-soft)', borderColor: 'var(--border-subtle)', color: 'var(--danger)' }}
          >
            {error}
          </div>
        )}

        {successMsg && (
          <div
            className="rounded-xl p-3 text-xs border flex items-center gap-2"
            style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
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
          <button type="button" onClick={onClose} className="sk-btn-ghost text-xs">
            Fechar
          </button>
          <button type="button" onClick={handleRun} disabled={loading} className="sk-btn-primary text-xs">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Processando com IA...' : 'Executar Assistente IA'}
          </button>
        </div>
      </div>
    </div>
  )
}
