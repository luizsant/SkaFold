import { CheckpointSnapshot, DocKey, SkaFoldProject } from '../types/project'

export interface DiffEntry {
  area: string
  type: 'added' | 'removed' | 'changed'
  text: string
}

export function captureSnapshot(project: SkaFoldProject): CheckpointSnapshot {
  return JSON.parse(
    JSON.stringify({
      docsMeta: project.docsMeta,
      brd: project.brd,
      prd: project.prd,
      constituicao: project.constituicao,
      trd: project.trd,
      design: project.design,
      construcao: project.construcao,
    })
  ) as CheckpointSnapshot
}

function diffNamedList(
  area: string,
  oldList: string[],
  newList: string[]
): DiffEntry[] {
  const entries: DiffEntry[] = []
  const oldSet = new Set(oldList.filter(Boolean))
  const newSet = new Set(newList.filter(Boolean))

  newSet.forEach((item) => {
    if (!oldSet.has(item)) entries.push({ area, type: 'added', text: item })
  })
  oldSet.forEach((item) => {
    if (!newSet.has(item)) entries.push({ area, type: 'removed', text: item })
  })
  return entries
}

export function diffSnapshots(
  older: CheckpointSnapshot,
  newer: CheckpointSnapshot
): DiffEntry[] {
  const diffs: DiffEntry[] = []

  // Document approvals/versions
  const docLabels: Record<DocKey, string> = {
    brd: 'BRD',
    prd: 'PRD',
    constituicao: 'Constituição',
    trd: 'TRD',
    design: 'Design',
  }
  ;(Object.keys(docLabels) as DocKey[]).forEach((k) => {
    if (older.docsMeta[k].status !== newer.docsMeta[k].status) {
      diffs.push({
        area: 'Documentos',
        type: 'changed',
        text: `${docLabels[k]}: ${older.docsMeta[k].status} → ${newer.docsMeta[k].status}`,
      })
    }
  })

  // Problem & Architecture text changes
  if (older.brd.problem.description.trim() !== newer.brd.problem.description.trim()) {
    diffs.push({ area: 'BRD', type: 'changed', text: 'Descrição do problema foi alterada' })
  }
  if (older.trd.architecture.pattern.trim() !== newer.trd.architecture.pattern.trim()) {
    diffs.push({
      area: 'TRD',
      type: 'changed',
      text: `Arquitetura: "${older.trd.architecture.pattern || 'vazio'}" → "${newer.trd.architecture.pattern || 'vazio'}"`,
    })
  }
  if (older.design.letAgentDecide !== newer.design.letAgentDecide) {
    diffs.push({
      area: 'Design',
      type: 'changed',
      text: newer.design.letAgentDecide
        ? 'Ativou modo "Deixar o agente decidir o visual"'
        : 'Desativou modo visual automático do agente',
    })
  }

  // Scope
  diffs.push(
    ...diffNamedList('Escopo (Entra)', older.brd.scope.inScope, newer.brd.scope.inScope),
    ...diffNamedList('Escopo (Fora)', older.brd.scope.outOfScope, newer.brd.scope.outOfScope)
  )

  // Requirements
  diffs.push(
    ...diffNamedList(
      'Requisitos (RF)',
      older.prd.requirements.map((r) => `${r.code}: ${r.title}`),
      newer.prd.requirements.map((r) => `${r.code}: ${r.title}`)
    )
  )

  // Features
  diffs.push(
    ...diffNamedList(
      'Features',
      older.prd.features.map((f) => `${f.code} (${f.release}): ${f.name}`),
      newer.prd.features.map((f) => `${f.code} (${f.release}): ${f.name}`)
    )
  )

  // Business rules
  diffs.push(
    ...diffNamedList(
      'Regras (RN)',
      older.constituicao.businessRules.map((r) => `${r.code}: ${r.rule}`),
      newer.constituicao.businessRules.map((r) => `${r.code}: ${r.rule}`)
    )
  )

  // Dependencies
  diffs.push(
    ...diffNamedList(
      'Dependências',
      older.trd.dependencies.map((d) => `${d.name} (${d.version})`),
      newer.trd.dependencies.map((d) => `${d.name} (${d.version})`)
    )
  )

  // ADRs
  diffs.push(
    ...diffNamedList(
      'ADRs',
      older.trd.adrs.map((a) => `${a.code}: ${a.title}`),
      newer.trd.adrs.map((a) => `${a.code}: ${a.title}`)
    )
  )

  // Skills
  diffs.push(
    ...diffNamedList('Skills', older.construcao.selectedSkillIds, newer.construcao.selectedSkillIds)
  )

  return diffs
}
