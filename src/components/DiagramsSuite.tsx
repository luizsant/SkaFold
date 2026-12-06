import { useMemo, useState } from 'react'
import { Database, GitBranch, Network } from 'lucide-react'
import { SkaFoldProject } from '../types/project'
import {
  generateArchitectureMermaid,
  generateErMermaid,
  generateTraceabilityMermaid,
} from '../utils/diagramGenerator'
import { MermaidDiagram } from './MermaidDiagram'

interface DiagramsSuiteProps {
  project: SkaFoldProject
}

export function DiagramsSuite({ project }: DiagramsSuiteProps) {
  const [tab, setTab] = useState<'arch' | 'er' | 'trace'>('arch')

  const archCode = useMemo(() => generateArchitectureMermaid(project), [project])
  const erCode = useMemo(() => generateErMermaid(project), [project])
  const traceCode = useMemo(() => generateTraceabilityMermaid(project), [project])

  return (
    <div className="sk-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">Diagramas Automáticos (Mermaid)</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Gerados em tempo real a partir do seu BRD, PRD e TRD — também incluídos no TRD e no pacote ZIP.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['arch', 'Arquitetura', Network],
              ['er', 'Modelo de Dados (ER)', Database],
              ['trace', 'Rastreabilidade', GitBranch],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = tab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {tab === 'arch' && (
        <MermaidDiagram
          title="Fluxo de Arquitetura & Integrações"
          subtitle="Reflete automaticamente a stack tecnológica e integrações da Fase 4 (Como / TRD)."
          code={archCode}
        />
      )}
      {tab === 'er' && (
        <MermaidDiagram
          title="Diagrama Entidade-Relacionamento (ER)"
          subtitle="Construído a partir das entidades, campos e relacionamentos da etapa 4.4."
          code={erCode}
        />
      )}
      {tab === 'trace' && (
        <MermaidDiagram
          title="Grafo de Rastreabilidade (BRD → PRD → Features)"
          subtitle="Mostra como os objetivos de negócio viram Requisitos Funcionais e entregas do MVP."
          code={traceCode}
        />
      )}
    </div>
  )
}
