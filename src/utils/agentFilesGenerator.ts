import { getSafeSecurity, SECURITY_CONTROLS } from '../data/securityControls'
import { BUILTIN_SKILLS } from '../data/skillsCatalog'
import { SkaFoldProject } from '../types/project'

export interface GeneratedAgentFile {
  path: string
  label: string
  ide: string
  content: string
}

function listBullets(items: string[], fallback = '- Nenhum especificado'): string {
  const valid = items.map((s) => s.trim()).filter(Boolean)
  return valid.length > 0 ? valid.map((s) => `- ${s}`).join('\n') : fallback
}

function securityDirectivesList(project: SkaFoldProject): string {
  const sec = getSafeSecurity(project.trd.security)
  const active = SECURITY_CONTROLS.filter((c) => sec.selectedControlIds.includes(c.id))
  if (active.length === 0) return '- Consultar `docs/08-SEGURANCA.md`'
  return active.map((c) => `- **${c.title}:** ${c.promptDirective}`).join('\n')
}

export function extractEnvVars(project: SkaFoldProject): string[] {
  const vars = new Set<string>()
  project.trd.integrations.forEach((i) => {
    i.envVars
      .split(/[,;\n\s]+/)
      .map((token) => token.trim())
      .filter(Boolean)
      .forEach((token) => {
        const clean = token.includes('=') ? token : `${token}=`
        vars.add(clean)
      })
  })
  return Array.from(vars)
}

export function generateEnvExample(project: SkaFoldProject): string {
  const envVars = extractEnvVars(project)
  const header = `# Variáveis de ambiente — ${project.name}\n# Copie para .env e preencha com seus valores locais (NUNCA faça commit do .env real)\n\n`
  if (envVars.length === 0) {
    return `${header}# Nenhuma variável externa cadastrada no TRD\nAPP_PORT=3400\n`
  }
  return header + envVars.join('\n') + '\n'
}

export function generateAgentsMd(project: SkaFoldProject): string {
  const activeSkills = BUILTIN_SKILLS.filter((s) =>
    project.construcao.selectedSkillIds.includes(s.id)
  )
  const depsList =
    project.trd.dependencies.length > 0
      ? project.trd.dependencies.map((d) => `- \`${d.name}\` (${d.version}): ${d.purpose}`).join('\n')
      : '- Consultar `docs/04-TRD.md`'

  const skillsIndex = [
    ...activeSkills.map((s) => `- \`.agents/skills/${s.slug}/SKILL.md\` — ${s.name}`),
    ...project.construcao.customSkills.map(
      (s) => `- \`.agents/skills/${s.slug || 'custom-skill'}/SKILL.md\` — ${s.name || 'Skill personalizada'}`
    ),
  ].join('\n')

  return `# AGENTS.md — ${project.name}

> Gerado automaticamente pelo **SkaFold ${project.skafoldVersion}**.
> Leia os documentos em \`docs/\` antes de alterar arquitetura, escopo ou dependências.

## 1. Resumo do Projeto
- **Projeto:** ${project.name}
- **Visão:** ${project.prd.vision.oneLiner || project.summary || 'Consultar docs/01-BRD.md e docs/02-PRD.md'}
- **Padrão arquitetural:** ${project.trd.architecture.pattern || 'Consultar docs/04-TRD.md'}
- **Stack:** Frontend: ${project.trd.stack.frontend || 'N/A'} | Backend: ${project.trd.stack.backend || 'N/A'} | DB: ${project.trd.stack.database || 'N/A'} | Infra: ${project.trd.stack.infrastructure || 'N/A'}

## 2. Mapa da Documentação (Fonte da Verdade)
- \`docs/01-BRD.md\` — Problema, objetivos, escopo (entra/fora), restrições e riscos
- \`docs/02-PRD.md\` — Jornadas, Requisitos Funcionais (RF-XX), Features MVP e critérios de aceite
- \`docs/03-CONSTITUICAO.md\` — Princípios, regras de negócio (RN-XX), padrões de código e DoD
- \`docs/04-TRD.md\` — Arquitetura, estrutura de pastas, dependências, modelo de dados e ADRs
- \`docs/05-DESIGN.md\` — Identidade visual, logo (\`public/logo.svg\` / \`public/favicon.svg\`), tokens, layout e acessibilidade
- \`docs/08-SEGURANCA.md\` — Classificação de dados (LGPD), RBAC/anti-IDOR e controles OWASP/Docker
- \`PROMPT_INICIAL.md\` — Prompt mestre consolidado

## 3. Segurança Obrigatória (${getSafeSecurity(project.trd.security).dataSensitivity})
${securityDirectivesList(project)}

## 4. Guardrails do Agente (Constituição)
### Pode fazer com autonomia
${listBullets(project.constituicao.aiBoundaries.allowedAutonomously)}

### Exige confirmação do usuário antes
${listBullets(project.constituicao.aiBoundaries.requiresConfirmation)}

### Estritamente PROIBIDO
${listBullets(project.constituicao.aiBoundaries.strictlyForbidden)}

## 4. Dependências Aprovadas
${depsList}
${project.trd.avoidPackages ? `\n**Evitar:** ${project.trd.avoidPackages}\n` : ''}

## 5. Skills Disponíveis
${skillsIndex || '- Nenhuma skill ativa.'}

## 6. Definição de Pronto (DoD)
${listBullets(project.constituicao.definitionOfDone)}
`
}

export function generateClaudeMd(project: SkaFoldProject): string {
  const mvpRfs = project.prd.requirements
    .filter((r) => r.priority === 'Must')
    .map((r) => `- **${r.code} (${r.title}):** ${r.acceptanceCriteria || r.description}`)
    .join('\n')

  return `# CLAUDE.md — ${project.name}

Você está atuando no repositório **${project.name}** sob metodologia **Spec-Driven Vibe Coding (SkaFold)**.

## Regras de Entrada Rápida
1. Trate \`docs/01-BRD.md\` a \`docs/05-DESIGN.md\` e \`AGENTS.md\` como contrato do projeto.
2. Nunca implemente funcionalidades listadas em **Fora de escopo** no BRD.
3. Antes de instalar qualquer biblioteca fora da lista aprovada em \`docs/04-TRD.md\`, peça confirmação.
4. Leia as skills relevantes em \`.agents/skills/*/SKILL.md\` antes de trabalhar na respectiva área.

## Requisitos Obrigatórios do MVP (Must)
${mvpRfs || '- Consulte todos os RFs em `docs/02-PRD.md`.'}

## Padrões Técnicos
- **Estilo:** ${project.constituicao.codingStandards.languageStyle || 'Tipagem estrita e código limpo'}
- **Pastas:** ${project.constituicao.codingStandards.folderConventions || 'Respeitar árvore do TRD'}
- **Testes:** ${project.constituicao.codingStandards.testingPolicy || 'Validar regras de negócio críticas e build'}
- **Git:** ${project.constituicao.codingStandards.gitWorkflow || 'Commits semânticos curtos'}

## Segurança Obrigatória (OWASP & Privacidade)
${securityDirectivesList(project)}

## Estritamente Proibido
${listBullets(project.constituicao.aiBoundaries.strictlyForbidden)}

## Checklist antes de finalizar qualquer tarefa (DoD)
${listBullets(project.constituicao.definitionOfDone)}
`
}

export function generateCursorRuleMdc(project: SkaFoldProject): string {
  return `---
description: Regras mestras, arquitetura e guardrails do projeto ${project.name} (SkaFold)
globs:
alwaysApply: true
---

# Regras do Projeto: ${project.name}

- Siga rigorosamente os documentos em \`docs/01-BRD.md\` a \`docs/05-DESIGN.md\`.
- Padrão arquitetural: ${project.trd.architecture.pattern || 'Ver docs/04-TRD.md'}.
- Estilo de código: ${project.constituicao.codingStandards.languageStyle || 'Tipagem estrita e modular'}.

## Escopo Proibido (NÃO construir)
${listBullets(project.brd.scope.outOfScope)}

## Segurança Obrigatória
${securityDirectivesList(project)}

## Limites do Agente
### Exige confirmação
${listBullets(project.constituicao.aiBoundaries.requiresConfirmation)}

### Estritamente PROIBIDO
${listBullets(project.constituicao.aiBoundaries.strictlyForbidden)}

## Definição de Pronto
${listBullets(project.constituicao.definitionOfDone)}
`
}

export function generateWindsurfRules(project: SkaFoldProject): string {
  return `# Windsurf Rules — ${project.name} (SkaFold)

1. Fonte da verdade: leia \`AGENTS.md\` e a pasta \`docs/\` antes de editar.
2. Stack aprovada: Frontend (${project.trd.stack.frontend || 'N/A'}) | Backend (${project.trd.stack.backend || 'N/A'}) | Banco (${project.trd.stack.database || 'N/A'}) | Infra (${project.trd.stack.infrastructure || 'N/A'}).
3. Evite: ${project.trd.avoidPackages || 'Bibliotecas não previstas no TRD'}.

## Proibições
${listBullets(project.constituicao.aiBoundaries.strictlyForbidden)}

## Definição de Pronto
${listBullets(project.constituicao.definitionOfDone)}
`
}

export function generateCopilotInstructions(project: SkaFoldProject): string {
  return `# GitHub Copilot Instructions — ${project.name}

Siga as especificações em \`docs/\` (\`01-BRD.md\` a \`05-DESIGN.md\`) e \`AGENTS.md\`.

- **Linguagem / Estilo:** ${project.constituicao.codingStandards.languageStyle || 'Código modular com tipagem estrita'}
- **Convenção de pastas:** ${project.constituicao.codingStandards.folderConventions || 'Seguir docs/04-TRD.md'}
- **Nomenclatura:** ${project.constituicao.codingStandards.namingRules || 'Consistente com a stack'}
- **Proibido:** ${project.constituicao.aiBoundaries.strictlyForbidden.join('; ') || 'Hardcodar segredos ou sair do escopo'}
`
}

export function generateIndividualSkillFiles(project: SkaFoldProject): GeneratedAgentFile[] {
  const files: GeneratedAgentFile[] = []

  BUILTIN_SKILLS.filter((s) => project.construcao.selectedSkillIds.includes(s.id)).forEach((skill) => {
    const content = `---
name: ${skill.slug}
description: ${skill.summary}
---

# Skill: ${skill.name}

- **Categoria:** ${skill.category}
- **Quando ativar:** ${skill.trigger}

## Regras Obrigatórias
${skill.rules.map((r) => `- ${r}`).join('\n')}
`
    files.push({
      path: `.agents/skills/${skill.slug}/SKILL.md`,
      label: `SKILL: ${skill.slug}`,
      ide: 'Antigravity / Skills',
      content,
    })
  })

  project.construcao.customSkills.forEach((sk, idx) => {
    const slug = (sk.slug || `custom-skill-${idx + 1}`)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
    const content = `---
name: ${slug}
description: ${sk.trigger || sk.name || 'Skill personalizada do projeto'}
---

# Skill Personalizada: ${sk.name || slug}

- **Quando ativar:** ${sk.trigger || 'Sempre que atuar neste domínio.'}

## Instruções
${sk.instructions || 'Seguir as regras do projeto em docs/03-CONSTITUICAO.md.'}
`
    files.push({
      path: `.agents/skills/${slug}/SKILL.md`,
      label: `SKILL: ${slug}`,
      ide: 'Custom Skill',
      content,
    })
  })

  return files
}

export function generateBootstrapScript(project: SkaFoldProject): string {
  return `#!/usr/bin/env bash
set -euo pipefail

echo "🚀 Inicializando workspace Spec-Driven para: ${project.name}"

if [ ! -d ".git" ]; then
  git init
  echo "✅ Repositório Git inicializado"
fi

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
  echo "✅ .env criado a partir de .env.example (revise os valores locais)"
fi

echo ""
echo "📂 Arquivos SkaFold prontos:"
echo "  - PROMPT_INICIAL.md (cole na primeira mensagem do seu agente de IA)"
echo "  - AGENTS.md / CLAUDE.md / .cursor/rules/skafold.mdc / .windsurfrules"
echo "  - .agents/skills/*/SKILL.md"
echo "  - docs/01-BRD.md .. 06-SKILLS-E-PLANO.md"
echo ""
echo "✨ Tudo pronto para iniciar o Vibe Coding!"
`
}

export function generateAllAgentReadyFiles(project: SkaFoldProject): GeneratedAgentFile[] {
  return [
    {
      path: 'AGENTS.md',
      label: 'AGENTS.md',
      ide: 'Universal',
      content: generateAgentsMd(project),
    },
    {
      path: 'CLAUDE.md',
      label: 'CLAUDE.md',
      ide: 'Claude Code',
      content: generateClaudeMd(project),
    },
    {
      path: '.cursor/rules/skafold.mdc',
      label: '.cursor/rules/skafold.mdc',
      ide: 'Cursor',
      content: generateCursorRuleMdc(project),
    },
    {
      path: '.windsurfrules',
      label: '.windsurfrules',
      ide: 'Windsurf',
      content: generateWindsurfRules(project),
    },
    {
      path: '.github/copilot-instructions.md',
      label: 'copilot-instructions.md',
      ide: 'GitHub Copilot',
      content: generateCopilotInstructions(project),
    },
    {
      path: '.env.example',
      label: '.env.example',
      ide: 'Infra / Docker',
      content: generateEnvExample(project),
    },
    {
      path: 'bootstrap.sh',
      label: 'bootstrap.sh',
      ide: 'Script Inicial',
      content: generateBootstrapScript(project),
    },
    ...generateIndividualSkillFiles(project),
  ]
}
