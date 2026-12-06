# SkaFold · Planejamento de Projetos para Vibe Coding

[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-emerald.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](Dockerfile)

> **Planeje antes de codar com IA.** Uma ferramenta visual **local-first** de *Spec-Driven Vibe Coding* que transforma uma ideia bruta em especificações estruturadas, regras de arquitetura/segurança, diagramas ao vivo e um **pacote ZIP Agent-Ready** pronto para plugar no seu repositório.

---

## Por que o SkaFold existe?

Começar um projeto em *Vibe Coding* com um prompt solto costuma gerar escopo inchado, dependências inventadas, ausência de critérios de aceite e brechas de segurança.

O **SkaFold** resolve isso conduzindo você por uma trilha prática em **6 fases** — rodando 100% no navegador, sem backend obrigatório — e compilando tudo automaticamente em documentos Markdown e arquivos de contexto lidos diretamente pelos principais agentes de código:

- **Antigravity** (`.agents/skills/*/SKILL.md` + `AGENTS.md`)
- **Claude Code** (`CLAUDE.md`)
- **Cursor** (`.cursor/rules/skafold.mdc`)
- **Windsurf** (`.windsurfrules`)
- **GitHub Copilot** (`.github/copilot-instructions.md`)
- **Qualquer outro agente** (`AGENTS.md` + `PROMPT_INICIAL.md`)

---

## Principais Recursos

### Trilha guiada em 6 fases
1. **Contexto (`01-BRD.md`):** Cenário e dor real, metas mensuráveis, perfis/atores, fronteiras de escopo (o que entra e o que fica fora), restrições, premissas e riscos.
2. **Produto (`02-PRD.md`):** Visão do produto, jornadas de usuário, requisitos funcionais (`RF-XX` com priorização MoSCoW e critérios de aceite), features (`MVP` / `v1.1` / `Futuro`), requisitos não-funcionais e métricas.
3. **Diretrizes & Guardrails (`03-CONSTITUICAO.md`):** Princípios do projeto, regras de negócio (`RN-XX`), padrões de código/Git, limites de autonomia do agente de IA (autônomo, exige confirmação, estritamente proibido) e Definição de Pronto (DoD).
4. **Arquitetura & Segurança (`04-TRD.md` + `08-SEGURANCA.md`):**
   - **5 Blueprints prontos** para acelerar o setup técnico:
     - *React + Vite + Tailwind (Local-First Docker)*
     - *Fullstack React + Fastify + PostgreSQL (Docker)*
     - *Python FastAPI + PostgreSQL + React (Docker)*
     - *Next.js App Router + Supabase (Micro-SaaS)*
     - *Automação / Bot / Worker em Node + Docker*
   - Estrutura de pastas, stack, dependências aprovadas (e pacotes a evitar), modelo de dados, variáveis de ambiente e ADRs.
   - **Bloco 4.7 · Segurança & Privacidade:** Classificação de sensibilidade (LGPD/PII), matriz RBAC/anti-IDOR e checklist OWASP + Docker Hardening.
5. **Interface (`05-DESIGN.md`):** Identidade visual, tokens de cor e tipografia, telas-chave e diretrizes de acessibilidade — ou opção **"Deixar o agente decidir por mim"**.
6. **Build & Prompt + Exportação Agent-Ready:**
   - Escolha do agente-alvo e do modo de execução (**Prompt Inicial Mestre**, **Spec-First (`/docs` antes do código)** ou **Execução por Marcos com pausas**).
   - Catálogo de **Skills embutidas** + suporte a **Skills personalizadas**.
   - Visualização ao vivo de todos os arquivos e download em 1 clique do pacote ZIP completo.

### Qualidade, Visualização e Produtividade
- **Score de Prontidão (0–100) + Auditoria Anti-Alucinação:** Detecta lacunas e inconsistências entre fases com atalhos diretos para correção.
- **Diagramas Mermaid ao vivo (`07-DIAGRAMAS.md`):** Gera automaticamente diagramas de **Arquitetura**, **Modelo de Dados (ER)** e **Rastreabilidade (`BRD → PRD → Features`)**.
- **Assistente IA opcional (BYOK / Local):** Gere rascunhos completos, sugira RFs/TRD ou rode uma auditoria crítica usando **Ollama (local)**, **OpenRouter**, **Google Gemini**, **OpenAI** ou **Anthropic Claude**. As chaves ficam salvas apenas no `localStorage` do seu navegador.
- **Painel de Projetos, Presets & Checkpoints:** Gerencie múltiplos projetos localmente, comece a partir de presets prontos (Kanban ou SaaS CRM), crie checkpoints com **diff visual e restauração em 1 clique**, e exporte/importe backups em JSON.
- **Coach contextual e temas:** Dicas contextuais por etapa e alternância entre tema **Claro**, **Escuro** e **Automático**.

---

## O que vem no Pacote ZIP Agent-Ready

Ao exportar seu projeto na Fase 6, o SkaFold gera um arquivo `<slug>-specs.zip` pronto para ser extraído na raiz do repositório:

```text
<slug-do-projeto>/
├── PROMPT_INICIAL.md                  # Prompt mestre consolidado para iniciar o agente
├── AGENTS.md                          # Instruções universais para agentes de código
├── CLAUDE.md                          # Contexto otimizado para Claude Code
├── .windsurfrules                     # Regras para Windsurf
├── .cursor/
│   └── rules/skafold.mdc              # Regras estruturadas para Cursor
├── .github/
│   └── copilot-instructions.md        # Instruções para GitHub Copilot
├── .agents/
│   └── skills/<slug>/SKILL.md         # Skills ativas e personalizadas
├── docs/
│   ├── 01-BRD.md                      # Contexto, problema, escopo e riscos
│   ├── 02-PRD.md                      # Produto, jornadas, RF-XX e features
│   ├── 03-CONSTITUICAO.md             # Regras de negócio, padrões e guardrails
│   ├── 04-TRD.md                      # Arquitetura, stack, dados e ADRs
│   ├── 05-DESIGN.md                   # Especificação de UI/UX e acessibilidade
│   ├── 06-SKILLS-E-PLANO.md           # Skills selecionadas e plano de execução
│   ├── 07-DIAGRAMAS.md                # Diagramas Mermaid (Arquitetura, ER, Rastreabilidade)
│   └── 08-SEGURANCA.md                # LGPD, RBAC/anti-IDOR e checklist OWASP/Docker
├── prompts-por-fase/                  # Prompts individuais por etapa (01 a 05)
├── .env.example                       # Variáveis de ambiente mapeadas no TRD
├── bootstrap.sh                       # Script inicial para preparar Git e .env
└── skafold-project.json               # Backup completo para reimportar no SkaFold
```

---

## Como Executar

### Opção 1: Docker Compose (recomendado)

Build multi-stage (`Node 22 Alpine` → `Nginx 1.27 Alpine`) servindo a aplicação estática na porta `3400`:

```bash
git clone https://github.com/luizsant/SkaFold.git
cd SkaFold

# Subir em produção (porta padrão 3400)
docker compose up --build -d

# Opcional: escolher outra porta
SKAFOLD_PORT=8080 docker compose up --build -d
```

Acesse: `http://localhost:3400`

#### Modo desenvolvimento em Docker (com hot-reload)

```bash
docker compose --profile dev up skafold-dev
```

Acesse: `http://localhost:5173`

---

### Opção 2: Rodar localmente com Node.js

**Pré-requisitos:** Node.js `22+` e `npm`.

```bash
git clone https://github.com/luizsant/SkaFold.git
cd SkaFold

npm install
npm run dev
```

Acesse o endereço exibido no terminal (por padrão `http://localhost:5173`).

#### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite com hot-reload |
| `npm run build` | Executa checagem de tipos (`tsc -b`) e gera o build de produção em `dist/` |
| `npm run preview` | Serve localmente o build de produção na porta `4173` |

---

## Fluxo de Uso Recomendado

1. **Crie um projeto** (do zero, via preset ou usando o Assistente IA para gerar um rascunho inicial).
2. **Percorra as fases 1 a 5**, validando o **Score de Prontidão** e corrigindo alertas da Auditoria Anti-Alucinação.
3. **Na Fase 6**, escolha seu agente-alvo, modo de execução e skills desejadas.
4. **Baixe o ZIP Agent-Ready**, extraia no repositório do novo projeto e rode `bash bootstrap.sh` (opcional).
5. **Cole o `PROMPT_INICIAL.md`** na primeira mensagem do seu agente de código para começar a construir com contexto completo.

---

## Stack Tecnológica

| Camada | Tecnologias |
| --- | --- |
| **Interface** | React 19, TypeScript 5.7, Tailwind CSS v4, Lucide React |
| **Build & Bundling** | Vite 6 |
| **Diagramas & Exportação** | Mermaid 12, JSZip |
| **Persistência** | Local-First (`localStorage` + backup/restore JSON) |
| **Containerização** | Docker multi-stage (`node:22-alpine` + `nginx:1.27-alpine`) |

---

## Estrutura do Projeto

```text
SkaFold/
├── public/                 # Favicons e assets estáticos
├── src/
│   ├── components/
│   │   ├── phases/         # Telas das 6 fases + revisão por etapa
│   │   ├── ui/             # Controles de formulário reutilizáveis
│   │   ├── AiStudioModal.tsx
│   │   ├── CoachWidget.tsx
│   │   ├── DiagramsSuite.tsx
│   │   ├── ProjectDashboard.tsx
│   │   └── ReadinessAuditCard.tsx
│   ├── data/               # Presets, blueprints, skills, controles de segurança e dicas
│   ├── hooks/              # Store de projetos e gerenciamento de tema
│   ├── types/              # Contratos TypeScript do domínio
│   └── utils/              # Geradores de prompts, arquivos de agentes, diagramas, diff e auditoria
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
└── package.json
```

---

## Privacidade & Segurança

- **100% Client-Side:** Todo o planejamento fica armazenado apenas no `localStorage` do seu navegador — o SkaFold não possui telemetria nem servidor próprio coletando seus dados.
- **BYOK (Bring Your Own Key):** Caso utilize o Assistente IA, as requisições vão diretamente do navegador para o provedor escolhido (ou para o seu **Ollama local** em `http://localhost:11434`).

---

## Como Contribuir

Contribuições são muito bem-vindas!

1. Faça um fork do repositório.
2. Crie uma branch para sua melhoria ou correção: `git checkout -b feat/minha-melhoria`.
3. Faça suas alterações e valide tipagem e build:
   ```bash
   npm run build
   ```
4. Abra um Pull Request descrevendo claramente o problema resolvido e as mudanças realizadas.

---

## Licença

Este projeto está licenciado sob a **Licença MIT** — consulte o arquivo [LICENSE](LICENSE) para mais detalhes.
