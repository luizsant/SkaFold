import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Copy,
  Download,
  Palette,
  RefreshCw,
  Shapes,
  Sparkles,
  Star,
  Wand2,
} from 'lucide-react'
import { QUICK_COLOR_PALETTES, QUICK_FONT_PAIRINGS, VISUAL_BLUEPRINTS, VisualBlueprint } from '../../data/visualBlueprints'
import { DocKey, DocStatus, LogoSpec, SkaFoldProject } from '../../types/project'
import {
  LOGO_SHAPES,
  LOGO_STYLES,
  LOGO_SYMBOLS,
  downloadLogoSvg,
  formatBrandName,
  generateLogoIconSvg,
  generateLogoLockupSvg,
  getSafeLogo,
} from '../../utils/logoGenerator'
import { Field, StepHeaderCard, StringListEditor } from '../ui/FormControls'
import { PhaseReviewBox } from './PhaseReviewBox'

export const VISUAL_STEPS = [
  { id: 'intro', code: 'Intro', label: 'Estúdio Visual' },
  { id: '5.1', code: '5.1', label: 'Identidade' },
  { id: '5.2', code: '5.2', label: 'Logo & Marca' },
  { id: '5.3', code: '5.3', label: 'Cores & Fontes' },
  { id: '5.4', code: '5.4', label: 'Layout & Telas' },
  { id: '5.5', code: '5.5', label: 'Componentes & A11y' },
  { id: 'revisao', code: '★', label: 'Revisão' },
] as const

interface PhaseVisualProps {
  project: SkaFoldProject
  step: string
  onStepChange: (step: string) => void
  onUpdateProject: (updater: (prev: SkaFoldProject) => SkaFoldProject) => void
  onSetDocStatus: (docKey: DocKey, status: DocStatus) => void
  onGoPrevPhase: () => void
  onGoNextPhase: () => void
  onOpenAiDesign?: () => void
  onNotify?: (message: string) => void
}

function safeHex(val: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback
}

export function PhaseVisual({
  project,
  step,
  onStepChange,
  onUpdateProject,
  onSetDocStatus,
  onGoPrevPhase,
  onGoNextPhase,
  onOpenAiDesign,
  onNotify,
}: PhaseVisualProps) {
  const { design } = project
  const logo = useMemo(() => getSafeLogo(design, project.name), [design, project.name])
  const [copiedSvg, setCopiedSvg] = useState(false)
  const [appliedBlueprintId, setAppliedBlueprintId] = useState<string | null>(null)

  const stepIdx = Math.max(0, VISUAL_STEPS.findIndex((s) => s.id === step))

  const stepFilled: Record<string, boolean> = design.letAgentDecide
    ? { '5.1': true, '5.2': true, '5.3': true, '5.4': true, '5.5': true }
    : {
        '5.1': Boolean(design.identity.visualTone.trim()),
        '5.2': Boolean(logo.brandName.trim() && (logo.concept.trim() || design.logo)),
        '5.3': Boolean(design.tokens.primaryColor.trim() && design.tokens.headingFont.trim()),
        '5.4': Boolean(design.layout.navigationPattern.trim() || design.layout.keyScreens.length > 0),
        '5.5': Boolean(design.componentsAndUx.keyComponents.trim() || design.componentsAndUx.accessibilityNotes.trim()),
      }
  const filledCount = Object.values(stepFilled).filter(Boolean).length
  const pct = Math.round((filledCount / 5) * 100)

  const primaryHex = safeHex(design.tokens.primaryColor, '#8b5cf6')
  const accentHex = safeHex(design.tokens.accentColor, '#f97316')
  const isLightPreview = design.identity.themeSupport === 'Light-first'

  const iconSvg = useMemo(
    () => generateLogoIconSvg(logo, project.name, 'pv-icon'),
    [logo, project.name]
  )
  const lockupDarkSvg = useMemo(
    () => generateLogoLockupSvg(logo, project.name, 'dark', 'pv-dark'),
    [logo, project.name]
  )
  const lockupLightSvg = useMemo(
    () => generateLogoLockupSvg(logo, project.name, 'light', 'pv-light'),
    [logo, project.name]
  )

  const updateLogo = (patch: Partial<LogoSpec>) => {
    onUpdateProject((p) => {
      const current = getSafeLogo(p.design, p.name)
      return {
        ...p,
        design: {
          ...p.design,
          letAgentDecide: false,
          logo: { ...current, ...patch },
        },
      }
    })
  }

  const applyBlueprint = (bp: VisualBlueprint) => {
    onUpdateProject((p) => {
      const currentLogo = getSafeLogo(p.design, p.name)
      return {
        ...p,
        design: {
          ...p.design,
          letAgentDecide: false,
          identity: {
            ...p.design.identity,
            visualTone: bp.visualTone,
            references: bp.references,
            themeSupport: bp.themeSupport,
            brandVoice: p.design.identity.brandVoice.trim() || bp.brandVoice,
          },
          logo: {
            ...currentLogo,
            brandName: currentLogo.brandName.trim() || formatBrandName(p.name),
            style: bp.logoStyle,
            shape: bp.logoShape,
            symbol: bp.logoSymbol,
            backgroundColor: bp.primaryColor,
            accentColor: bp.accentColor,
            concept:
              currentLogo.concept.trim() ||
              `Identidade ${bp.name}: ${bp.tagline}`,
          },
          tokens: {
            primaryColor: bp.primaryColor,
            accentColor: bp.accentColor,
            surfaceStyle: bp.surfaceStyle,
            headingFont: bp.headingFont,
            bodyFont: bp.bodyFont,
            borderRadius: bp.borderRadius,
          },
        },
      }
    })
    setAppliedBlueprintId(bp.id)
    onNotify?.(`Estilo visual "${bp.name}" aplicado ao visual e ao logo!`)
    setTimeout(() => setAppliedBlueprintId((cur) => (cur === bp.id ? null : cur)), 2500)
  }

  const randomizeLogo = () => {
    const nextStyle = LOGO_STYLES[Math.floor(Math.random() * LOGO_STYLES.length)].id
    const nextShape = LOGO_SHAPES[Math.floor(Math.random() * LOGO_SHAPES.length)].id
    const nextSymbol = LOGO_SYMBOLS[Math.floor(Math.random() * LOGO_SYMBOLS.length)].id
    const nextPalette = QUICK_COLOR_PALETTES[Math.floor(Math.random() * QUICK_COLOR_PALETTES.length)]
    updateLogo({
      style: nextStyle,
      shape: nextShape,
      symbol: nextSymbol,
      backgroundColor: nextPalette.primary,
      accentColor: nextPalette.accent,
    })
  }

  const handleCopySvg = async () => {
    const svg = logo.includeWordmark ? lockupDarkSvg : iconSvg
    await navigator.clipboard.writeText(svg)
    setCopiedSvg(true)
    onNotify?.('Código SVG do logo copiado!')
    setTimeout(() => setCopiedSvg(false), 2000)
  }

  const handleDownloadSvg = (variant: 'icon' | 'lockup') => {
    const svg = variant === 'icon' ? iconSvg : lockupDarkSvg
    const suffix = variant === 'icon' ? 'icone' : 'logo'
    downloadLogoSvg(svg, `${project.slug || 'projeto'}-${suffix}.svg`)
    onNotify?.(`Arquivo ${project.slug || 'projeto'}-${suffix}.svg baixado!`)
  }

  const goPrev = () => {
    if (stepIdx <= 0) onGoPrevPhase()
    else onStepChange(VISUAL_STEPS[stepIdx - 1].id)
  }

  const goNext = () => {
    if (stepIdx < VISUAL_STEPS.length - 1) onStepChange(VISUAL_STEPS[stepIdx + 1].id)
  }

  return (
    <div className="space-y-5">
      {/* Phase Progress & Substep Pills */}
      <div className="sk-card px-4 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Etapa 5: Visual, Logo &amp; Experiência (UI)</span>
            {design.letAgentDecide && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
              >
                Modo IA automático
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span style={{ color: 'var(--text-muted)' }}>
              {design.letAgentDecide ? 'Autonomia visual ativada · 100%' : `${filledCount} de 5 blocos preenchidos · ${pct}%`}
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, letAgentDecide: !p.design.letAgentDecide },
                }))
              }
              className="text-[11px] font-semibold underline cursor-pointer"
              style={{ color: design.letAgentDecide ? 'var(--orange)' : 'var(--text-muted)' }}
              title="Alternar entre criação manual (visual + logo) e autonomia total da IA"
            >
              {design.letAgentDecide ? 'Desativar modo automático' : 'Delegar visual à IA'}
            </button>
          </div>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-elevated)' }}>
          <div className="h-full rounded-full transition-all duration-300 sk-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {VISUAL_STEPS.map((s) => {
            const active = s.id === step
            const done = s.id !== 'intro' && s.id !== 'revisao' && stepFilled[s.id]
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
                ) : s.id === 'intro' ? (
                  <Palette className="w-3 h-3" />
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

      {/* Notice ONLY when automatic mode is active */}
      {design.letAgentDecide && (
        <div
          className="sk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border"
          style={{
            borderColor: 'var(--accent-border)',
            background: 'var(--accent-soft)',
          }}
        >
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
            <div>
              <div className="text-sm font-bold">Modo visual automático ativado</div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                O agente terá liberdade criativa para definir a interface. Quer personalizar seu próprio estilo e logo? Basta escolher um estilo abaixo ou editar qualquer bloco.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => ({
                ...p,
                design: { ...p.design, letAgentDecide: false },
              }))
            }
            className="sk-btn-primary shrink-0 text-xs"
          >
            Personalizar Visual &amp; Logo
          </button>
        </div>
      )}

      {/* INTRO: Visual & Logo Studio + 1-Click Visual Blueprints */}
      {step === 'intro' && (
        <div className="space-y-5">
          {/* Live Studio Hero with Actual Logo & Theme Preview */}
          <div className="sk-hero rounded-2xl p-6 sm:p-8">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  FASE 5 DE 5 · ESTÚDIO VISUAL, LOGO &amp; DESIGN SPEC
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  Crie o visual e o logo do seu projeto
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Escolha um <strong style={{ color: 'var(--text-primary)' }}>Estilo Visual pronto em 1 clique</strong>, monte o{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>Logo em SVG</strong> (já exportado em <code>public/logo.svg</code> e{' '}
                  <code>favicon.svg</code> no ZIP) e defina cores, tipografia e telas antes do código.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => onStepChange('5.2')} className="sk-btn-primary text-xs">
                    <Shapes className="w-4 h-4" />
                    Criar / Editar Logo (SVG)
                  </button>
                  <button type="button" onClick={() => onStepChange('5.1')} className="sk-btn-ghost text-xs">
                    <Palette className="w-4 h-4" />
                    Identidade &amp; Cores
                  </button>
                  {onOpenAiDesign && (
                    <button type="button" onClick={onOpenAiDesign} className="sk-btn-ghost text-xs" style={{ borderColor: 'var(--orange-border)' }}>
                      <Bot className="w-4 h-4" style={{ color: 'var(--orange)' }} />
                      Sugerir Visual &amp; Logo com IA
                    </button>
                  )}
                </div>
              </div>

              {/* Live Mini App & Logo Card */}
              <div className="lg:col-span-5">
                <div
                  className="rounded-2xl p-4 border shadow-lg space-y-3"
                  style={{
                    background: isLightPreview ? '#f8fafc' : '#100d1c',
                    borderColor: `${primaryHex}55`,
                    color: isLightPreview ? '#0f172a' : '#f6f4fb',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: isLightPreview ? '#e2e8f0' : 'rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 shrink-0 [&>svg]:w-full [&>svg]:h-full"
                        dangerouslySetInnerHTML={{ __html: iconSvg }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold truncate" style={{ fontFamily: design.tokens.headingFont || 'inherit' }}>
                          {logo.brandName || formatBrandName(project.name)}
                        </div>
                        <div className="text-[10px] truncate opacity-70">
                          {logo.tagline || design.identity.themeSupport}
                        </div>
                      </div>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                      style={{ background: `${primaryHex}24`, color: primaryHex }}
                    >
                      Preview ao vivo
                    </span>
                  </div>

                  <div
                    className="rounded-xl p-3 border space-y-2"
                    style={{
                      background: isLightPreview ? '#ffffff' : '#18142a',
                      borderColor: isLightPreview ? '#e2e8f0' : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold" style={{ fontFamily: design.tokens.headingFont || 'inherit' }}>
                        Paleta &amp; Tipografia
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full border border-white/20" style={{ background: primaryHex }} title={`Primária: ${primaryHex}`} />
                        <span className="w-4 h-4 rounded-full border border-white/20" style={{ background: accentHex }} title={`Destaque: ${accentHex}`} />
                      </div>
                    </div>
                    <div className="text-[11px] opacity-75">
                      {design.tokens.headingFont || 'Plus Jakarta Sans'} · {design.tokens.bodyFont || 'Inter'}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span
                        className="px-3 py-1 rounded-lg text-[11px] font-semibold text-white"
                        style={{ background: `linear-gradient(135deg, ${primaryHex}, ${accentHex})` }}
                      >
                        Ação principal
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium border"
                        style={{
                          borderColor: isLightPreview ? '#cbd5e1' : 'rgba(255,255,255,0.14)',
                        }}
                      >
                        Secundário
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 1-Click Visual Style Blueprints */}
          <div className="sk-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <h3 className="text-sm font-bold">Estilos Visuais &amp; Identidade em 1 clique</h3>
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Clique em qualquer tema visual abaixo para preencher automaticamente paleta, fontes, superfícies, tom visual e estilo do logo — depois ajuste cada detalhe nas etapas 5.1 a 5.5.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {VISUAL_BLUEPRINTS.map((bp) => {
                const isSelected =
                  !design.letAgentDecide &&
                  design.tokens.primaryColor.toLowerCase() === bp.primaryColor.toLowerCase() &&
                  design.tokens.accentColor.toLowerCase() === bp.accentColor.toLowerCase()
                const justApplied = appliedBlueprintId === bp.id

                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => applyBlueprint(bp)}
                    className="sk-card-elevated p-4 text-left space-y-3 cursor-pointer transition-all hover:border-[var(--accent-border)] flex flex-col justify-between"
                    style={{
                      borderColor: isSelected ? 'var(--accent-border)' : undefined,
                      boxShadow: isSelected ? '0 0 0 1px var(--accent-border)' : undefined,
                    }}
                  >
                    {/* Visual Thumbnail */}
                    <div
                      className="rounded-xl p-3 border space-y-2"
                      style={{
                        background: bp.previewBg,
                        borderColor: `${bp.primaryColor}40`,
                        color: bp.previewText,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-5 h-5 rounded-md inline-block"
                            style={{ background: `linear-gradient(135deg, ${bp.primaryColor}, ${bp.accentColor})` }}
                          />
                          <span className="text-[11px] font-bold">{bp.name}</span>
                        </div>
                        <span className="text-[9px] opacity-70">{bp.themeSupport.split(' ')[0]}</span>
                      </div>
                      <div
                        className="rounded-lg p-2 flex items-center justify-between gap-2"
                        style={{ background: bp.previewCard }}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="h-1.5 w-3/4 rounded-full" style={{ background: bp.primaryColor, opacity: 0.85 }} />
                          <div className="h-1.5 w-1/2 rounded-full opacity-30" style={{ background: bp.previewText }} />
                        </div>
                        <span
                          className="px-2 py-0.5 rounded text-[9px] font-bold text-white shrink-0"
                          style={{ background: bp.accentColor }}
                        >
                          CTA
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{bp.name}</span>
                        {(isSelected || justApplied) && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                            style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                            {justApplied ? 'Aplicado!' : 'Ativo'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {bp.tagline}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                        <span>{bp.headingFont}</span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: bp.primaryColor }} />
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: bp.accentColor }} />
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="sk-card p-5 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={onGoPrevPhase} className="sk-btn-ghost">
              <ArrowLeft className="w-4 h-4" />
              Voltar à Fase 4
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => onStepChange('5.2')} className="sk-btn-ghost">
                <Shapes className="w-4 h-4" />
                Ir para Criador de Logo
              </button>
              <button type="button" onClick={() => onStepChange('5.1')} className="sk-btn-primary">
                Personalizar passo a passo (5.1 → 5.5)
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5.1 IDENTIDADE */}
      {step === '5.1' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.1 · IDENTIDADE"
            stepNumber="5.1"
            title="Identidade e tom visual"
            subtitle="Qual sensação a interface precisa transmitir logo no primeiro segundo?"
          />

          <Field label="Tom visual">
            <input
              className="sk-input"
              value={design.identity.visualTone}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    letAgentDecide: false,
                    identity: { ...p.design.identity, visualTone: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Minimalista técnico, escuro elegante com destaques em verde esmeralda"
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Referências visuais">
              <input
                className="sk-input"
                value={design.identity.references}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: {
                      ...p.design,
                      letAgentDecide: false,
                      identity: { ...p.design.identity, references: e.target.value },
                    },
                  }))
                }
                placeholder="Ex.: Linear, Stripe, Raycast, Vercel"
              />
            </Field>
            <Field label="Suporte a tema">
              <select
                className="sk-input"
                value={design.identity.themeSupport}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: {
                      ...p.design,
                      letAgentDecide: false,
                      identity: {
                        ...p.design.identity,
                        themeSupport: e.target.value as 'Automático (Claro/Escuro)' | 'Dark-first' | 'Light-first',
                      },
                    },
                  }))
                }
              >
                <option value="Automático (Claro/Escuro)">Automático (Claro/Escuro)</option>
                <option value="Dark-first">Dark-first</option>
                <option value="Light-first">Light-first</option>
              </select>
            </Field>
          </div>

          <Field label="Voz e linguagem dos textos (microcopy)">
            <input
              className="sk-input"
              value={design.identity.brandVoice}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    letAgentDecide: false,
                    identity: { ...p.design.identity, brandVoice: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Português claro, direto, amigável e sem jargão técnico para o usuário final"
            />
          </Field>
        </div>
      )}

      {/* 5.2 LOGO & MARCA (Interactive SVG Logo Creator) */}
      {step === '5.2' && (
        <div className="sk-card p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <StepHeaderCard
              badge="VISUAL · ETAPA 5.2 · LOGO & MARCA"
              stepNumber="5.2"
              title="Criador de Logo & Identidade de Marca"
              subtitle="Monte seu logo vetorial em SVG com preview ao vivo — ele entra automaticamente no Prompt Inicial, em docs/05-DESIGN.md e como public/logo.svg e favicon.svg no ZIP."
            />
            <button
              type="button"
              onClick={randomizeLogo}
              className="sk-btn-ghost text-xs shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Gerar variação
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Logo Controls */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Nome da marca no logo">
                  <input
                    className="sk-input"
                    value={logo.brandName}
                    onChange={(e) => updateLogo({ brandName: e.target.value })}
                    placeholder="Ex.: SprintFlow"
                  />
                </Field>
                <Field label="Tagline / Slogan (opcional)">
                  <input
                    className="sk-input"
                    value={logo.tagline}
                    onChange={(e) => updateLogo({ tagline: e.target.value })}
                    placeholder="Ex.: Sprints & entregas sem atraso"
                  />
                </Field>
              </div>

              <Field
                label="Conceito visual do logo (briefing para a IA)"
                hint="Descreva o significado ou estilo desejado caso o agente refine ou crie variações da marca."
              >
                <input
                  className="sk-input"
                  value={logo.concept}
                  onChange={(e) => updateLogo({ concept: e.target.value })}
                  placeholder="Ex.: Camadas geométricas minimalistas simbolizando organização modular e velocidade"
                />
              </Field>

              <Field label="Estilo do logo">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {LOGO_STYLES.map((st) => {
                    const active = logo.style === st.id
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateLogo({ style: st.id })}
                        className="p-2.5 rounded-xl border text-left cursor-pointer transition-colors"
                        style={{
                          background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                          borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                        }}
                      >
                        <div className="text-xs font-bold" style={{ color: active ? 'var(--accent)' : 'var(--text-primary)' }}>
                          {st.label}
                        </div>
                        <div className="text-[10px] mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                          {st.desc}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </Field>

              <Field label="Formato da moldura">
                <div className="flex flex-wrap gap-2">
                  {LOGO_SHAPES.map((sh) => {
                    const active = logo.shape === sh.id
                    return (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => updateLogo({ shape: sh.id })}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                        style={{
                          background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                          borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                          color: active ? 'var(--accent)' : 'var(--text-secondary)',
                        }}
                      >
                        {sh.label}
                      </button>
                    )
                  })}
                </div>
              </Field>

              {logo.style !== 'monogram' && (
                <Field label="Símbolo vetorial">
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {LOGO_SYMBOLS.map((sym) => {
                      const active = logo.symbol === sym.id
                      const previewThumb = generateLogoIconSvg(
                        { ...logo, symbol: sym.id },
                        project.name,
                        `sym-${sym.id}`
                      )
                      return (
                        <button
                          key={sym.id}
                          type="button"
                          onClick={() => updateLogo({ symbol: sym.id })}
                          className="p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors"
                          style={{
                            background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                            borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                            color: active ? 'var(--accent)' : 'var(--text-secondary)',
                          }}
                        >
                          <span
                            className="w-6 h-6 shrink-0 [&>svg]:w-full [&>svg]:h-full"
                            dangerouslySetInnerHTML={{ __html: previewThumb }}
                          />
                          <span className="text-[11px] font-medium truncate">{sym.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </Field>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Cor principal do logo">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={safeHex(logo.backgroundColor, '#8b5cf6')}
                      onChange={(e) => updateLogo({ backgroundColor: e.target.value })}
                      className="w-10 h-10 rounded-xl border cursor-pointer bg-transparent p-1"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                    <input
                      className="sk-input font-mono text-xs"
                      value={logo.backgroundColor}
                      onChange={(e) => updateLogo({ backgroundColor: e.target.value })}
                    />
                  </div>
                </Field>
                <Field label="Cor secundária / degradê">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={safeHex(logo.accentColor, '#f97316')}
                      onChange={(e) => updateLogo({ accentColor: e.target.value })}
                      className="w-10 h-10 rounded-xl border cursor-pointer bg-transparent p-1"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                    <input
                      className="sk-input font-mono text-xs"
                      value={logo.accentColor}
                      onChange={(e) => updateLogo({ accentColor: e.target.value })}
                    />
                  </div>
                </Field>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="accent-purple-500 cursor-pointer"
                    checked={logo.includeWordmark}
                    onChange={(e) => updateLogo({ includeWordmark: e.target.checked })}
                  />
                  <span>Incluir nome da marca (wordmark horizontal) no logo</span>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    updateLogo({
                      backgroundColor: primaryHex,
                      accentColor: accentHex,
                    })
                  }
                  className="text-xs font-semibold underline cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  Sincronizar com cores da paleta
                </button>
              </div>

              <Field label="Regras de aplicação (header, favicon, tema)">
                <input
                  className="sk-input text-xs"
                  value={logo.usageNotes}
                  onChange={(e) => updateLogo({ usageNotes: e.target.value })}
                />
              </Field>
            </div>

            {/* Right: Live SVG Preview Panel */}
            <div className="lg:col-span-5 space-y-4">
              <div className="sk-card-elevated p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    Preview ao vivo (SVG)
                  </span>
                  <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                    public/logo.svg · favicon.svg
                  </span>
                </div>

                {/* Dark Surface Preview */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Sobre fundo escuro
                  </div>
                  <div
                    className="rounded-xl p-5 border flex items-center justify-center min-h-[100px]"
                    style={{ background: '#0c0a14', borderColor: 'rgba(255,255,255,0.1)' }}
                  >
                    <div
                      className="max-w-full [&>svg]:max-w-full [&>svg]:h-14 [&>svg]:w-auto"
                      dangerouslySetInnerHTML={{ __html: logo.includeWordmark ? lockupDarkSvg : iconSvg }}
                    />
                  </div>
                </div>

                {/* Light Surface Preview */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Sobre fundo claro
                  </div>
                  <div
                    className="rounded-xl p-5 border flex items-center justify-center min-h-[100px]"
                    style={{ background: '#f8fafc', borderColor: 'rgba(15,23,42,0.12)' }}
                  >
                    <div
                      className="max-w-full [&>svg]:max-w-full [&>svg]:h-14 [&>svg]:w-auto"
                      dangerouslySetInnerHTML={{ __html: logo.includeWordmark ? lockupLightSvg : iconSvg }}
                    />
                  </div>
                </div>

                {/* Browser Tab Favicon + Header Mini Mockup */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div
                    className="rounded-xl p-3 border space-y-1.5"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                      Favicon (aba)
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-black/30">
                      <span
                        className="w-4 h-4 shrink-0 [&>svg]:w-full [&>svg]:h-full"
                        dangerouslySetInnerHTML={{ __html: iconSvg }}
                      />
                      <span className="text-[11px] truncate font-medium">
                        {logo.brandName || formatBrandName(project.name)}
                      </span>
                    </div>
                  </div>
                  <div
                    className="rounded-xl p-3 border space-y-1.5"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                      Ícone App (48px)
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-10 h-10 shrink-0 [&>svg]:w-full [&>svg]:h-full"
                        dangerouslySetInnerHTML={{ __html: iconSvg }}
                      />
                      <span className="text-[10px] leading-tight" style={{ color: 'var(--text-muted)' }}>
                        Pronto para PWA &amp; sidebar
                      </span>
                    </div>
                  </div>
                </div>

                {/* Export Actions */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDownloadSvg(logo.includeWordmark ? 'lockup' : 'icon')}
                    className="sk-btn-primary text-xs flex-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar logo.svg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSvg('icon')}
                    className="sk-btn-ghost text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Ícone
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySvg}
                    className="sk-btn-ghost text-xs"
                  >
                    {copiedSvg ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSvg ? 'Copiado!' : 'Copiar SVG'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5.3 CORES & FONTES */}
      {step === '5.3' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.3 · TOKENS"
            stepNumber="5.3"
            title="Paleta de cores & tipografia"
            subtitle="Defina os tokens visuais base que o agente vai usar no CSS/Tailwind e veja o resultado em tempo real."
          />

          {/* Quick Color Palettes */}
          <div className="space-y-2">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Paletas sugeridas (1 clique)
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_COLOR_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: {
                        ...p.design,
                        letAgentDecide: false,
                        tokens: {
                          ...p.design.tokens,
                          primaryColor: pal.primary,
                          accentColor: pal.accent,
                        },
                      },
                    }))
                  }
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer hover:border-[var(--accent-border)]"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center -space-x-1">
                    <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: pal.primary }} />
                    <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: pal.accent }} />
                  </span>
                  <span>{pal.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Cor primária">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryHex}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, primaryColor: e.target.value } },
                    }))
                  }
                  className="w-11 h-11 rounded-xl border cursor-pointer bg-transparent p-1"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <input
                  className="sk-input font-mono"
                  value={design.tokens.primaryColor}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, primaryColor: e.target.value } },
                    }))
                  }
                />
              </div>
            </Field>
            <Field label="Cor de destaque (accent)">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentHex}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, accentColor: e.target.value } },
                    }))
                  }
                  className="w-11 h-11 rounded-xl border cursor-pointer bg-transparent p-1"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <input
                  className="sk-input font-mono"
                  value={design.tokens.accentColor}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, accentColor: e.target.value } },
                    }))
                  }
                />
              </div>
            </Field>
          </div>

          {/* Quick Font Pairings */}
          <div className="space-y-2">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Combinações tipográficas rápidas
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_FONT_PAIRINGS.map((fp) => (
                <button
                  key={fp.label}
                  type="button"
                  onClick={() =>
                    onUpdateProject((p) => ({
                      ...p,
                      design: {
                        ...p.design,
                        letAgentDecide: false,
                        tokens: { ...p.design.tokens, headingFont: fp.heading, bodyFont: fp.body },
                      },
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg text-xs border cursor-pointer hover:border-[var(--accent-border)]"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {fp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Fonte de títulos">
              <input
                className="sk-input"
                value={design.tokens.headingFont}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, headingFont: e.target.value } },
                  }))
                }
                placeholder="Ex.: Inter, Space Grotesk, Plus Jakarta Sans"
              />
            </Field>
            <Field label="Fonte de corpo">
              <input
                className="sk-input"
                value={design.tokens.bodyFont}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, bodyFont: e.target.value } },
                  }))
                }
                placeholder="Ex.: Inter, DM Sans"
              />
            </Field>
            <Field label="Estilo de superfícies">
              <input
                className="sk-input"
                value={design.tokens.surfaceStyle}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, surfaceStyle: e.target.value } },
                  }))
                }
              />
            </Field>
            <Field label="Arredondamento / Bordas">
              <input
                className="sk-input"
                value={design.tokens.borderRadius}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    design: { ...p.design, letAgentDecide: false, tokens: { ...p.design.tokens, borderRadius: e.target.value } },
                  }))
                }
              />
            </Field>
          </div>

          {/* Live Token Preview */}
          <div
            className="rounded-2xl p-5 border space-y-3"
            style={{
              background: isLightPreview ? '#f8fafc' : '#0f0d1b',
              borderColor: `${primaryHex}44`,
              color: isLightPreview ? '#0f172a' : '#f6f4fb',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: iconSvg }} />
                <div>
                  <div className="text-sm font-extrabold" style={{ fontFamily: design.tokens.headingFont || 'inherit' }}>
                    {logo.brandName || formatBrandName(project.name)} · Preview dos Tokens
                  </div>
                  <div className="text-[11px] opacity-70">
                    Primária {primaryHex} · Destaque {accentHex} · {design.tokens.headingFont} / {design.tokens.bodyFont}
                  </div>
                </div>
              </div>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                style={{ background: `${accentHex}24`, color: accentHex }}
              >
                Status ativo
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="px-4 py-2 rounded-xl text-xs font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${primaryHex}, ${accentHex})` }}
              >
                Botão Primário
              </span>
              <span
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border"
                style={{ borderColor: `${primaryHex}66`, color: primaryHex, background: `${primaryHex}16` }}
              >
                Botão Secundário
              </span>
              <span className="text-xs opacity-75">
                Texto de corpo legível com contraste AA ({design.identity.themeSupport}).
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 5.4 LAYOUT & TELAS */}
      {step === '5.4' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.4 · LAYOUT & TELAS"
            stepNumber="5.4"
            title="Estrutura de navegação e telas principais"
            subtitle="Descreva as páginas ou visões que o usuário vai percorrer."
          />

          <Field label="Padrão de navegação">
            <input
              className="sk-input"
              value={design.layout.navigationPattern}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, letAgentDecide: false, layout: { ...p.design.layout, navigationPattern: e.target.value } },
                }))
              }
              placeholder="Ex.: Topbar limpa com logo à esquerda, abas ao centro e botão de ação principal à direita"
            />
          </Field>

          <StringListEditor
            label="Telas-chave do sistema"
            items={design.layout.keyScreens}
            placeholder="Ex.: Tela principal do quadro Kanban com colunas lado a lado"
            onChange={(keyScreens) =>
              onUpdateProject((p) => ({
                ...p,
                design: { ...p.design, letAgentDecide: false, layout: { ...p.design.layout, keyScreens } },
              }))
            }
          />

          <Field label="Responsividade">
            <input
              className="sk-input"
              value={design.layout.responsiveness}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: { ...p.design, letAgentDecide: false, layout: { ...p.design.layout, responsiveness: e.target.value } },
                }))
              }
            />
          </Field>
        </div>
      )}

      {/* 5.5 COMPONENTES & ACESSIBILIDADE */}
      {step === '5.5' && (
        <div className="sk-card p-6 sm:p-7 space-y-5">
          <StepHeaderCard
            badge="VISUAL · ETAPA 5.5 · COMPONENTES & ACESSIBILIDADE"
            stepNumber="5.5"
            title="Componentes, microinterações & acessibilidade"
            subtitle="Detalhes que deixam a interface viva, confiável e agradável de usar."
          />

          <Field label="Componentes essenciais">
            <textarea
              rows={3}
              className="sk-input"
              value={design.componentsAndUx.keyComponents}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    letAgentDecide: false,
                    componentsAndUx: { ...p.design.componentsAndUx, keyComponents: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Cards interativos, modal de edição, badges de status, barra de filtros, toasts"
            />
          </Field>

          <Field label="Microinterações e feedback">
            <input
              className="sk-input"
              value={design.componentsAndUx.microinteractions}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    letAgentDecide: false,
                    componentsAndUx: { ...p.design.componentsAndUx, microinteractions: e.target.value },
                  },
                }))
              }
              placeholder="Ex.: Realce suave ao arrastar, confirmação ao copiar/salvar, estados vazios educativos"
            />
          </Field>

          <Field label="Notas de acessibilidade">
            <input
              className="sk-input"
              value={design.componentsAndUx.accessibilityNotes}
              onChange={(e) =>
                onUpdateProject((p) => ({
                  ...p,
                  design: {
                    ...p.design,
                    letAgentDecide: false,
                    componentsAndUx: { ...p.design.componentsAndUx, accessibilityNotes: e.target.value },
                  },
                }))
              }
            />
          </Field>
        </div>
      )}

      {step === 'revisao' && (
        <PhaseReviewBox
          project={project}
          docKey="design"
          title="Revisão da Etapa 5 · Visual, Logo & UX"
          nextPhaseLabel="Etapa 6: Build & Prompt Inicial"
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
          <div className="flex items-center gap-2">
            {onOpenAiDesign && (
              <button type="button" onClick={onOpenAiDesign} className="sk-btn-ghost text-xs hidden sm:inline-flex">
                <Wand2 className="w-3.5 h-3.5" style={{ color: 'var(--orange)' }} />
                Sugerir com IA
              </button>
            )}
            <button type="button" onClick={goNext} className="sk-btn-primary">
              Próxima etapa
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
