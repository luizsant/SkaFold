export type ThemeMode = 'auto' | 'dark' | 'light'
export type AppView = 'planejamento' | 'painel'
export type PhaseId =
  | 'inicio'
  | 'porque'
  | 'oque'
  | 'regras'
  | 'como'
  | 'visual'
  | 'construcao'

export type DocKey = 'brd' | 'prd' | 'constituicao' | 'trd' | 'design'
export type DocStatus = 'pendente' | 'rascunho' | 'aprovado'
export type Priority = 'Alta' | 'Média' | 'Baixa'
export type MoSCoW = 'Must' | 'Should' | 'Could' | 'Wont'
export type WorkStatus = 'pendente' | 'em_andamento' | 'concluido'

export interface DocMeta {
  status: DocStatus
  version: string
  updatedAt: string
}

export interface BusinessObjective {
  id: string
  goal: string
  metric: string
  target: string
  priority: Priority
}

export interface Stakeholder {
  id: string
  name: string
  role: string
  need: string
  influence: Priority
}

export interface Assumption {
  id: string
  statement: string
  validationPlan: string
}

export interface ProjectRisk {
  id: string
  risk: string
  impact: Priority
  mitigation: string
}

export interface BrdData {
  problem: {
    description: string
    affectedPeople: string
    currentWorkaround: string
  }
  objectives: BusinessObjective[]
  stakeholders: Stakeholder[]
  scope: {
    inScope: string[]
    outOfScope: string[]
  }
  constraints: {
    timeline: string
    budget: string
    team: string
    mandatoryRules: string
    hardLimits: string
  }
  assumptions: Assumption[]
  risks: ProjectRisk[]
}

export interface UserJourney {
  id: string
  actor: string
  title: string
  steps: string
  expectedOutcome: string
}

export interface FunctionalRequirement {
  id: string
  code: string
  title: string
  description: string
  priority: MoSCoW
  acceptanceCriteria: string
  status: WorkStatus
}

export interface ProjectFeature {
  id: string
  code: string
  name: string
  release: 'MVP' | 'v1.1' | 'Futuro'
  linkedRfCodes: string
  description: string
  status: WorkStatus
}

export interface SuccessMetric {
  id: string
  name: string
  formula: string
  target: string
}

export interface PrdData {
  vision: {
    oneLiner: string
    valueProposition: string
    targetAudience: string
  }
  journeys: UserJourney[]
  requirements: FunctionalRequirement[]
  features: ProjectFeature[]
  nonFunctional: {
    performance: string
    security: string
    accessibility: string
    availability: string
    compatibility: string
  }
  metrics: SuccessMetric[]
}

export interface Principle {
  id: string
  title: string
  description: string
}

export interface BusinessRule {
  id: string
  code: string
  rule: string
  edgeCase: string
}

export interface ConstitutionData {
  principles: Principle[]
  businessRules: BusinessRule[]
  codingStandards: {
    languageStyle: string
    folderConventions: string
    namingRules: string
    testingPolicy: string
    gitWorkflow: string
  }
  aiBoundaries: {
    allowedAutonomously: string[]
    requiresConfirmation: string[]
    strictlyForbidden: string[]
  }
  definitionOfDone: string[]
}

export type DependencyCategory =
  | 'Frontend'
  | 'Backend'
  | 'Banco/ORM'
  | 'Infra/DevOps'
  | 'Qualidade'
  | 'Outro'

export interface ProjectDependency {
  id: string
  name: string
  category: DependencyCategory
  version: string
  purpose: string
}

export interface DataEntity {
  id: string
  entity: string
  fields: string
  relations: string
}

export interface IntegrationItem {
  id: string
  service: string
  purpose: string
  envVars: string
}

export interface AdrItem {
  id: string
  code: string
  title: string
  status: 'Aceita' | 'Proposta' | 'Substituída'
  context: string
  decision: string
  alternatives: string
  consequences: string
}

export type DataSensitivity =
  | 'Públicos / Locais'
  | 'Dados Pessoais (LGPD / PII)'
  | 'Financeiros / Pagamentos'
  | 'Sensíveis (Saúde / Documentos / Credenciais)'

export interface AccessRole {
  id: string
  role: string
  permissions: string
  isolationRule: string
}

export interface SecurityData {
  dataSensitivity: DataSensitivity
  lgpdNotes: string
  accessRoles: AccessRole[]
  selectedControlIds: string[]
  threatNotes: string
  secretsAndDockerPolicy: string
}

export interface TrdData {
  architecture: {
    pattern: string
    summary: string
    folderStructure: string
    dataFlow: string
  }
  stack: {
    frontend: string
    backend: string
    database: string
    auth: string
    infrastructure: string
    testing: string
    observability: string
  }
  dependencies: ProjectDependency[]
  avoidPackages: string
  dataModel: DataEntity[]
  integrations: IntegrationItem[]
  adrs: AdrItem[]
  security?: SecurityData
}

export type LogoStyle = 'minimal_geo' | 'monogram' | 'gradient_badge' | 'tech_grid' | 'organic_emblem'
export type LogoShape = 'rounded_square' | 'circle' | 'squircle' | 'hexagon' | 'shield'
export type LogoSymbol =
  | 'layers'
  | 'spark'
  | 'rocket'
  | 'hexagon'
  | 'bolt'
  | 'shield'
  | 'code'
  | 'compass'
  | 'flame'
  | 'cube'
  | 'pulse'
  | 'monogram'

export interface LogoSpec {
  brandName: string
  tagline: string
  concept: string
  style: LogoStyle
  shape: LogoShape
  symbol: LogoSymbol
  backgroundColor: string
  accentColor: string
  includeWordmark: boolean
  usageNotes: string
}

export interface DesignData {
  letAgentDecide: boolean
  identity: {
    visualTone: string
    references: string
    themeSupport: 'Automático (Claro/Escuro)' | 'Dark-first' | 'Light-first'
    brandVoice: string
  }
  logo?: LogoSpec
  tokens: {
    primaryColor: string
    accentColor: string
    surfaceStyle: string
    headingFont: string
    bodyFont: string
    borderRadius: string
  }
  layout: {
    navigationPattern: string
    keyScreens: string[]
    responsiveness: string
  }
  componentsAndUx: {
    keyComponents: string
    microinteractions: string
    accessibilityNotes: string
  }
}

export type TargetAgent =
  | 'Antigravity'
  | 'Claude Code'
  | 'Cursor'
  | 'Windsurf'
  | 'GitHub Copilot'
  | 'Outro / Genérico'

export type ExecutionMode = 'master_prompt' | 'phased_prompts' | 'spec_first_files'

export interface CustomSkill {
  id: string
  slug: string
  name: string
  trigger: string
  instructions: string
}

export interface BuildConfigData {
  targetAgent: TargetAgent
  executionMode: ExecutionMode
  selectedSkillIds: string[]
  customSkills: CustomSkill[]
  extraInstructions: string
}

export interface CorrectionItem {
  id: string
  title: string
  severity: Priority
  area: string
  resolved: boolean
  createdAt: string
}

export interface CheckpointSnapshot {
  docsMeta: Record<DocKey, DocMeta>
  brd: BrdData
  prd: PrdData
  constituicao: ConstitutionData
  trd: TrdData
  design: DesignData
  construcao: BuildConfigData
}

export interface CheckpointItem {
  id: string
  label: string
  notes: string
  createdAt: string
  snapshotSummary: string
  snapshot?: CheckpointSnapshot
}

export interface SkaFoldProject {
  id: string
  name: string
  slug: string
  summary: string
  createdAt: string
  updatedAt: string
  skafoldVersion: string
  docsMeta: Record<DocKey, DocMeta>
  brd: BrdData
  prd: PrdData
  constituicao: ConstitutionData
  trd: TrdData
  design: DesignData
  construcao: BuildConfigData
  corrections: CorrectionItem[]
  checkpoints: CheckpointItem[]
  lastMaintenanceAt: string | null
  lastBackupAt: string | null
}
