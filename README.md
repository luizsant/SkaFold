# SkaFold · Planejamento de Projetos para Vibe Coding

Ferramenta visual interativa (paleta **Obsidian Violet + Sunset Orange + Emerald**) para estruturar o planejamento completo de um projeto em **Vibe Coding** em 6 fases — do problema real até o **Prompt Inicial Mestre** e o **Pacote ZIP Agent-Ready** pronto para plugar no repositório.

## Recursos principais
- **Trilha guiada em 6 etapas:**
  1. **Contexto (BRD):** Cenário & dor, metas mensuráveis, perfis & atores, fronteiras (entra/fora), limitações, premissas e riscos.
  2. **Produto (PRD):** Visão, jornadas, requisitos funcionais (`RF-XX` com MoSCoW e critério de aceite), features (`MVP`/`v1.1`/`Futuro`), requisitos não-funcionais e métricas.
  3. **Diretrizes & Guardrails:** Princípios, regras de negócio (`RN-XX`), padrões de código/Git, limites de autonomia do agente de IA e Definição de Pronto (DoD).
  4. **Arquitetura (TRD) + Blueprints + Segurança (4.7):** 5 blueprints prontos, árvore de pastas, stack, dependências, modelo de dados, `.env`, ADRs e **Bloco 4.7 · Segurança & Privacidade** (LGPD, matriz RBAC/anti-IDOR e checklist OWASP + Docker Hardening).
  5. **Interface (UI & UX):** Identidade, tokens de cor/tipografia, telas-chave e acessibilidade — ou opção **Deixar o agente decidir por mim**.
  6. **Build & Prompt + Exportação Agent-Ready:** Prompt Inicial Mestre, Prompts por Etapa, preview de todos os arquivos e download de **ZIP Agent-Ready** contendo:
     - `PROMPT_INICIAL.md`
     - `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/skafold.mdc`, `.windsurfrules`, `.github/copilot-instructions.md`
     - `.agents/skills/<slug>/SKILL.md` (uma pasta por skill ativa ou personalizada)
     - `.env.example` e `bootstrap.sh`
     - `docs/01-BRD.md` até `08-SEGURANCA.md`, `prompts-por-fase/` e `skafold-project.json`
- **Score de Prontidão (0–100) + Auditoria Anti-Alucinação** com atalhos diretos para corrigir pontos cegos.
- **Diagramas Mermaid automáticos ao vivo** (Arquitetura, ER de Dados e Rastreabilidade `BRD → PRD → Features`).
- **Painel do Projeto + Checkpoints com Diff & Restauração em 1 clique.**
- **Assistente IA (BYOK / Ollama Local):** gere um rascunho das 5 fases a partir de 1 ideia, sugira RFs/TRD ou rode auditoria crítica com Ollama, Gemini, Claude ou OpenAI — chaves salvas apenas localmente no navegador.

## Rodar com Docker

```bash
# Produção (Nginx servindo o build estático na porta 3400)
docker compose up --build -d

# Para trocar a porta:
SKAFOLD_PORT=8080 docker compose up --build -d
```

Acesse: `http://localhost:3400`

### Modo desenvolvimento em Docker (hot-reload)
```bash
docker compose --profile dev up skafold-dev
```
Acesse: `http://localhost:5173`
