import JSZip from 'jszip'
import { getSafeSecurity, SECURITY_CONTROLS } from '../data/securityControls'
import { BUILTIN_SKILLS } from '../data/skillsCatalog'
import { DocKey, SkaFoldProject } from '../types/project'
import { generateAllAgentReadyFiles } from './agentFilesGenerator'
import {
  generateArchitectureMermaid,
  generateErMermaid,
  generateTraceabilityMermaid,
} from './diagramGenerator'
import {
  generateLogoIconSvg,
  generateLogoLockupSvg,
  getSafeLogo,
  LOGO_SHAPES,
  LOGO_STYLES,
  LOGO_SYMBOLS,
} from './logoGenerator'

function clean(val?: string | null, fallback = '_Não informado_'): string {
  return val && val.trim().length > 0 ? val.trim() : fallback
}

function bulletList(items: string[], fallback = '- _Nenhum item definido_'): string {
  const valid = items.map((i) => i.trim()).filter(Boolean)
  return valid.length > 0 ? valid.map((i) => `- ${i}`).join('\n') : fallback
}

export function generateBrdMarkdown(project: SkaFoldProject): string {
  const { brd } = project
  const objectivesMd =
    brd.objectives.filter((o) => o.goal.trim()).length > 0
      ? brd.objectives
          .filter((o) => o.goal.trim())
          .map(
            (o, i) =>
              `${i + 1}. **${o.goal.trim()}** *(Prioridade: ${o.priority})*\n   - Como medir: ${clean(o.metric)}\n   - Meta: ${clean(o.target)}`
          )
          .join('\n')
      : '_Nenhum objetivo definido._'

  const stakeholdersMd =
    brd.stakeholders.length > 0
      ? brd.stakeholders
          .map(
            (s) =>
              `- **${clean(s.name)}** (${clean(s.role)} · Influência: ${s.influence}): ${clean(s.need)}`
          )
          .join('\n')
      : '- _Nenhuma pessoa/stakeholder mapeado._'

  const assumptionsMd =
    brd.assumptions.length > 0
      ? brd.assumptions
          .map((a) => `- **Suposição:** ${clean(a.statement)} · *Validação:* ${clean(a.validationPlan)}`)
          .join('\n')
      : '- _Nenhuma suposição registrada._'

  const risksMd =
    brd.risks.length > 0
      ? brd.risks
          .map(
            (r) =>
              `- **[${r.impact}] ${clean(r.risk)}**\n  - Mitigação: ${clean(r.mitigation)}`
          )
          .join('\n')
      : '- _Nenhum risco registrado._'

  return `# 01 · BRD — Contexto & Propósito (${project.name})

> Status: **${project.docsMeta.brd.status}** · Versão: **${project.docsMeta.brd.version}**

## 1.1 Cenário & Dor Atual
- **Gargalo principal:** ${clean(brd.problem.description)}
- **Quem é afetado:** ${clean(brd.problem.affectedPeople)}
- **Processo improvisado atual:** ${clean(brd.problem.currentWorkaround)}

## 1.2 Metas & Resultados Esperados
${objectivesMd}

## 1.3 Pessoas Envolvidas (Stakeholders)
${stakeholdersMd}

## 1.4 Limites do Projeto (Escopo)
### O que ENTRA no projeto
${bulletList(brd.scope.inScope)}

### O que FICA DE FORA explicitamente
${bulletList(brd.scope.outOfScope)}

## 1.5 Restrições
- **Prazo:** ${clean(brd.constraints.timeline)}
- **Orçamento:** ${clean(brd.constraints.budget)}
- **Equipe:** ${clean(brd.constraints.team)}
- **Regras obrigatórias:** ${clean(brd.constraints.mandatoryRules)}
- **Limites inegociáveis:** ${clean(brd.constraints.hardLimits)}

## 1.6 Suposições
${assumptionsMd}

## 1.7 Riscos e Mitigações
${risksMd}
`
}

export function generatePrdMarkdown(project: SkaFoldProject): string {
  const { prd } = project
  const journeysMd =
    prd.journeys.length > 0
      ? prd.journeys
          .map(
            (j, i) =>
              `### Jornada ${i + 1}: ${clean(j.title)} (${clean(j.actor)})\n- **Passos:** ${clean(j.steps)}\n- **Resultado esperado:** ${clean(j.expectedOutcome)}`
          )
          .join('\n\n')
      : '_Nenhuma jornada cadastrada._'

  const reqsMd =
    prd.requirements.length > 0
      ? prd.requirements
          .map(
            (r) =>
              `- **${r.code} — ${clean(r.title)}** \`[${r.priority}]\` *(status: ${r.status})*\n  - Descrição: ${clean(r.description)}\n  - Critério de aceite: ${clean(r.acceptanceCriteria)}`
          )
          .join('\n')
      : '- _Nenhum requisito funcional definido._'

  const featuresMd =
    prd.features.length > 0
      ? prd.features
          .map(
            (f) =>
              `- **${f.code} — ${clean(f.name)}** \`[${f.release}]\` (RFs: ${clean(f.linkedRfCodes, 'N/A')} · status: ${f.status})\n  - ${clean(f.description)}`
          )
          .join('\n')
      : '- _Nenhuma feature definida._'

  const metricsMd =
    prd.metrics.length > 0
      ? prd.metrics
          .map((m) => `- **${clean(m.name)}:** ${clean(m.formula)} → Meta: **${clean(m.target)}**`)
          .join('\n')
      : '- _Nenhuma métrica definida._'

  return `# 02 · PRD — O que será construído (${project.name})

> Status: **${project.docsMeta.prd.status}** · Versão: **${project.docsMeta.prd.version}**

## 2.1 Visão do Produto
- **Resumo em uma frase:** ${clean(prd.vision.oneLiner)}
- **Proposta de valor:** ${clean(prd.vision.valueProposition)}
- **Público-alvo:** ${clean(prd.vision.targetAudience)}

## 2.2 Jornadas Principais
${journeysMd}

## 2.3 Requisitos Funcionais
${reqsMd}

## 2.4 Features & Releases
${featuresMd}

## 2.5 Requisitos Não-Funcionais
- **Performance:** ${clean(prd.nonFunctional.performance)}
- **Segurança:** ${clean(prd.nonFunctional.security)}
- **Acessibilidade:** ${clean(prd.nonFunctional.accessibility)}
- **Disponibilidade / Offline:** ${clean(prd.nonFunctional.availability)}
- **Compatibilidade:** ${clean(prd.nonFunctional.compatibility)}

## 2.6 Métricas de Sucesso
${metricsMd}
`
}

export function generateConstitutionMarkdown(project: SkaFoldProject): string {
  const { constituicao: c } = project

  const principlesMd =
    c.principles.length > 0
      ? c.principles.map((p, i) => `${i + 1}. **${clean(p.title)}:** ${clean(p.description)}`).join('\n')
      : '_Nenhum princípio cadastrado._'

  const rulesMd =
    c.businessRules.length > 0
      ? c.businessRules
          .map(
            (r) =>
              `- **${r.code}:** ${clean(r.rule)}\n  - Caso de borda / exceção: ${clean(r.edgeCase)}`
          )
          .join('\n')
      : '- _Nenhuma regra de negócio cadastrada._'

  return `# 03 · Diretrizes & Guardrails (${project.name})

> Status: **${project.docsMeta.constituicao.status}** · Versão: **${project.docsMeta.constituicao.version}**

## 3.1 Princípios Inegociáveis
${principlesMd}

## 3.2 Regras de Negócio Críticas
${rulesMd}

## 3.3 Padrões de Código & Convenções
- **Linguagem e estilo:** ${clean(c.codingStandards.languageStyle)}
- **Organização de pastas:** ${clean(c.codingStandards.folderConventions)}
- **Nomenclatura:** ${clean(c.codingStandards.namingRules)}
- **Política de testes:** ${clean(c.codingStandards.testingPolicy)}
- **Fluxo Git:** ${clean(c.codingStandards.gitWorkflow)}

## 3.4 Limites do Agente de IA (Guardrails)
### Pode executar com autonomia
${bulletList(c.aiBoundaries.allowedAutonomously)}

### Exige confirmação explícita do usuário
${bulletList(c.aiBoundaries.requiresConfirmation)}

### Estritamente PROIBIDO
${bulletList(c.aiBoundaries.strictlyForbidden)}

## 3.5 Definição de Pronto (DoD)
${bulletList(c.definitionOfDone)}
`
}

export function generateTrdMarkdown(project: SkaFoldProject): string {
  const { trd } = project

  const depsMd =
    trd.dependencies.length > 0
      ? trd.dependencies
          .map(
            (d) =>
              `| \`${clean(d.name)}\` | ${d.category} | \`${clean(d.version, 'latest')}\` | ${clean(d.purpose)} |`
          )
          .join('\n')
      : '| _Nenhuma dependência listada_ | - | - | - |'

  const entitiesMd =
    trd.dataModel.length > 0
      ? trd.dataModel
          .map(
            (e) =>
              `- **${clean(e.entity)}**\n  - Campos: \`${clean(e.fields)}\`\n  - Relacionamentos: ${clean(e.relations)}`
          )
          .join('\n')
      : '- _Nenhuma entidade modelada._'

  const integrationsMd =
    trd.integrations.length > 0
      ? trd.integrations
          .map(
            (i) =>
              `- **${clean(i.service)}:** ${clean(i.purpose)} · Env vars: \`${clean(i.envVars, 'Nenhuma')}\``
          )
          .join('\n')
      : '- _Nenhuma integração externa._'

  const adrsMd =
    trd.adrs.length > 0
      ? trd.adrs
          .map(
            (a) =>
              `### ${a.code} — ${clean(a.title)} \`[${a.status}]\`\n- **Contexto:** ${clean(a.context)}\n- **Decisão:** ${clean(a.decision)}\n- **Alternativas descartadas:** ${clean(a.alternatives)}\n- **Consequências:** ${clean(a.consequences)}`
          )
          .join('\n\n')
      : '_Nenhuma ADR registrada._'

  return `# 04 · TRD — Como será construído: Arquitetura, Stack & Dependências (${project.name})

> Status: **${project.docsMeta.trd.status}** · Versão: **${project.docsMeta.trd.version}**

## 4.1 Arquitetura Geral
- **Padrão arquitetural:** ${clean(trd.architecture.pattern)}
- **Resumo técnico:** ${clean(trd.architecture.summary)}
- **Fluxo de dados:** ${clean(trd.architecture.dataFlow)}

### Estrutura de Pastas Prevista
\`\`\`text
${clean(trd.architecture.folderStructure, 'src/\n  ...')}
\`\`\`

## 4.2 Stack Tecnológica
- **Frontend:** ${clean(trd.stack.frontend)}
- **Backend:** ${clean(trd.stack.backend)}
- **Banco de Dados / Persistência:** ${clean(trd.stack.database)}
- **Autenticação:** ${clean(trd.stack.auth)}
- **Infraestrutura / Docker / Deploy:** ${clean(trd.stack.infrastructure)}
- **Testes:** ${clean(trd.stack.testing)}
- **Observabilidade / Logs:** ${clean(trd.stack.observability)}

## 4.3 Dependências Aprovadas
| Pacote | Categoria | Versão | Finalidade |
| --- | --- | --- | --- |
${depsMd}

- **Pacotes / abordagens a EVITAR:** ${clean(trd.avoidPackages)}

## 4.4 Modelo de Dados
${entitiesMd}

### Diagrama de Arquitetura (Mermaid)
\`\`\`mermaid
${generateArchitectureMermaid(project)}
\`\`\`

### Diagrama ER (Mermaid)
\`\`\`mermaid
${generateErMermaid(project)}
\`\`\`

## 4.5 Integrações & Variáveis de Ambiente
${integrationsMd}

## 4.6 Decisões Técnicas (ADRs)
${adrsMd}
`
}

export function generateDesignMarkdown(project: SkaFoldProject): string {
  const { design } = project
  const logo = getSafeLogo(design, project.name)
  const styleLabel = LOGO_STYLES.find((s) => s.id === logo.style)?.label ?? logo.style
  const shapeLabel = LOGO_SHAPES.find((s) => s.id === logo.shape)?.label ?? logo.shape
  const symbolLabel = LOGO_SYMBOLS.find((s) => s.id === logo.symbol)?.label ?? logo.symbol
  const iconSvg = generateLogoIconSvg(logo, project.name, 'brand-icon')

  if (design.letAgentDecide) {
    return `# 05 · Design Spec — Visual, Logo & Experiência (${project.name})

> Modo selecionado: **Autonomia total do agente de IA** (o usuário optou por deixar o agente definir a direção visual e a marca).

## Diretrizes mínimas obrigatórias
- Crie uma interface moderna, limpa, coerente e de alta legibilidade, alinhada ao domínio do projeto.
- Crie um logo vetorial limpo em \`public/logo.svg\` e \`public/favicon.svg\` coerente com o nome **${logo.brandName || project.name}**.
- Suporte tema claro/escuro (ou dark-first elegante) com contraste mínimo WCAG AA.
- Garanta layout responsivo (desktop e mobile >= 360px), estados de loading/empty/erro bem tratados e hierarquia tipográfica clara.
- Documente brevemente os tokens escolhidos no CSS (cores, tipografia, bordas e espaçamentos).
`
  }

  return `# 05 · Design Spec — Visual, Logo & Experiência (${project.name})

> Status: **${project.docsMeta.design.status}** · Versão: **${project.docsMeta.design.version}**

## 5.1 Identidade & Tom Visual
- **Tom visual:** ${clean(design.identity.visualTone)}
- **Referências:** ${clean(design.identity.references)}
- **Suporte a tema:** ${design.identity.themeSupport}
- **Voz e microcopy:** ${clean(design.identity.brandVoice)}

## 5.2 Logo & Identidade de Marca
- **Nome da marca:** ${clean(logo.brandName)}
- **Tagline / Slogan:** ${clean(logo.tagline, '_Sem slogan definido_')}
- **Conceito do logo:** ${clean(logo.concept, 'Símbolo vetorial limpo e moderno alinhado à paleta do produto')}
- **Estilo / Moldura / Símbolo:** ${styleLabel} · ${shapeLabel} · ${symbolLabel}
- **Cores do logo:** Principal \`${clean(logo.backgroundColor)}\` · Destaque \`${clean(logo.accentColor)}\`
- **Wordmark horizontal:** ${logo.includeWordmark ? 'Sim (ícone + nome da marca)' : 'Não (apenas ícone/símbolo)'}
- **Regras de aplicação:** ${clean(logo.usageNotes)}

### Logo Base Vetorial (\`public/favicon.svg\` / \`public/logo.svg\`)
\`\`\`svg
${iconSvg}
\`\`\`

## 5.3 Design Tokens
- **Cor primária:** \`${clean(design.tokens.primaryColor)}\`
- **Cor de destaque:** \`${clean(design.tokens.accentColor)}\`
- **Estilo de superfícies:** ${clean(design.tokens.surfaceStyle)}
- **Fonte de títulos:** ${clean(design.tokens.headingFont)}
- **Fonte de corpo:** ${clean(design.tokens.bodyFont)}
- **Bordas / Raio:** ${clean(design.tokens.borderRadius)}

## 5.4 Layout & Telas-chave
- **Navegação:** ${clean(design.layout.navigationPattern)}
- **Responsividade:** ${clean(design.layout.responsiveness)}

### Telas principais
${bulletList(design.layout.keyScreens)}

## 5.5 Componentes, Microinterações & Acessibilidade
- **Componentes-chave:** ${clean(design.componentsAndUx.keyComponents)}
- **Microinterações:** ${clean(design.componentsAndUx.microinteractions)}
- **Acessibilidade:** ${clean(design.componentsAndUx.accessibilityNotes)}
`
}

export function generateSecurityMarkdown(project: SkaFoldProject): string {
  const sec = getSafeSecurity(project.trd.security)
  const activeControls = SECURITY_CONTROLS.filter((c) => sec.selectedControlIds.includes(c.id))

  const controlsMd =
    activeControls.length > 0
      ? activeControls
          .map((c) => `- **[${c.category}] ${c.title}:** ${c.promptDirective}`)
          .join('\n')
      : '- _Nenhum controle OWASP/Docker selecionado ainda (configure na etapa 4.7)._'

  const rolesMd =
    sec.accessRoles.length > 0
      ? sec.accessRoles
          .map(
            (r) =>
              `| ${clean(r.role)} | ${clean(r.permissions)} | ${clean(r.isolationRule)} |`
          )
          .join('\n')
      : '| _Acesso local / papel único_ | - | - |'

  return `# 08 · Segurança, Privacidade & Hardening (${project.name})

## Classificação de Dados & LGPD
- **Sensibilidade dos dados:** ${sec.dataSensitivity}
- **Privacidade & Retenção (LGPD):** ${clean(sec.lgpdNotes)}

## Controles Obrigatórios (OWASP & Docker)
${controlsMd}

## Matriz de Acesso (RBAC / Multi-tenant / Anti-IDOR)
| Papel | Permissões | Regra de Isolamento |
| --- | --- | --- |
${rolesMd}

## Ameaças Específicas & Hardening Operacional
- **Ameaças e pontos críticos:** ${clean(sec.threatNotes)}
- **Política de Segredos & Docker:** ${clean(sec.secretsAndDockerPolicy)}
`
}

export function generateSkillsMarkdown(project: SkaFoldProject): string {
  const activeBuiltin = BUILTIN_SKILLS.filter((s) =>
    project.construcao.selectedSkillIds.includes(s.id)
  )

  const builtinSection =
    activeBuiltin.length > 0
      ? activeBuiltin
          .map(
            (s) =>
              `### Skill: \`${s.slug}\` — ${s.name} *(${s.category})*\n- **Quando ativar:** ${s.trigger}\n- **Regras obrigatórias:**\n${s.rules.map((r) => `  - ${r}`).join('\n')}`
          )
          .join('\n\n')
      : '_Nenhuma skill padrão selecionada._'

  const customSection =
    project.construcao.customSkills.length > 0
      ? '\n\n## Skills Personalizadas do Projeto\n\n' +
        project.construcao.customSkills
          .map(
            (s) =>
              `### Skill: \`${clean(s.slug, 'custom-skill')}\` — ${clean(s.name)}\n- **Quando ativar:** ${clean(s.trigger)}\n- **Instruções:** ${clean(s.instructions)}`
          )
          .join('\n\n')
      : ''

  return `# 06 · Skills do Agente & Plano de Construção (${project.name})

- **Agente / IDE alvo:** ${project.construcao.targetAgent}
- **Modo de execução:** ${project.construcao.executionMode}

## Skills Ativas

${builtinSection}${customSection}

## Instruções Extras de Construção
${clean(project.construcao.extraInstructions, '_Nenhuma instrução adicional._')}
`
}

export function generatePhasePrompt(project: SkaFoldProject, docKey: DocKey): string {
  const phaseMap: Record<DocKey, { title: string; role: string; doc: string; goal: string }> = {
    brd: {
      title: 'Etapa 1 · Contexto (BRD)',
      role: 'Analista de Negócios e Estrategista de Produto',
      doc: generateBrdMarkdown(project),
      goal: 'Revise criticamente o BRD abaixo, aponte eventuais lacunas de escopo ou riscos ocultos, proponha melhorias objetivas e salve a versão final consolidada em `docs/01-BRD.md`. Ainda NÃO escreva código nem discuta tecnologia.',
    },
    prd: {
      title: 'Etapa 2 · Produto (PRD)',
      role: 'Product Manager Senior',
      doc: generatePrdMarkdown(project),
      goal: 'Valide o PRD abaixo garantindo rastreabilidade direta com o BRD, critérios de aceite testáveis em todos os RFs e priorização clara do MVP. Salve a especificação consolidada em `docs/02-PRD.md`. Ainda NÃO implemente código.',
    },
    constituicao: {
      title: 'Etapa 3 · Diretrizes & Guardrails',
      role: 'Staff Engineer & Tech Lead',
      doc: generateConstitutionMarkdown(project),
      goal: 'Revise as Diretrizes abaixo para garantir que os princípios, regras de negócio, padrões de código e limites do agente estejam objetivos e verificáveis. Salve em `docs/03-CONSTITUICAO.md`.',
    },
    trd: {
      title: 'Etapa 4 · Arquitetura & Dependências (TRD)',
      role: 'Arquiteto de Software',
      doc: generateTrdMarkdown(project),
      goal: 'Analise a arquitetura, stack, dependências, modelo de dados e ADRs abaixo. Verifique compatibilidade de versões, simplicidade operacional (Docker) e aderência ao PRD. Salve em `docs/04-TRD.md`.',
    },
    design: {
      title: 'Etapa 5 · Interface & Experiência (UI)',
      role: 'Product Designer & Design Systems Specialist',
      doc: generateDesignMarkdown(project),
      goal: 'Transforme as diretrizes abaixo em uma especificação visual clara (tokens, layout, estados vazios/erro e responsividade) pronta para guiar a implementação de UI. Salve em `docs/05-DESIGN.md`.',
    },
  }

  const item = phaseMap[docKey]
  return `Atue como **${item.role}** no projeto **${project.name}**.

## Objetivo desta conversa (${item.title})
${item.goal}

---

${item.doc}`
}

export function generateMasterPrompt(project: SkaFoldProject): string {
  const { construcao, prd } = project
  const mvpFeatures = prd.features.filter((f) => f.release === 'MVP')
  const buildSteps =
    mvpFeatures.length > 0
      ? mvpFeatures
          .map(
            (f, idx) =>
              `${idx + 2}. Implementar **${f.code} (${f.name})** cobrindo ${clean(f.linkedRfCodes, 'seus requisitos')} — ${clean(f.description)}`
          )
          .join('\n')
      : `2. Implementar os Requisitos Funcionais priorizados como \`Must\` no PRD em fatias verticais testáveis.\n3. Conectar persistência, regras de negócio e design tokens conforme TRD e Design Spec.`

  const modeDirective =
    construcao.executionMode === 'spec_first_files'
      ? 'Primeiro crie os arquivos de especificação em `/docs` (`01-BRD.md` a `06-SKILLS-E-PLANO.md`), apresente um breve plano de confirmação e então execute a implementação fase a fase.'
      : construcao.executionMode === 'phased_prompts'
        ? 'Execute em marcos incrementais: após concluir cada marco (Fundação -> Core -> UI/UX -> Docker/QA), pause com um resumo objetivo do que foi testado antes de avançar.'
        : 'Execute o planejamento ponta a ponta de forma autônoma respeitando rigorosamente os Guardrails da Constituição: configure o projeto, implemente todo o MVP, verifique build/testes/Docker e só pare quando o DoD estiver 100% atendido.'

  return `# PROMPT INICIAL MESTRE · ${project.name.toUpperCase()}
> Gerado pelo **SkaFold ${project.skafoldVersion}** · Alvo: **${construcao.targetAgent}**

Você é um(a) **Engenheiro(a) de Software Principal + Product Designer** operando em modo **Vibe Coding Orientado a Specs**.
Sua missão é construir o projeto **${project.name}** seguindo rigorosamente todas as especificações, diretrizes técnicas, arquitetura, dependências, definição de interface e skills listadas abaixo.

## Diretiva de Execução
${modeDirective}

${
  project.summary.trim()
    ? `## Resumo Executivo do Projeto\n${project.summary.trim()}\n`
    : ''
}
---

${generateBrdMarkdown(project)}
---

${generatePrdMarkdown(project)}
---

${generateConstitutionMarkdown(project)}
---

${generateTrdMarkdown(project)}
---

${generateSecurityMarkdown(project)}
---

${generateDesignMarkdown(project)}
---

${generateSkillsMarkdown(project)}
---

## Plano Ordenado de Execução (Comece Agora)
1. **Fundação & Ambiente:** Criar a estrutura de pastas do TRD, instalar **somente** as dependências aprovadas, configurar tipagem estrita e arquivos Docker (\`Dockerfile\`, \`docker-compose.yml\`).
${buildSteps}
${mvpFeatures.length + 2}. **Polimento Visual, Logo & Acessibilidade:** Aplicar o Design Spec (tokens, cores, tipografia), instalar o logo em \`public/logo.svg\` e \`public/favicon.svg\`, tratar estados de loading/vazio/erro e responsividade.
${mvpFeatures.length + 3}. **Verificação & Definição de Pronto (DoD):** Rodar checagem de tipos, build de produção, testes e validar o container Docker. Ao concluir, entregue um relatório conciso com: o que foi construído, comandos para rodar e lista de RFs verificados.
`
}

export async function exportProjectZip(project: SkaFoldProject): Promise<void> {
  const zip = new JSZip()
  const root = zip.folder(project.slug || 'skafold-project')
  if (!root) return

  root.file('PROMPT_INICIAL.md', generateMasterPrompt(project))

  const docs = root.folder('docs')
  if (docs) {
    docs.file('01-BRD.md', generateBrdMarkdown(project))
    docs.file('02-PRD.md', generatePrdMarkdown(project))
    docs.file('03-CONSTITUICAO.md', generateConstitutionMarkdown(project))
    docs.file('04-TRD.md', generateTrdMarkdown(project))
    docs.file('05-DESIGN.md', generateDesignMarkdown(project))
    docs.file('06-SKILLS-E-PLANO.md', generateSkillsMarkdown(project))
    docs.file('08-SEGURANCA.md', generateSecurityMarkdown(project))
    docs.file(
      '07-DIAGRAMAS.md',
      `# 07 · Diagramas Automáticos (${project.name})\n\n## Fluxo de Arquitetura\n\`\`\`mermaid\n${generateArchitectureMermaid(project)}\n\`\`\`\n\n## Modelo de Dados (ER)\n\`\`\`mermaid\n${generateErMermaid(project)}\n\`\`\`\n\n## Rastreabilidade (BRD → PRD → Features)\n\`\`\`mermaid\n${generateTraceabilityMermaid(project)}\n\`\`\`\n`
    )
  }

  // Agent-ready IDE files (AGENTS.md, CLAUDE.md, Cursor, Windsurf, Copilot, .env.example, bootstrap.sh, .agents/skills/*/SKILL.md)
  const agentFiles = generateAllAgentReadyFiles(project)
  agentFiles.forEach((f) => {
    root.file(f.path, f.content)
  })

  const prompts = root.folder('prompts-por-fase')
  if (prompts) {
    prompts.file('01-prompt-brd.md', generatePhasePrompt(project, 'brd'))
    prompts.file('02-prompt-prd.md', generatePhasePrompt(project, 'prd'))
    prompts.file('03-prompt-constituicao.md', generatePhasePrompt(project, 'constituicao'))
    prompts.file('04-prompt-trd.md', generatePhasePrompt(project, 'trd'))
    prompts.file('05-prompt-design.md', generatePhasePrompt(project, 'design'))
  }

  // Brand SVG assets (logo + favicon)
  const logo = getSafeLogo(project.design, project.name)
  const publicDir = root.folder('public')
  if (publicDir) {
    publicDir.file('favicon.svg', generateLogoIconSvg(logo, project.name, 'favicon'))
    publicDir.file(
      'logo.svg',
      logo.includeWordmark
        ? generateLogoLockupSvg(logo, project.name, project.design.identity.themeSupport === 'Light-first' ? 'light' : 'dark', 'logo')
        : generateLogoIconSvg(logo, project.name, 'logo')
    )
  }

  root.file('skafold-project.json', JSON.stringify(project, null, 2))

  const blob = await zip.generateAsync({ type: 'blob' })
  downloadBlob(blob, `${project.slug || 'skafold-project'}-specs.zip`)
}

export function exportProjectJson(project: SkaFoldProject): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `${project.slug || 'skafold-project'}-backup.json`)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
