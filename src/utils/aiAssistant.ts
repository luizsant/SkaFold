import { createId } from '../data/presets'
import { DependencyCategory, MoSCoW, Priority, SkaFoldProject } from '../types/project'

export type AiProvider = 'ollama' | 'openrouter' | 'gemini' | 'openai' | 'anthropic'
export type AiAction = 'full_plan' | 'suggest_prd' | 'suggest_trd' | 'audit_plan'

export interface AiSettings {
  provider: AiProvider
  apiKey: string
  baseUrl: string
  model: string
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
  }
}

export function saveAiSettings(settings: AiSettings): void {
  localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings))
}

async function callLlm(settings: AiSettings, systemPrompt: string, userPrompt: string): Promise<string> {
  if (settings.provider !== 'ollama' && !settings.apiKey.trim()) {
    throw new Error('Informe sua chave de API para o provedor selecionado (ou use Ollama local).')
  }

  if (settings.provider === 'ollama') {
    const base = (settings.baseUrl || 'http://localhost:11434').replace(/\/+$/, '')
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: settings.model || DEFAULT_MODELS.ollama,
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    })
    if (!res.ok) {
      const txt = await res.text()
      throw new Error(`Erro no Ollama (${res.status}): ${txt.slice(0, 220)}`)
    }
    const data = (await res.json()) as { message?: { content?: string } }
    return data.message?.content ?? ''
  }

  if (settings.provider === 'openrouter') {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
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
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1].trim() : raw.trim()
  const firstBrace = candidate.indexOf('{')
  const lastBrace = candidate.lastIndexOf('}')
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('O modelo não retornou um JSON válido. Tente novamente ou use um modelo mais capaz.')
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>
}

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0) : []
}

export async function runFullPlanFromIdea(
  settings: AiSettings,
  idea: string,
  base: SkaFoldProject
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
  "visualTone": ""
}`

  const user = `Gere um planejamento completo, pragmático e pronto para Vibe Coding em Docker para a seguinte ideia:\n\n${idea}`
  const raw = await callLlm(settings, system, user)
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
    design: {
      ...base.design,
      identity: {
        ...base.design.identity,
        visualTone: str(json.visualTone, base.design.identity.visualTone),
      },
    },
  }
}

export async function runSuggestPrd(
  settings: AiSettings,
  project: SkaFoldProject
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

  const raw = await callLlm(settings, system, user)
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
  project: SkaFoldProject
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

  const raw = await callLlm(settings, system, user)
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

export async function runAuditPlan(settings: AiSettings, project: SkaFoldProject): Promise<string> {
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

  return callLlm(settings, system, user)
}
