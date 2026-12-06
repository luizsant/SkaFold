import { getSafeSecurity } from '../data/securityControls'
import { DocKey, PhaseId, SkaFoldProject } from '../types/project'

export interface HealthIssue {
  id: string
  level: 'error' | 'warning'
  area: string
  message: string
  actionHint: string
  targetPhase?: PhaseId
  targetStep?: string
}

export interface PhaseProgress {
  completed: number
  total: number
  percent: number
  isDone: boolean
}

export interface ReadinessCheck {
  id: string
  pillar: 'Por quê' | 'Requisitos' | 'Guardrails' | 'Arquitetura' | 'Design & Skills'
  label: string
  passed: boolean
  weight: number
  advice: string
  targetPhase: PhaseId
  targetStep?: string
}

export interface PillarScore {
  pillar: ReadinessCheck['pillar']
  earned: number
  max: number
  percent: number
}

export interface ProjectHealthReport {
  approvedDocs: number
  totalDocs: number
  deliveredRequirements: number
  totalRequirements: number
  completedFeatures: number
  totalFeatures: number
  openCorrections: number
  chainStatus: 'OK' | 'Atenção' | 'Crítico'
  issues: HealthIssue[]
  currentPhaseSummary: string
  phaseProgress: Record<'porque' | 'oque' | 'regras' | 'como' | 'visual' | 'construcao', PhaseProgress>
  readinessScore: number
  readinessGrade: 'Excelente' | 'Pronto' | 'Atenção' | 'Inicial'
  readinessChecks: ReadinessCheck[]
  pillarScores: PillarScore[]
}

function hasText(val?: string | null): boolean {
  return Boolean(val && val.trim().length > 0)
}

export function evaluateProjectHealth(project: SkaFoldProject): ProjectHealthReport {
  const issues: HealthIssue[] = []

  // Phase 1: Por quê (7 steps)
  const p1Checks = [
    hasText(project.brd.problem.description),
    project.brd.objectives.some((o) => hasText(o.goal)),
    project.brd.stakeholders.length > 0,
    project.brd.scope.inScope.length > 0 || project.brd.scope.outOfScope.length > 0,
    hasText(project.brd.constraints.timeline) ||
      hasText(project.brd.constraints.budget) ||
      hasText(project.brd.constraints.hardLimits),
    project.brd.assumptions.length > 0,
    project.brd.risks.length > 0,
  ]
  const p1Done = p1Checks.filter(Boolean).length

  // Phase 2: O quê (6 steps)
  const p2Checks = [
    hasText(project.prd.vision.oneLiner),
    project.prd.journeys.length > 0,
    project.prd.requirements.length > 0,
    project.prd.features.length > 0,
    hasText(project.prd.nonFunctional.performance) || hasText(project.prd.nonFunctional.security),
    project.prd.metrics.length > 0,
  ]
  const p2Done = p2Checks.filter(Boolean).length

  // Phase 3: Regras (5 steps)
  const p3Checks = [
    project.constituicao.principles.length > 0,
    project.constituicao.businessRules.length > 0,
    hasText(project.constituicao.codingStandards.languageStyle) ||
      hasText(project.constituicao.codingStandards.folderConventions),
    project.constituicao.aiBoundaries.strictlyForbidden.length > 0,
    project.constituicao.definitionOfDone.length > 0,
  ]
  const p3Done = p3Checks.filter(Boolean).length

  // Phase 4: Arquitetura (7 steps including 4.7 Segurança)
  const security = getSafeSecurity(project.trd.security)
  const p4Checks = [
    hasText(project.trd.architecture.pattern) || hasText(project.trd.architecture.summary),
    hasText(project.trd.stack.frontend) || hasText(project.trd.stack.backend),
    project.trd.dependencies.length > 0,
    project.trd.dataModel.length > 0,
    project.trd.integrations.length > 0,
    project.trd.adrs.length > 0,
    security.selectedControlIds.length > 0 || security.accessRoles.length > 0 || hasText(security.lgpdNotes),
  ]
  const p4Done = p4Checks.filter(Boolean).length

  // Phase 5: Visual & Logo (5 steps — or 5/5 when letAgentDecide is true)
  const p5Checks = project.design.letAgentDecide
    ? [true, true, true, true, true]
    : [
        hasText(project.design.identity.visualTone),
        Boolean(project.design.logo && (hasText(project.design.logo.brandName) || hasText(project.design.logo.concept))),
        hasText(project.design.tokens.primaryColor) && hasText(project.design.tokens.headingFont),
        hasText(project.design.layout.navigationPattern) || project.design.layout.keyScreens.length > 0,
        hasText(project.design.componentsAndUx.keyComponents) ||
          hasText(project.design.componentsAndUx.accessibilityNotes),
      ]
  const p5Done = p5Checks.filter(Boolean).length

  // Phase 6: Construção
  const p6Done = project.construcao.selectedSkillIds.length > 0 ? 1 : 0

  // Traceability & chain health validations
  const docKeys: DocKey[] = ['brd', 'prd', 'constituicao', 'trd', 'design']
  const approvedDocs = docKeys.filter((k) => project.docsMeta[k].status === 'aprovado').length

  if (project.brd.objectives.some((o) => hasText(o.goal)) && project.prd.requirements.length === 0) {
    issues.push({
      id: 'brd-without-prd',
      level: 'warning',
      area: 'BRD → PRD',
      message: 'Você já definiu objetivos no BRD, mas ainda não criou Requisitos Funcionais (RF) no PRD.',
      actionHint: 'Preencha a etapa 2.3 (Requisitos Funcionais) na fase O quê.',
      targetPhase: 'oque',
      targetStep: '2.3',
    })
  }

  if (project.prd.requirements.length > 0 && project.prd.features.length === 0) {
    issues.push({
      id: 'rf-without-feature',
      level: 'warning',
      area: 'PRD',
      message: 'Existem Requisitos Funcionais sem nenhuma Feature vinculada para entrega.',
      actionHint: 'Agrupe os RFs em Features (MVP / v1.1) na etapa 2.4.',
      targetPhase: 'oque',
      targetStep: '2.4',
    })
  }

  const rfsWithoutCriteria = project.prd.requirements.filter((r) => !hasText(r.acceptanceCriteria))
  if (rfsWithoutCriteria.length > 0) {
    issues.push({
      id: 'rf-missing-criteria',
      level: 'warning',
      area: 'Qualidade PRD',
      message: `${rfsWithoutCriteria.length} requisito(s) funcional(is) está(ão) sem critério de aceite definido.`,
      actionHint: 'Critérios de aceite evitam que o agente de IA interprete requisitos errado.',
      targetPhase: 'oque',
      targetStep: '2.3',
    })
  }

  if (project.brd.scope.inScope.length > 0 && project.brd.scope.outOfScope.length === 0) {
    issues.push({
      id: 'missing-out-of-scope',
      level: 'warning',
      area: 'Escopo BRD',
      message: 'Nenhum item listado em "Fora de escopo".',
      actionHint: 'Definir o que NÃO entra protege seu Vibe Coding contra escopo inflado.',
      targetPhase: 'porque',
      targetStep: '1.4',
    })
  }

  if (
    (hasText(project.trd.stack.frontend) || hasText(project.trd.stack.backend)) &&
    project.trd.dependencies.length === 0
  ) {
    issues.push({
      id: 'stack-without-deps',
      level: 'warning',
      area: 'TRD',
      message: 'Stack tecnológica preenchida, mas a lista de dependências aprovadas está vazia.',
      actionHint: 'Liste os pacotes principais na etapa 4.3 para o agente não inventar libs.',
      targetPhase: 'como',
      targetStep: '4.3',
    })
  }

  // Intelligent Security & Privacy checks
  const hasRealBackendOrAuth =
    (hasText(project.trd.stack.backend) && !project.trd.stack.backend.toLowerCase().includes('não se aplica')) ||
    (hasText(project.trd.stack.auth) && !project.trd.stack.auth.toLowerCase().includes('não se aplica'))
  const handlesSensitiveData = security.dataSensitivity !== 'Públicos / Locais'

  if ((hasRealBackendOrAuth || handlesSensitiveData) && security.selectedControlIds.length < 3) {
    issues.push({
      id: 'security-controls-missing',
      level: 'warning',
      area: 'Segurança (OWASP)',
      message: 'Seu projeto usa backend/auth ou trata dados sensíveis, mas poucos controles de segurança foram ativados.',
      actionHint: 'Configure o checklist OWASP & RBAC no bloco 4.7 (Segurança).',
      targetPhase: 'como',
      targetStep: '4.7',
    })
  }

  if (
    (hasRealBackendOrAuth || handlesSensitiveData) &&
    !project.construcao.selectedSkillIds.includes('security-guardrails')
  ) {
    issues.push({
      id: 'security-skill-inactive',
      level: 'warning',
      area: 'Skills de Segurança',
      message: 'Projeto com backend/dados sensíveis sem a skill "Segurança by Design" ativada.',
      actionHint: 'Ative a skill security-guardrails na etapa 6 (Build & Prompt).',
      targetPhase: 'construcao',
    })
  }

  if (project.docsMeta.prd.status === 'aprovado' && project.docsMeta.brd.status !== 'aprovado') {
    issues.push({
      id: 'out-of-order-approval',
      level: 'error',
      area: 'Ordem das Specs',
      message: 'O PRD está marcado como aprovado, mas o BRD (origem) ainda não foi aprovado.',
      actionHint: 'Revise e aprove o BRD antes de congelar o PRD.',
      targetPhase: 'porque',
      targetStep: 'revisao',
    })
  }

  if (project.docsMeta.trd.status === 'aprovado' && project.docsMeta.prd.status !== 'aprovado') {
    issues.push({
      id: 'trd-before-prd',
      level: 'error',
      area: 'Ordem das Specs',
      message: 'O TRD está aprovado, mas o PRD ainda está em rascunho ou pendente.',
      actionHint: 'Aprove o PRD para garantir que a arquitetura atende aos requisitos finais.',
      targetPhase: 'oque',
      targetStep: 'revisao',
    })
  }

  const openCorrections = project.corrections.filter((c) => !c.resolved).length
  if (openCorrections > 0) {
    issues.push({
      id: 'open-corrections',
      level: openCorrections >= 3 ? 'error' : 'warning',
      area: 'Correções',
      message: `Existem ${openCorrections} correção(ões) aberta(s) pendente(s) de resolução.`,
      actionHint: 'Resolva os itens na seção Pendências do Painel.',
    })
  }

  const hasErrors = issues.some((i) => i.level === 'error')
  const hasWarnings = issues.some((i) => i.level === 'warning')
  const chainStatus: 'OK' | 'Atenção' | 'Crítico' = hasErrors
    ? 'Crítico'
    : hasWarnings
      ? 'Atenção'
      : 'OK'

  // Anti-Hallucination Prompt Readiness Score (Total = 100 pts)
  const objectivesWithMetrics = project.brd.objectives.filter(
    (o) => hasText(o.goal) && (hasText(o.metric) || hasText(o.target))
  )
  const allRfsHaveCriteria =
    project.prd.requirements.length > 0 &&
    project.prd.requirements.every((r) => hasText(r.title) && hasText(r.acceptanceCriteria))

  const readinessChecks: ReadinessCheck[] = [
    // Pillar 1: Por quê (20 pts)
    {
      id: 'chk-problem',
      pillar: 'Por quê',
      label: 'Problema central descrito com clareza',
      passed: project.brd.problem.description.trim().length >= 25,
      weight: 7,
      advice: 'Descreva o problema real hoje com contexto suficiente (>= 25 caracteres).',
      targetPhase: 'porque',
      targetStep: '1.1',
    },
    {
      id: 'chk-objectives',
      pillar: 'Por quê',
      label: 'Objetivos mensuráveis (com métrica ou meta)',
      passed: objectivesWithMetrics.length > 0,
      weight: 6,
      advice: 'Defina pelo menos 1 objetivo com forma de medir ou meta numérica.',
      targetPhase: 'porque',
      targetStep: '1.2',
    },
    {
      id: 'chk-out-of-scope',
      pillar: 'Por quê',
      label: 'Limites claros ("O que fica de fora" preenchido)',
      passed: project.brd.scope.outOfScope.length > 0,
      weight: 7,
      advice: 'Listar o que FICA DE FORA é a principal barreira contra escopo inventado pela IA.',
      targetPhase: 'porque',
      targetStep: '1.4',
    },

    // Pillar 2: Requisitos (25 pts)
    {
      id: 'chk-rfs',
      pillar: 'Requisitos',
      label: 'Requisitos Funcionais (RF-XX) definidos',
      passed: project.prd.requirements.length > 0,
      weight: 8,
      advice: 'Crie os requisitos funcionais numerados (RF-01, RF-02...) na Fase 2.',
      targetPhase: 'oque',
      targetStep: '2.3',
    },
    {
      id: 'chk-rf-criteria',
      pillar: 'Requisitos',
      label: '100% dos RFs com critério de aceite testável',
      passed: allRfsHaveCriteria,
      weight: 9,
      advice: 'Adicione um critério de aceite verificável em cada RF para evitar ambiguidade.',
      targetPhase: 'oque',
      targetStep: '2.3',
    },
    {
      id: 'chk-features',
      pillar: 'Requisitos',
      label: 'Features do MVP agrupadas e vinculadas',
      passed: project.prd.features.some((f) => f.release === 'MVP'),
      weight: 8,
      advice: 'Organize os RFs em pelo menos 1 Feature marcada como MVP.',
      targetPhase: 'oque',
      targetStep: '2.4',
    },

    // Pillar 3: Guardrails (20 pts)
    {
      id: 'chk-business-rules',
      pillar: 'Guardrails',
      label: 'Regras de negócio críticas ou princípios definidos',
      passed: project.constituicao.businessRules.length > 0 || project.constituicao.principles.length > 0,
      weight: 7,
      advice: 'Registre validações críticas (RN-01...) ou princípios inegociáveis na Fase 3.',
      targetPhase: 'regras',
      targetStep: '3.2',
    },
    {
      id: 'chk-ai-forbidden',
      pillar: 'Guardrails',
      label: 'Limites do agente de IA ("Proibido" e "Confirmar")',
      passed:
        project.constituicao.aiBoundaries.strictlyForbidden.length > 0 &&
        project.constituicao.aiBoundaries.requiresConfirmation.length > 0,
      weight: 7,
      advice: 'Deixe explícito o que o agente NÃO pode fazer sozinho na etapa 3.4.',
      targetPhase: 'regras',
      targetStep: '3.4',
    },
    {
      id: 'chk-dod',
      pillar: 'Guardrails',
      label: 'Definição de Pronto (DoD) verificável',
      passed: project.constituicao.definitionOfDone.length > 0,
      weight: 6,
      advice: 'Inclua critérios de pronto (build, testes, Docker) na etapa 3.5.',
      targetPhase: 'regras',
      targetStep: '3.5',
    },

    // Pillar 4: Arquitetura (25 pts)
    {
      id: 'chk-arch',
      pillar: 'Arquitetura',
      label: 'Padrão arquitetural e estrutura de pastas',
      passed: hasText(project.trd.architecture.pattern) && hasText(project.trd.architecture.folderStructure),
      weight: 5,
      advice: 'Defina arquitetura e árvore de pastas (ou aplique um Blueprint em 1 clique na Etapa 4).',
      targetPhase: 'como',
      targetStep: '4.1',
    },
    {
      id: 'chk-stack',
      pillar: 'Arquitetura',
      label: 'Stack tecnológica especificada',
      passed: hasText(project.trd.stack.frontend) || hasText(project.trd.stack.backend),
      weight: 5,
      advice: 'Preencha Frontend/Backend/Banco/Infra no bloco 4.2.',
      targetPhase: 'como',
      targetStep: '4.2',
    },
    {
      id: 'chk-deps',
      pillar: 'Arquitetura',
      label: 'Dependências aprovadas listadas',
      passed: project.trd.dependencies.length > 0,
      weight: 5,
      advice: 'Liste os pacotes aprovados no bloco 4.3 para o agente não inventar libs.',
      targetPhase: 'como',
      targetStep: '4.3',
    },
    {
      id: 'chk-data',
      pillar: 'Arquitetura',
      label: 'Modelo de dados ou ADRs documentados',
      passed: project.trd.dataModel.length > 0 || project.trd.adrs.length > 0,
      weight: 5,
      advice: 'Adicione entidades de dados (4.4) ou decisões técnicas/ADRs (4.6).',
      targetPhase: 'como',
      targetStep: '4.4',
    },
    {
      id: 'chk-security',
      pillar: 'Arquitetura',
      label: 'Controles de Segurança & Privacidade (OWASP / Docker)',
      passed: security.selectedControlIds.length >= 3,
      weight: 5,
      advice: 'Marque pelo menos 3 controles de segurança no bloco 4.7 (Segurança & Privacidade).',
      targetPhase: 'como',
      targetStep: '4.7',
    },

    // Pillar 5: Design & Skills (10 pts)
    {
      id: 'chk-design',
      pillar: 'Design & Skills',
      label: 'Direção visual definida (ou modo IA autônomo)',
      passed: project.design.letAgentDecide || hasText(project.design.identity.visualTone),
      weight: 5,
      advice: 'Defina o tom visual na Fase 5 ou ative "Deixar o agente decidir".',
      targetPhase: 'visual',
      targetStep: '5.1',
    },
    {
      id: 'chk-skills',
      pillar: 'Design & Skills',
      label: 'Skills do agente ativadas para construção',
      passed: project.construcao.selectedSkillIds.length + project.construcao.customSkills.length >= 2,
      weight: 5,
      advice: 'Selecione ao menos 2 Skills na Fase 6 (Construção).',
      targetPhase: 'construcao',
    },
  ]

  const readinessScore = readinessChecks.reduce((acc, c) => acc + (c.passed ? c.weight : 0), 0)
  const readinessGrade: ProjectHealthReport['readinessGrade'] =
    readinessScore >= 88
      ? 'Excelente'
      : readinessScore >= 70
        ? 'Pronto'
        : readinessScore >= 40
          ? 'Atenção'
          : 'Inicial'

  const pillarNames: ReadinessCheck['pillar'][] = [
    'Por quê',
    'Requisitos',
    'Guardrails',
    'Arquitetura',
    'Design & Skills',
  ]
  const pillarScores: PillarScore[] = pillarNames.map((pillar) => {
    const group = readinessChecks.filter((c) => c.pillar === pillar)
    const max = group.reduce((s, c) => s + c.weight, 0)
    const earned = group.reduce((s, c) => s + (c.passed ? c.weight : 0), 0)
    return {
      pillar,
      earned,
      max,
      percent: max > 0 ? Math.round((earned / max) * 100) : 0,
    }
  })

  const deliveredRequirements = project.prd.requirements.filter((r) => r.status === 'concluido').length
  const totalRequirements = project.prd.requirements.length
  const completedFeatures = project.prd.features.filter((f) => f.status === 'concluido').length
  const totalFeatures = project.prd.features.length

  let currentPhaseSummary = 'Workspace criado — comece preenchendo o Contexto (BRD) na trilha.'
  if (approvedDocs === 5) {
    currentPhaseSummary =
      'Todas as 5 especificações aprovadas — pronto para copiar o Prompt Inicial Mestre ou baixar o ZIP Agent-Ready!'
  } else if (approvedDocs >= 3) {
    currentPhaseSummary = `Especificação avançada (${approvedDocs} de 5 docs aprovados); finalize arquitetura/interface e gere o pacote.`
  } else if (approvedDocs >= 1 || p1Done > 0 || p2Done > 0) {
    currentPhaseSummary = `Especificação em progresso (${approvedDocs} de 5 docs aprovados); avance pelas camadas da trilha.`
  }

  return {
    approvedDocs,
    totalDocs: 5,
    deliveredRequirements,
    totalRequirements,
    completedFeatures,
    totalFeatures,
    openCorrections,
    chainStatus,
    issues,
    currentPhaseSummary,
    phaseProgress: {
      porque: {
        completed: p1Done,
        total: 7,
        percent: Math.round((p1Done / 7) * 100),
        isDone: project.docsMeta.brd.status === 'aprovado' || p1Done === 7,
      },
      oque: {
        completed: p2Done,
        total: 6,
        percent: Math.round((p2Done / 6) * 100),
        isDone: project.docsMeta.prd.status === 'aprovado' || p2Done === 6,
      },
      regras: {
        completed: p3Done,
        total: 5,
        percent: Math.round((p3Done / 5) * 100),
        isDone: project.docsMeta.constituicao.status === 'aprovado' || p3Done === 5,
      },
      como: {
        completed: p4Done,
        total: 7,
        percent: Math.round((p4Done / 7) * 100),
        isDone: project.docsMeta.trd.status === 'aprovado' || p4Done === 7,
      },
      visual: {
        completed: p5Done,
        total: 5,
        percent: Math.round((p5Done / 5) * 100),
        isDone: project.docsMeta.design.status === 'aprovado' || project.design.letAgentDecide || p5Done === 5,
      },
      construcao: {
        completed: p6Done,
        total: 1,
        percent: p6Done * 100,
        isDone: approvedDocs === 5 && p6Done === 1,
      },
    },
    readinessScore,
    readinessGrade,
    readinessChecks,
    pillarScores,
  }
}
