import { createId } from '../data/presets'
import {
  DependencyCategory,
  DesignData,
  LogoShape,
  LogoStyle,
  LogoSymbol,
  MoSCoW,
  Priority,
  SkaFoldProject,
} from '../types/project'
import { formatBrandName, getSafeLogo, LOGO_SHAPES, LOGO_STYLES, LOGO_SYMBOLS } from './logoGenerator'

export type AiProvider = 'ollama' | 'openrouter' | 'gemini' | 'openai' | 'anthropic'
export type AiAction = 'full_plan' | 'suggest_prd' | 'suggest_trd' | 'suggest_design' | 'audit_plan'

export interface AiSettings {
  provider: AiProvider
  apiKey: string
  baseUrl: string
  model: string
  ollamaThink?: boolean
}

export interface OllamaModelInfo {
  name: string
  sizeBytes?: number
  parameterSize?: string
}

export interface LlmProgress {
  phase: 'connecting' | 'thinking' | 'generating'
  tokens: number
  thinkingTokens: number
  elapsedMs: number
  preview: string
}

export interface LlmCallOptions {
  signal?: AbortSignal
  expectJson?: boolean
  onProgress?: (progress: LlmProgress) => void
}

const AI_SETTINGS_KEY = 'skafold.aiSettings.v1'

export const DEFAULT_MODELS: Record<AiProvider, string> = {
  ollama: 'llama3.2',
  openrouter: 'google/gemini-2.5-flash',
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-sonnet-latest',
}

export function loadAiSettings(): AiSettings {
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiSettings>
      const provider: AiProvider =
        parsed.provider === 'openrouter' ||
        parsed.provider === 'gemini' ||
        parsed.provider === 'openai' ||
        parsed.provider === 'anthropic' ||
        parsed.provider === 'ollama'
          ? parsed.provider
          : 'ollama'
      return {
        provider,
        apiKey: parsed.apiKey ?? '',
        baseUrl: parsed.baseUrl ?? 'http://localhost:11434',
        model: parsed.model ?? DEFAULT_MODELS[provider],
        ollamaThink: parsed.ollamaThink ?? false,
      }
    }
  } catch {
    // ignore
  }
  return {
    provider: 'ollama',
    apiKey: '',
    baseUrl: 'http://localhost:11434',
    model: DEFAULT_MODELS.ollama,
    ollamaThink: false,
  }
}

export function saveAiSettings(settings: AiSettings): void {
  localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings))
}

export async function fetchOllamaModels(baseUrl: string, signal?: AbortSignal): Promise<OllamaModelInfo[]> {
  const base = (baseUrl || 'http://localhost:11434').replace(/\/+$/, '')
  let res: Response
  try {
    res = await fetch(`${base}/api/tags`, { method: 'GET', signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new Error(
      `Não foi possível conectar ao Ollama em ${base}. Verifique se ele está rodando e com CORS liberado.`
    )
  }
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`Erro ao listar modelos do Ollama (${res.status}): ${txt.slice(0, 180)}`)
  }
  const data = (await res.json()) as {
    models?: Array<{
      name?: string
      size?: number
      details?: { parameter_size?: string }
    }>
  }
  return (data.models ?? [])
    .filter((m): m is { name: string; size?: number; details?: { parameter_size?: string } } => Boolean(m.name))
    .map((m) => ({
      name: m.name,
      sizeBytes: m.size,
      parameterSize: m.details?.parameter_size,
    }))
}

async function callOllamaStream(
  settings: AiSettings,
  systemPrompt: string,
  userPrompt: string,
  options?: LlmCallOptions
): Promise<string> {
  const base = (settings.baseUrl || 'http://localhost:11434').replace(/\/+$/, '')
  const startedAt = Date.now()

  options?.onProgress?.({
    phase: 'connecting',
    tokens: 0,
    thinkingTokens: 0,
    elapsedMs: 0,
    preview: '',
  })

  const buildPayload = (includeThink: boolean): Record<string, unknown> => {
    const payload: Record<string, unknown> = {
      model: settings.model || DEFAULT_MODELS.ollama,
      stream: true,
      options: {
        temperature: 0.35,
        num_ctx: 8192,
      },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }
    if (includeThink) {
      payload.think = Boolean(settings.ollamaThink)
    }
    if (options?.expectJson) {
      payload.format = 'json'
    }
    return payload
  }

  const doFetch = async (includeThink: boolean): Promise<Response> => {
    try {
      return await fetch(`${base}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: options?.signal,
        body: JSON.stringify(buildPayload(includeThink)),
      })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err
      throw new Error(
        `Não foi possível conectar ao Ollama em ${base}. Verifique se o servidor está ativo e com CORS liberado.`
      )
    }
  }

  let res = await doFetch(true)
  if (!res.ok && res.status === 400) {
    const errText = await res.text()
    if (/think/i.test(errText)) {
      res = await doFetch(false)
    } else {
      throw new Error(`Erro no Ollama (${res.status}): ${errText.slice(0, 220)}`)
    }
  }

  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`Erro no Ollama (${res.status}): ${txt.slice(0, 220)}`)
  }

  if (!res.body) {
    const data = (await res.json()) as { message?: { content?: string } }
    return data.message?.content ?? ''
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let content = ''
  let thinking = ''
  let tokens = 0
  let thinkingTokens = 0
  let lastEmit = 0

  const emitProgress = (force = false) => {
    if (!options?.onProgress) return
    const now = Date.now()
    if (!force && now - lastEmit < 80) return
    lastEmit = now
    const phase: LlmProgress['phase'] = content.length > 0 ? 'generating' : thinking.length > 0 ? 'thinking' : 'connecting'
    const sourceText = content.length > 0 ? content : thinking
    options.onProgress({
      phase,
      tokens,
      thinkingTokens,
      elapsedMs: now - startedAt,
      preview: sourceText.slice(-500),
    })
  }

  const processLine = (line: string) => {
    const trimmed = line.trim()
    if (!trimmed) return
    let parsed: {
      error?: string
      done?: boolean
      eval_count?: number
      message?: { content?: string; thinking?: string }
    }
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      return
    }
    if (parsed.error) {
      throw new Error(`Erro no Ollama: ${parsed.error}`)
    }
    const deltaThinking = parsed.message?.thinking
    if (deltaThinking) {
      thinking += deltaThinking
      thinkingTokens += 1
    }
    const deltaContent = parsed.message?.content
    if (deltaContent) {
      content += deltaContent
      tokens += 1
    }
    if (parsed.done && typeof parsed.eval_count === 'number' && parsed.eval_count > 0) {
      tokens = Math.max(tokens, parsed.eval_count - thinkingTokens)
    }
    emitProgress(Boolean(parsed.done))
  }

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        processLine(line)
      }
    }
    buffer += decoder.decode()
    if (buffer.trim()) {
      processLine(buffer)
    }
  } finally {
    reader.releaseLock()
  }

  return content
}

async function callLlm(
  settings: AiSettings,
  systemPrompt: string,
  userPrompt: string,
  options?: LlmCallOptions
): Promise<string> {
  if (settings.provider !== 'ollama' && !settings.apiKey.trim()) {
    throw new Error('Informe sua chave de API para o provedor selecionado (ou use Ollama local).')
  }

  if (settings.provider === 'ollama') {
    return callOllamaStream(settings, systemPrompt, userPrompt, options)
  }

  if (settings.provider === 'openrouter') {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: options?.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3400',
        'X-Title': 'SkaFold',
      },
      body: JSON.stringify({
        model: settings.model || DEFAULT_MODELS.openrouter,
        temperature: 0.35,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    })
    if (!res.ok) {
      const txt = await res.text()
      throw new Error(`Erro no OpenRouter (${res.status}): ${txt.slice(0, 220)}`)
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    return data.choices?.[0]?.message?.content ?? ''
  }

  if (settings.provider === 'gemini') {
    const model = settings.model || DEFAULT_MODELS.gemini
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`
    const res = await fetch(url, {
      method: 'POST',
      signal: options?.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.35 },
      }),
    })
    if (!res.ok) {
      const txt = await res.text()
      throw new Error(`Erro na API Gemini (${res.status}): ${txt.slice(0, 220)}`)
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  }

  if (settings.provider === 'openai') {
    const base = (settings.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      signal: options?.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.model || DEFAULT_MODELS.openai,
        temperature: 0.35,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    })
    if (!res.ok) {
      const txt = await res.text()
      throw new Error(`Erro na API OpenAI (${res.status}): ${txt.slice(0, 220)}`)
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    return data.choices?.[0]?.message?.content ?? ''
  }

  // Anthropic Claude
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal: options?.signal,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey.trim(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: settings.model || DEFAULT_MODELS.anthropic,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  })
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`Erro na API Anthropic (${res.status}): ${txt.slice(0, 220)}`)
  }
  const data = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>
  }
  return data.content?.find((c) => c.type === 'text')?.text ?? ''
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
  const fenced = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1].trim() : withoutThink
  const firstBrace = candidate.indexOf('{')
  const lastBrace = candidate.lastIndexOf('}')
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('O modelo não retornou um JSON válido. Tente novamente ou use um modelo mais capaz.')
  }
  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>
  } catch {
    throw new Error(
      'O JSON retornado pelo modelo veio incompleto ou inválido. Tente novamente ou use o modo rápido (sem raciocínio).'
    )
  }
}

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0) : []
}

function validHex(v: unknown, fallback: string): string {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : fallback
}

function parseDesignFromJson(
  rawDesign: unknown,
  legacyVisualTone: unknown,
  base: SkaFoldProject,
  projectName: string
): DesignData {
  const d = (rawDesign && typeof rawDesign === 'object' ? rawDesign : {}) as Record<string, unknown>
  const l = (d.logo && typeof d.logo === 'object' ? d.logo : {}) as Record<string, unknown>
  const baseLogo = getSafeLogo(base.design, projectName)

  const themeRaw = str(d.themeSupport)
  const themeSupport: DesignData['identity']['themeSupport'] =
    themeRaw === 'Dark-first' || themeRaw === 'Light-first' || themeRaw === 'Automático (Claro/Escuro)'
      ? themeRaw
      : base.design.identity.themeSupport

  const primaryColor = validHex(d.primaryColor, base.design.tokens.primaryColor)
  const accentColor = validHex(d.accentColor, base.design.tokens.accentColor)

  const validStyles = LOGO_STYLES.map((s) => s.id)
  const validShapes = LOGO_SHAPES.map((s) => s.id)
  const validSymbols = LOGO_SYMBOLS.map((s) => s.id)

  const styleRaw = str(l.style) as LogoStyle
  const shapeRaw = str(l.shape) as LogoShape
  const symbolRaw = str(l.symbol) as LogoSymbol

  const visualTone = str(d.visualTone, str(legacyVisualTone, base.design.identity.visualTone))
  const keyScreens = strArray(d.keyScreens)

  return {
    ...base.design,
    letAgentDecide: false,
    identity: {
      visualTone,
      references: str(d.references, base.design.identity.references),
      themeSupport,
      brandVoice: str(d.brandVoice, base.design.identity.brandVoice),
    },
    logo: {
      ...baseLogo,
      brandName: str(l.brandName, formatBrandName(projectName)),
      tagline: str(l.tagline, baseLogo.tagline),
      concept: str(l.concept, baseLogo.concept),
      style: validStyles.includes(styleRaw) ? styleRaw : baseLogo.style,
      shape: validShapes.includes(shapeRaw) ? shapeRaw : baseLogo.shape,
      symbol: validSymbols.includes(symbolRaw) ? symbolRaw : baseLogo.symbol,
      backgroundColor: validHex(l.backgroundColor, primaryColor),
      accentColor: validHex(l.accentColor, accentColor),
      includeWordmark: typeof l.includeWordmark === 'boolean' ? l.includeWordmark : baseLogo.includeWordmark,
      usageNotes: str(l.usageNotes, baseLogo.usageNotes),
    },
    tokens: {
      primaryColor,
      accentColor,
      surfaceStyle: str(d.surfaceStyle, base.design.tokens.surfaceStyle),
      headingFont: str(d.headingFont, base.design.tokens.headingFont),
      bodyFont: str(d.bodyFont, base.design.tokens.bodyFont),
      borderRadius: str(d.borderRadius, base.design.tokens.borderRadius),
    },
    layout: {
      navigationPattern: str(d.navigationPattern, base.design.layout.navigationPattern),
      keyScreens: keyScreens.length > 0 ? keyScreens : base.design.layout.keyScreens,
      responsiveness: str(d.responsiveness, base.design.layout.responsiveness),
    },
    componentsAndUx: {
      keyComponents: str(d.keyComponents, base.design.componentsAndUx.keyComponents),
      microinteractions: str(d.microinteractions, base.design.componentsAndUx.microinteractions),
      accessibilityNotes: str(d.accessibilityNotes, base.design.componentsAndUx.accessibilityNotes),
    },
  }
}

export async function runFullPlanFromIdea(
  settings: AiSettings,
  idea: string,
  base: SkaFoldProject,
  options?: LlmCallOptions
): Promise<Partial<SkaFoldProject>> {
  const system = `Você é um Arquiteto de Produto e Engenharia Spec-Driven para Vibe Coding.
Responda APENAS com um objeto JSON válido (sem comentários nem texto fora do JSON), em Português do Brasil, seguindo exatamente este schema:
{
  "name": "slug-curto",
  "summary": "resumo em 1 frase",
  "problem": { "description": "", "affectedPeople": "", "currentWorkaround": "" },
  "objectives": [{ "goal": "", "metric": "", "target": "", "priority": "Alta" }],
  "stakeholders": [{ "name": "", "role": "", "need": "", "influence": "Alta" }],
  "inScope": ["..."],
  "outOfScope": ["..."],
  "constraints": { "timeline": "", "budget": "", "team": "", "mandatoryRules": "", "hardLimits": "" },
  "risks": [{ "risk": "", "impact": "Alta", "mitigation": "" }],
  "vision": { "oneLiner": "", "valueProposition": "", "targetAudience": "" },
  "requirements": [{ "code": "RF-01", "title": "", "description": "", "priority": "Must", "acceptanceCriteria": "" }],
  "features": [{ "code": "F-01", "name": "", "release": "MVP", "linkedRfCodes": "RF-01", "description": "" }],
  "principles": [{ "title": "", "description": "" }],
  "businessRules": [{ "code": "RN-01", "rule": "", "edgeCase": "" }],
  "architecture": { "pattern": "", "summary": "", "folderStructure": "", "dataFlow": "" },
  "stack": { "frontend": "", "backend": "", "database": "", "auth": "", "infrastructure": "", "testing": "", "observability": "" },
  "dependencies": [{ "name": "", "category": "Frontend", "version": "latest", "purpose": "" }],
  "avoidPackages": "",
  "dataModel": [{ "entity": "", "fields": "", "relations": "" }],
  "integrations": [{ "service": "", "purpose": "", "envVars": "" }],
  "adrs": [{ "code": "ADR-01", "title": "", "status": "Aceita", "context": "", "decision": "", "alternatives": "", "consequences": "" }],
  "design": {
    "visualTone": "",
    "references": "",
    "themeSupport": "Automático (Claro/Escuro)",
    "brandVoice": "",
    "primaryColor": "#8b5cf6",
    "accentColor": "#f97316",
    "surfaceStyle": "",
    "headingFont": "Plus Jakarta Sans",
    "bodyFont": "Inter",
    "borderRadius": "14px",
    "navigationPattern": "",
    "keyScreens": ["..."],
    "keyComponents": "",
    "microinteractions": "",
    "logo": {
      "brandName": "",
      "tagline": "",
      "concept": "",
      "style": "gradient_badge",
      "shape": "rounded_square",
      "symbol": "layers"
    }
  }
}`

  const user = `Gere um planejamento completo, pragmático e pronto para Vibe Coding em Docker para a seguinte ideia:\n\n${idea}`
  const raw = await callLlm(settings, system, user, { ...options, expectJson: true })
  const json = extractJsonObject(raw)

  const prob = (json.problem ?? {}) as Record<string, unknown>
  const cons = (json.constraints ?? {}) as Record<string, unknown>
  const vis = (json.vision ?? {}) as Record<string, unknown>
  const arch = (json.architecture ?? {}) as Record<string, unknown>
  const stk = (json.stack ?? {}) as Record<string, unknown>

  const objectivesRaw = Array.isArray(json.objectives) ? (json.objectives as Record<string, unknown>[]) : []
  const stakeholdersRaw = Array.isArray(json.stakeholders) ? (json.stakeholders as Record<string, unknown>[]) : []
  const risksRaw = Array.isArray(json.risks) ? (json.risks as Record<string, unknown>[]) : []
  const rfsRaw = Array.isArray(json.requirements) ? (json.requirements as Record<string, unknown>[]) : []
  const featsRaw = Array.isArray(json.features) ? (json.features as Record<string, unknown>[]) : []
  const prisRaw = Array.isArray(json.principles) ? (json.principles as Record<string, unknown>[]) : []
  const rulesRaw = Array.isArray(json.businessRules) ? (json.businessRules as Record<string, unknown>[]) : []
  const depsRaw = Array.isArray(json.dependencies) ? (json.dependencies as Record<string, unknown>[]) : []
  const dataRaw = Array.isArray(json.dataModel) ? (json.dataModel as Record<string, unknown>[]) : []
  const intRaw = Array.isArray(json.integrations) ? (json.integrations as Record<string, unknown>[]) : []
  const adrsRaw = Array.isArray(json.adrs) ? (json.adrs as Record<string, unknown>[]) : []

  return {
    name: str(json.name, base.name),
    summary: str(json.summary, base.summary),
    brd: {
      ...base.brd,
      problem: {
        description: str(prob.description, base.brd.problem.description),
        affectedPeople: str(prob.affectedPeople, base.brd.problem.affectedPeople),
        currentWorkaround: str(prob.currentWorkaround, base.brd.problem.currentWorkaround),
      },
      objectives:
        objectivesRaw.length > 0
          ? objectivesRaw.map((o) => ({
              id: createId('obj'),
              goal: str(o.goal),
              metric: str(o.metric),
              target: str(o.target),
              priority: (['Alta', 'Média', 'Baixa'].includes(str(o.priority)) ? str(o.priority) : 'Alta') as Priority,
            }))
          : base.brd.objectives,
      stakeholders: stakeholdersRaw.map((s) => ({
        id: createId('stk'),
        name: str(s.name),
        role: str(s.role),
        need: str(s.need),
        influence: (['Alta', 'Média', 'Baixa'].includes(str(s.influence)) ? str(s.influence) : 'Média') as Priority,
      })),
      scope: {
        inScope: strArray(json.inScope),
        outOfScope: strArray(json.outOfScope),
      },
      constraints: {
        timeline: str(cons.timeline),
        budget: str(cons.budget),
        team: str(cons.team),
        mandatoryRules: str(cons.mandatoryRules),
        hardLimits: str(cons.hardLimits),
      },
      risks: risksRaw.map((r) => ({
        id: createId('rsk'),
        risk: str(r.risk),
        impact: (['Alta', 'Média', 'Baixa'].includes(str(r.impact)) ? str(r.impact) : 'Média') as Priority,
        mitigation: str(r.mitigation),
      })),
    },
    prd: {
      ...base.prd,
      vision: {
        oneLiner: str(vis.oneLiner),
        valueProposition: str(vis.valueProposition),
        targetAudience: str(vis.targetAudience),
      },
      requirements: rfsRaw.map((r, i) => ({
        id: createId('rf'),
        code: str(r.code, `RF-${String(i + 1).padStart(2, '0')}`),
        title: str(r.title),
        description: str(r.description),
        priority: (['Must', 'Should', 'Could', 'Wont'].includes(str(r.priority)) ? str(r.priority) : 'Must') as MoSCoW,
        acceptanceCriteria: str(r.acceptanceCriteria),
        status: 'pendente',
      })),
      features: featsRaw.map((f, i) => ({
        id: createId('feat'),
        code: str(f.code, `F-${String(i + 1).padStart(2, '0')}`),
        name: str(f.name),
        release: (['MVP', 'v1.1', 'Futuro'].includes(str(f.release)) ? str(f.release) : 'MVP') as 'MVP' | 'v1.1' | 'Futuro',
        linkedRfCodes: str(f.linkedRfCodes),
        description: str(f.description),
        status: 'pendente',
      })),
    },
    constituicao: {
      ...base.constituicao,
      principles: prisRaw.map((p) => ({
        id: createId('pri'),
        title: str(p.title),
        description: str(p.description),
      })),
      businessRules: rulesRaw.map((r, i) => ({
        id: createId('rn'),
        code: str(r.code, `RN-${String(i + 1).padStart(2, '0')}`),
        rule: str(r.rule),
        edgeCase: str(r.edgeCase),
      })),
    },
    trd: {
      ...base.trd,
      architecture: {
        pattern: str(arch.pattern),
        summary: str(arch.summary),
        folderStructure: str(arch.folderStructure),
        dataFlow: str(arch.dataFlow),
      },
      stack: {
        frontend: str(stk.frontend),
        backend: str(stk.backend),
        database: str(stk.database),
        auth: str(stk.auth),
        infrastructure: str(stk.infrastructure),
        testing: str(stk.testing),
        observability: str(stk.observability),
      },
      dependencies: depsRaw.map((d) => ({
        id: createId('dep'),
        name: str(d.name),
        category: (['Frontend', 'Backend', 'Banco/ORM', 'Infra/DevOps', 'Qualidade', 'Outro'].includes(str(d.category))
          ? str(d.category)
          : 'Outro') as DependencyCategory,
        version: str(d.version, 'latest'),
        purpose: str(d.purpose),
      })),
      avoidPackages: str(json.avoidPackages),
      dataModel: dataRaw.map((e) => ({
        id: createId('ent'),
        entity: str(e.entity),
        fields: str(e.fields),
        relations: str(e.relations),
      })),
      integrations: intRaw.map((i) => ({
        id: createId('int'),
        service: str(i.service),
        purpose: str(i.purpose),
        envVars: str(i.envVars),
      })),
      adrs: adrsRaw.map((a, i) => ({
        id: createId('adr'),
        code: str(a.code, `ADR-${String(i + 1).padStart(2, '0')}`),
        title: str(a.title),
        status: 'Aceita',
        context: str(a.context),
        decision: str(a.decision),
        alternatives: str(a.alternatives),
        consequences: str(a.consequences),
      })),
    },
    design: parseDesignFromJson(json.design, json.visualTone, base, str(json.name, base.name)),
  }
}

export async function runSuggestPrd(
  settings: AiSettings,
  project: SkaFoldProject,
  options?: LlmCallOptions
): Promise<Partial<SkaFoldProject>> {
  const system = `Você é Product Manager Senior. Retorne APENAS JSON válido em Português do Brasil no formato:
{
  "vision": { "oneLiner": "", "valueProposition": "", "targetAudience": "" },
  "requirements": [{ "code": "RF-01", "title": "", "description": "", "priority": "Must", "acceptanceCriteria": "" }],
  "features": [{ "code": "F-01", "name": "", "release": "MVP", "linkedRfCodes": "RF-01", "description": "" }]
}`
  const user = `Com base neste BRD do projeto "${project.name}":
Problema: ${project.brd.problem.description}
Objetivos: ${project.brd.objectives.map((o) => `${o.goal} (meta: ${o.target})`).join('; ')}
No escopo: ${project.brd.scope.inScope.join('; ')}
Fora de escopo: ${project.brd.scope.outOfScope.join('; ')}

Sugira 4 a 6 Requisitos Funcionais com critérios de aceite testáveis e 2 a 4 Features do MVP.`

  const raw = await callLlm(settings, system, user, { ...options, expectJson: true })
  const json = extractJsonObject(raw)
  const vis = (json.vision ?? {}) as Record<string, unknown>
  const rfsRaw = Array.isArray(json.requirements) ? (json.requirements as Record<string, unknown>[]) : []
  const featsRaw = Array.isArray(json.features) ? (json.features as Record<string, unknown>[]) : []

  return {
    prd: {
      ...project.prd,
      vision: {
        oneLiner: str(vis.oneLiner, project.prd.vision.oneLiner),
        valueProposition: str(vis.valueProposition, project.prd.vision.valueProposition),
        targetAudience: str(vis.targetAudience, project.prd.vision.targetAudience),
      },
      requirements: rfsRaw.map((r, i) => ({
        id: createId('rf'),
        code: str(r.code, `RF-${String(i + 1).padStart(2, '0')}`),
        title: str(r.title),
        description: str(r.description),
        priority: (['Must', 'Should', 'Could', 'Wont'].includes(str(r.priority)) ? str(r.priority) : 'Must') as MoSCoW,
        acceptanceCriteria: str(r.acceptanceCriteria),
        status: 'pendente',
      })),
      features: featsRaw.map((f, i) => ({
        id: createId('feat'),
        code: str(f.code, `F-${String(i + 1).padStart(2, '0')}`),
        name: str(f.name),
        release: (['MVP', 'v1.1', 'Futuro'].includes(str(f.release)) ? str(f.release) : 'MVP') as 'MVP' | 'v1.1' | 'Futuro',
        linkedRfCodes: str(f.linkedRfCodes),
        description: str(f.description),
        status: 'pendente',
      })),
    },
  }
}

export async function runSuggestTrd(
  settings: AiSettings,
  project: SkaFoldProject,
  options?: LlmCallOptions
): Promise<Partial<SkaFoldProject>> {
  const system = `Você é Arquiteto de Software pragmático focado em Docker e Vibe Coding. Retorne APENAS JSON válido em Português do Brasil no formato:
{
  "architecture": { "pattern": "", "summary": "", "folderStructure": "", "dataFlow": "" },
  "stack": { "frontend": "", "backend": "", "database": "", "auth": "", "infrastructure": "", "testing": "", "observability": "" },
  "dependencies": [{ "name": "", "category": "Frontend", "version": "latest", "purpose": "" }],
  "avoidPackages": "",
  "dataModel": [{ "entity": "", "fields": "", "relations": "" }],
  "integrations": [{ "service": "", "purpose": "", "envVars": "" }],
  "adrs": [{ "code": "ADR-01", "title": "", "status": "Aceita", "context": "", "decision": "", "alternatives": "", "consequences": "" }]
}`
  const user = `Projeto: ${project.name}
Problema: ${project.brd.problem.description}
Restrições: ${JSON.stringify(project.brd.constraints)}
Requisitos (PRD): ${project.prd.requirements.map((r) => `${r.code} ${r.title}`).join('; ')}

Sugira uma arquitetura enxuta, stack, dependências exatas, modelo de dados, integrações/.env e 1-2 ADRs.`

  const raw = await callLlm(settings, system, user, { ...options, expectJson: true })
  const json = extractJsonObject(raw)
  const arch = (json.architecture ?? {}) as Record<string, unknown>
  const stk = (json.stack ?? {}) as Record<string, unknown>
  const depsRaw = Array.isArray(json.dependencies) ? (json.dependencies as Record<string, unknown>[]) : []
  const dataRaw = Array.isArray(json.dataModel) ? (json.dataModel as Record<string, unknown>[]) : []
  const intRaw = Array.isArray(json.integrations) ? (json.integrations as Record<string, unknown>[]) : []
  const adrsRaw = Array.isArray(json.adrs) ? (json.adrs as Record<string, unknown>[]) : []

  return {
    trd: {
      architecture: {
        pattern: str(arch.pattern),
        summary: str(arch.summary),
        folderStructure: str(arch.folderStructure),
        dataFlow: str(arch.dataFlow),
      },
      stack: {
        frontend: str(stk.frontend),
        backend: str(stk.backend),
        database: str(stk.database),
        auth: str(stk.auth),
        infrastructure: str(stk.infrastructure),
        testing: str(stk.testing),
        observability: str(stk.observability),
      },
      dependencies: depsRaw.map((d) => ({
        id: createId('dep'),
        name: str(d.name),
        category: (['Frontend', 'Backend', 'Banco/ORM', 'Infra/DevOps', 'Qualidade', 'Outro'].includes(str(d.category))
          ? str(d.category)
          : 'Outro') as DependencyCategory,
        version: str(d.version, 'latest'),
        purpose: str(d.purpose),
      })),
      avoidPackages: str(json.avoidPackages),
      dataModel: dataRaw.map((e) => ({
        id: createId('ent'),
        entity: str(e.entity),
        fields: str(e.fields),
        relations: str(e.relations),
      })),
      integrations: intRaw.map((i) => ({
        id: createId('int'),
        service: str(i.service),
        purpose: str(i.purpose),
        envVars: str(i.envVars),
      })),
      adrs: adrsRaw.map((a, i) => ({
        id: createId('adr'),
        code: str(a.code, `ADR-${String(i + 1).padStart(2, '0')}`),
        title: str(a.title),
        status: 'Aceita',
        context: str(a.context),
        decision: str(a.decision),
        alternatives: str(a.alternatives),
        consequences: str(a.consequences),
      })),
    },
  }
}

export async function runSuggestDesign(
  settings: AiSettings,
  project: SkaFoldProject,
  options?: LlmCallOptions
): Promise<Partial<SkaFoldProject>> {
  const system = `Você é Product Designer & Brand Designer Sênior. Retorne APENAS JSON válido em Português do Brasil no formato:
{
  "visualTone": "",
  "references": "",
  "themeSupport": "Automático (Claro/Escuro)",
  "brandVoice": "",
  "primaryColor": "#8b5cf6",
  "accentColor": "#f97316",
  "surfaceStyle": "",
  "headingFont": "Plus Jakarta Sans",
  "bodyFont": "Inter",
  "borderRadius": "14px",
  "navigationPattern": "",
  "keyScreens": ["..."],
  "responsiveness": "",
  "keyComponents": "",
  "microinteractions": "",
  "accessibilityNotes": "",
  "logo": {
    "brandName": "",
    "tagline": "",
    "concept": "",
    "style": "gradient_badge",
    "shape": "rounded_square",
    "symbol": "layers",
    "backgroundColor": "#8b5cf6",
    "accentColor": "#f97316",
    "usageNotes": ""
  }
}
Valores válidos para logo.style: gradient_badge, minimal_geo, monogram, tech_grid, organic_emblem.
Valores válidos para logo.shape: rounded_square, squircle, circle, hexagon, shield.
Valores válidos para logo.symbol: layers, spark, rocket, bolt, cube, hexagon, code, compass, shield, pulse, flame, monogram.`

  const user = `Crie a identidade visual completa e o conceito + especificações do logo SVG para o projeto "${project.name}":
Resumo: ${project.summary || project.prd.vision.oneLiner}
Problema: ${project.brd.problem.description}
Público-alvo: ${project.prd.vision.targetAudience}
Features: ${project.prd.features.map((f) => `${f.code} ${f.name}`).join('; ')}
Requisitos: ${project.prd.requirements.map((r) => `${r.code} ${r.title}`).join('; ')}

Escolha cores hexadecimais harmônicas com o domínio do produto, tipografia moderna, telas-chave coerentes e um logo memorável.`

  const raw = await callLlm(settings, system, user, { ...options, expectJson: true })
  const json = extractJsonObject(raw)

  return {
    design: parseDesignFromJson(json, json.visualTone, project, project.name),
  }
}

export async function runAuditPlan(
  settings: AiSettings,
  project: SkaFoldProject,
  options?: LlmCallOptions
): Promise<string> {
  const system =
    'Você é um Staff Engineer especialista em revisão de especificações para Vibe Coding. Seja direto, cirúrgico e objetivo em Português do Brasil (use tópicos curtos).'
  const user = `Faça uma auditoria anti-alucinação neste planejamento antes de gerar o Prompt Inicial Mestre. Aponte:
1. Lacunas críticas ou ambiguidades nos requisitos/escopo
2. Casos de borda não cobertos
3. Riscos na stack/dependências
4. 3 melhorias rápidas de maior impacto

Planejamento atual (resumo JSON):
${JSON.stringify({
  name: project.name,
  brd: project.brd,
  prd: project.prd,
  constituicao: project.constituicao,
  trd: project.trd,
  design: project.design,
})}`

  return callLlm(settings, system, user, { ...options, expectJson: false })
}
