import { useEffect, useId, useState } from 'react'
import { Check, Code2, Copy, Eye } from 'lucide-react'

interface MermaidDiagramProps {
  title: string
  subtitle?: string
  code: string
}

export function MermaidDiagram({ title, subtitle, code }: MermaidDiagramProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [showCode, setShowCode] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function renderDiagram() {
      try {
        const mermaidModule = await import('mermaid')
        const mermaid = mermaidModule.default
        const isLight = document.documentElement.getAttribute('data-theme') === 'light'

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'base',
          themeVariables: isLight
            ? {
                primaryColor: '#efe9fb',
                primaryTextColor: '#181326',
                primaryBorderColor: '#7c3aed',
                lineColor: '#ea580c',
                secondaryColor: '#e6f7f0',
                tertiaryColor: '#ffffff',
                fontFamily: 'Inter, system-ui, sans-serif',
              }
            : {
                primaryColor: '#1f1738',
                primaryTextColor: '#f6f4fb',
                primaryBorderColor: '#a78bfa',
                lineColor: '#fb923c',
                secondaryColor: '#122922',
                tertiaryColor: '#141122',
                fontFamily: 'Inter, system-ui, sans-serif',
              },
        })

        const renderId = `mmd_${reactId}_${Date.now()}`
        const result = await mermaid.render(renderId, code)
        if (!cancelled) {
          setSvg(result.svg)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Erro ao renderizar diagrama Mermaid.')
        }
      }
    }

    renderDiagram()
    return () => {
      cancelled = true
    }
  }, [code, reactId])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`\`\`\`mermaid\n${code}\n\`\`\``)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="sk-card-elevated p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold">{title}</h4>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowCode((s) => !s)}
            className="sk-btn-ghost text-xs py-1.5 px-2.5"
          >
            {showCode ? <Eye className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
            {showCode ? 'Ver gráfico' : 'Código Mermaid'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="sk-btn-ghost text-xs py-1.5 px-2.5"
          >
            {copied ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      </div>

      {showCode || error ? (
        <div className="space-y-2">
          {error && (
            <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}>
              Não foi possível desenhar o SVG automaticamente ({error}). O código Mermaid continua válido para colar no Markdown:
            </div>
          )}
          <pre
            className="rounded-xl p-4 text-xs overflow-x-auto whitespace-pre-wrap border"
            style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            {code}
          </pre>
        </div>
      ) : (
        <div
          className="rounded-xl p-4 overflow-x-auto border flex justify-center min-h-[160px]"
          style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
          dangerouslySetInnerHTML={{ __html: svg || '<span style="opacity:.6;font-size:12px">Renderizando diagrama...</span>' }}
        />
      )}
    </div>
  )
}
