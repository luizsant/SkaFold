import { SkaFoldProject } from '../types/project'

function safeLabel(text: string, max = 42): string {
  const cleaned = text
    .replace(/["`<>[\]{}()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return 'Item'
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned
}

function safeId(prefix: string, raw: string, idx: number): string {
  const norm = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
  return `${prefix}${idx}_${norm.slice(0, 12) || 'x'}`
}

export function generateArchitectureMermaid(project: SkaFoldProject): string {
  const { stack, integrations } = project.trd
  const lines: string[] = ['flowchart LR']

  lines.push('  USER["Usuário / Cliente"]')

  const hasFront = Boolean(stack.frontend.trim())
  const hasBack =
    Boolean(stack.backend.trim()) && !stack.backend.toLowerCase().includes('não se aplica')
  const hasDb = Boolean(stack.database.trim())
  const hasInfra = Boolean(stack.infrastructure.trim())

  if (hasFront) {
    lines.push(`  FE["Frontend: ${safeLabel(stack.frontend, 38)}"]`)
    lines.push('  USER --> FE')
  }

  if (hasBack) {
    lines.push(`  BE["Backend / API: ${safeLabel(stack.backend, 38)}"]`)
    lines.push(hasFront ? '  FE --> BE' : '  USER --> BE')
  }

  if (hasDb) {
    lines.push(`  DB[("Persistência: ${safeLabel(stack.database, 36)}")]`)
    if (hasBack) lines.push('  BE --> DB')
    else if (hasFront) lines.push('  FE --> DB')
    else lines.push('  USER --> DB')
  }

  if (hasInfra) {
    lines.push(`  INFRA["Infra / Runtime: ${safeLabel(stack.infrastructure, 36)}"]`)
    if (hasBack) lines.push('  BE -.-> INFRA')
    else if (hasFront) lines.push('  FE -.-> INFRA')
  }

  const validIntegrations = integrations.filter((i) => i.service.trim())
  validIntegrations.slice(0, 5).forEach((intg, idx) => {
    const id = safeId('INT', intg.service, idx)
    lines.push(`  ${id}["Integração: ${safeLabel(intg.service, 34)}"]`)
    if (hasBack) lines.push(`  BE --> ${id}`)
    else if (hasFront) lines.push(`  FE --> ${id}`)
    else lines.push(`  USER --> ${id}`)
  })

  if (!hasFront && !hasBack && !hasDb) {
    lines.push('  APP["Aplicação (Defina a Stack na Fase 4)"]')
    lines.push('  USER --> APP')
  }

  return lines.join('\n')
}

export function generateErMermaid(project: SkaFoldProject): string {
  const entities = project.trd.dataModel.filter((e) => e.entity.trim())
  if (entities.length === 0) {
    return `erDiagram
  PROJETO {
    string id PK
    string nome
    string status
  }
  REQUISITO {
    string id PK
    string codigo
    string titulo
  }
  PROJETO ||--o{ REQUISITO : "possui"`
  }

  const lines: string[] = ['erDiagram']
  const entityNameMap = new Map<string, string>()

  entities.forEach((ent, idx) => {
    const cleanName =
      ent.entity
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/^_+|_+$/g, '')
        .toUpperCase() || `ENTITY_${idx + 1}`

    entityNameMap.set(ent.entity.trim().toLowerCase(), cleanName)
    lines.push(`  ${cleanName} {`)

    const fields = ent.fields
      .split(/[,;\n]/)
      .map((f) => f.trim())
      .filter(Boolean)
      .slice(0, 10)

    if (fields.length === 0) {
      lines.push('    string id PK')
    } else {
      fields.forEach((rawField) => {
        const cleanField = rawField
          .replace(/\(.*?\)/g, '')
          .trim()
          .split(/\s+/)[0]
          ?.replace(/[^a-zA-Z0-9_]/g, '')
        if (!cleanField) return
        const isPk = cleanField.toLowerCase() === 'id'
        const isFk = cleanField.toLowerCase().endsWith('id') && !isPk
        const type = cleanField.toLowerCase().includes('at') || cleanField.toLowerCase().includes('date')
          ? 'datetime'
          : cleanField.toLowerCase().startsWith('is') || cleanField.toLowerCase().includes('active')
            ? 'boolean'
            : cleanField.toLowerCase().includes('limit') || cleanField.toLowerCase().includes('order')
              ? 'int'
              : 'string'
        const keyFlag = isPk ? ' PK' : isFk ? ' FK' : ''
        lines.push(`    ${type} ${cleanField}${keyFlag}`)
      })
    }
    lines.push('  }')
  })

  // Infer relations between declared entities
  const addedEdges = new Set<string>()
  entities.forEach((ent) => {
    const src = entityNameMap.get(ent.entity.trim().toLowerCase())
    if (!src || !ent.relations.trim()) return
    const relLower = ent.relations.toLowerCase()
    entities.forEach((other) => {
      if (other.id === ent.id) return
      const targetKey = other.entity.trim().toLowerCase()
      const dst = entityNameMap.get(targetKey)
      if (!dst || !relLower.includes(targetKey)) return
      const pairKey = [src, dst].sort().join('--')
      if (addedEdges.has(pairKey)) return
      addedEdges.add(pairKey)
      if (relLower.includes('1:n') || relLower.includes('1:m')) {
        lines.push(`  ${src} ||--o{ ${dst} : "relaciona"`)
      } else if (relLower.includes('n:1')) {
        lines.push(`  ${dst} ||--o{ ${src} : "possui"`)
      } else {
        lines.push(`  ${src} }o--o{ ${dst} : "vincula"`)
      }
    })
  })

  return lines.join('\n')
}

export function generateTraceabilityMermaid(project: SkaFoldProject): string {
  const lines: string[] = ['flowchart LR']
  const objs = project.brd.objectives.filter((o) => o.goal.trim()).slice(0, 5)
  const rfs = project.prd.requirements.filter((r) => r.title.trim() || r.code.trim()).slice(0, 8)
  const feats = project.prd.features.filter((f) => f.name.trim()).slice(0, 6)

  if (objs.length === 0 && rfs.length === 0 && feats.length === 0) {
    return `flowchart LR
  OBJ["1. Objetivos (BRD)"] --> RF["2. Requisitos RF (PRD)"] --> FEAT["3. Features MVP"]`
  }

  if (objs.length > 0) {
    lines.push('  subgraph BRD["1 · Objetivos (BRD)"]')
    objs.forEach((o, i) => {
      lines.push(`    OBJ${i}["OBJ-${i + 1}: ${safeLabel(o.goal, 34)}"]`)
    })
    lines.push('  end')
  }

  if (rfs.length > 0) {
    lines.push('  subgraph PRD["2 · Requisitos (PRD)"]')
    rfs.forEach((r, i) => {
      lines.push(`    RF${i}["${safeLabel(r.code || `RF-${i + 1}`, 10)}: ${safeLabel(r.title || 'Requisito', 28)}"]`)
    })
    lines.push('  end')
  }

  if (feats.length > 0) {
    lines.push('  subgraph MVP["3 · Features & Entregas"]')
    feats.forEach((f, i) => {
      lines.push(`    FT${i}["${safeLabel(f.code || `F-${i + 1}`, 8)} (${f.release}): ${safeLabel(f.name, 26)}"]`)
    })
    lines.push('  end')
  }

  // Link objectives to RFs (overview flow)
  if (objs.length > 0 && rfs.length > 0) {
    objs.forEach((_, oi) => {
      const targetRf = Math.min(oi, rfs.length - 1)
      lines.push(`  OBJ${oi} --> RF${targetRf}`)
    })
  }

  // Link RFs to Features using linkedRfCodes
  if (rfs.length > 0 && feats.length > 0) {
    feats.forEach((f, fi) => {
      const codes = f.linkedRfCodes
        .toUpperCase()
        .split(/[,;\s]+/)
        .map((c) => c.trim())
        .filter(Boolean)
      let matched = false
      rfs.forEach((r, ri) => {
        if (codes.includes(r.code.trim().toUpperCase())) {
          lines.push(`  RF${ri} --> FT${fi}`)
          matched = true
        }
      })
      if (!matched) {
        lines.push(`  RF${Math.min(fi, rfs.length - 1)} -.-> FT${fi}`)
      }
    })
  }

  return lines.join('\n')
}
