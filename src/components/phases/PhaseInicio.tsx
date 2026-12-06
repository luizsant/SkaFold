import React, { useRef, useState } from 'react'
import {
  ArrowRight,
  Bot,
  FolderPlus,
  LayoutDashboard,
  Layers,
  Sparkles,
  Upload,
} from 'lucide-react'
import { PhaseId, SkaFoldProject } from '../../types/project'
import { Field } from '../ui/FormControls'

interface PhaseInicioProps {
  project: SkaFoldProject
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onGoPhase: (phase: PhaseId) => void
  onOpenDashboard: () => void
  onOpenAiStudio: () => void
  onLoadPreset: (preset: 'kanban' | 'crm') => void
  onCreateNew: (name: string) => void
  onImportJson: (raw: string) => { ok: boolean; error?: string }
}

const PHASE_BADGES: { num: string; label: string; id: PhaseId }[] = [
  { num: '1', label: 'Contexto', id: 'porque' },
  { num: '2', label: 'Produto', id: 'oque' },
  { num: '3', label: 'Diretrizes', id: 'regras' },
  { num: '4', label: 'Arquitetura', id: 'como' },
  { num: '5', label: 'Visual & Logo', id: 'visual' },
  { num: '6', label: 'Build & Prompt', id: 'construcao' },
]

export function PhaseInicio({
  project,
  onUpdateProject,
  onGoPhase,
  onOpenDashboard,
  onOpenAiStudio,
  onLoadPreset,
  onCreateNew,
  onImportJson,
}: PhaseInicioProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [importFeedback, setImportFeedback] = useState<string | null>(null)
  const [newName, setNewName] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const res = onImportJson(String(reader.result ?? ''))
      setImportFeedback(res.ok ? 'Projeto importado com sucesso!' : (res.error ?? 'Erro ao importar'))
      setTimeout(() => setImportFeedback(null), 4000)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      {/* Main Hero matching reference aesthetic */}
      <div className="sk-hero rounded-2xl p-6 sm:p-8">
        <div className="relative z-10 flex flex-col sm:flex-row items-start gap-6">
          <div
            className="w-20 h-20 rounded-2xl flex flex-col items-center justify-center shrink-0 border shadow-inner"
            style={{
              background: 'var(--bg-input)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <Layers className="w-8 h-8 mb-1" style={{ color: 'var(--accent)' }} />
            <span className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>
              SkaFold
            </span>
          </div>

          <div className="space-y-3 min-w-0">
            <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              SKAFOLD · SPEC-DRIVEN VIBE CODING
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Estúdio de <span style={{ color: 'var(--accent)' }}>Especificação</span> &amp; Prompts
            </h1>
            <p className="text-sm sm:text-base leading-relaxed max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              Estruture contexto, requisitos, guardrails da IA, arquitetura, dependências e interface antes de abrir o editor — e saia com o{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Prompt Inicial Mestre</strong> e o pacote{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Agent-Ready</strong> prontos para construir.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {PHASE_BADGES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onGoPhase(b.id)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors hover:border-[var(--accent-border)]"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="font-bold mr-1.5" style={{ color: 'var(--accent)' }}>
                    {b.num}
                  </span>
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Intro explanation card */}
      <div className="sk-card p-6 sm:p-8 space-y-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest mb-1.5" style={{ color: 'var(--accent)' }}>
            COMEÇAR DO JEITO CERTO
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">Estruture cada camada do software antes do código</h2>
          <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--text-secondary)' }}>
            A trilha é dividida em <strong style={{ color: 'var(--text-primary)' }}>cinco camadas de especificação</strong> — incluindo o estúdio de{' '}
            <strong style={{ color: 'var(--text-primary)' }}>Visual &amp; Logo (SVG)</strong> com temas prontos e preview ao vivo (ou autonomia para a IA se preferir). Ao final, a aba{' '}
            <strong style={{ color: 'var(--text-primary)' }}>Build &amp; Prompt</strong> consolida o Prompt Inicial Mestre, gera diagramas Mermaid, calcula o Score Anti-Alucinação e exporta um pacote{' '}
            <code className="px-1.5 py-0.5 rounded bg-black/20">.zip</code> já com <code>CLAUDE.md</code>, <code>AGENTS.md</code>, regras de IDE e <code>SKILL.md</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <Field
            label="Nome do projeto"
            hint="Identificador curto (ex.: sprintflow-studio, agenda-clinica, pulse-crm)."
          >
            <input
              className="sk-input"
              value={project.name}
              onChange={(e) => onUpdateProject((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="meu-projeto"
            />
          </Field>

          <Field
            label="Resumo rápido (opcional)"
            hint="Uma linha direta sobre o que será construído."
          >
            <input
              className="sk-input"
              value={project.summary}
              onChange={(e) => onUpdateProject((prev) => ({ ...prev, summary: e.target.value }))}
              placeholder="Ex.: Painel local em Docker para controlar entregas e prazos de clientes"
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onOpenDashboard} className="sk-btn-ghost">
              <LayoutDashboard className="w-4 h-4" />
              Abrir Central do Projeto
            </button>
            <button type="button" onClick={onOpenAiStudio} className="sk-btn-ghost">
              <Bot className="w-4 h-4" style={{ color: 'var(--orange)' }} />
              Gerar rascunho com IA (BYOK / Ollama)
            </button>
          </div>
          <button type="button" onClick={() => onGoPhase('porque')} className="sk-btn-primary">
            Iniciar Etapa 1: Contexto
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Starters & Import */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="sk-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h3 className="text-sm font-bold">Modelos de exemplo prontos</h3>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Carregue um projeto completo para explorar a Central, os diagramas Mermaid, o Score Anti-Alucinação e o Prompt Inicial.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => onLoadPreset('kanban')} className="sk-btn-ghost text-xs">
              Carregar exemplo SprintFlow (completo)
            </button>
            <button type="button" onClick={() => onLoadPreset('crm')} className="sk-btn-ghost text-xs">
              Carregar exemplo Micro-CRM + Postgres
            </button>
          </div>
        </div>

        <div className="sk-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h3 className="text-sm font-bold">Novo projeto ou importar JSON</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              className="sk-input flex-1 min-w-[160px]"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nome do novo projeto..."
            />
            <button
              type="button"
              onClick={() => {
                if (!newName.trim()) return
                onCreateNew(newName)
                setNewName('')
              }}
              className="sk-btn-ghost text-xs shrink-0"
            >
              Criar em branco
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="sk-btn-ghost text-xs shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          {importFeedback && (
            <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
              {importFeedback}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
