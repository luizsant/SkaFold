export interface BuiltinSkill {
  id: string
  slug: string
  name: string
  category: 'Arquitetura' | 'Frontend' | 'Backend' | 'DevOps' | 'Qualidade' | 'Produto'
  summary: string
  trigger: string
  rules: string[]
}

export const BUILTIN_SKILLS: BuiltinSkill[] = [
  {
    id: 'spec-driven-architect',
    slug: 'spec-driven-architect',
    name: 'Arquitetura Orientada a Specs',
    category: 'Arquitetura',
    summary: 'Garante rastreabilidade total entre BRD, PRD, TRD e código antes de implementar.',
    trigger: 'Sempre ao iniciar o projeto, criar módulos novos ou alterar requisitos.',
    rules: [
      'Antes de escrever código, valide que cada feature referencia pelo menos um Requisito Funcional (RF-XX).',
      'Mantenha a estrutura de pastas exatamente conforme definida no TRD e registre desvios como ADRs.',
      'Quebre entregas grandes em incrementos verticais testáveis (UI + lógica + persistência).',
    ],
  },
  {
    id: 'frontend-ui-craft',
    slug: 'frontend-ui-craft',
    name: 'UI/UX Craft & Design System',
    category: 'Frontend',
    summary: 'Aplica tokens visuais consistentes, microinterações, estados vazios/erro e responsividade.',
    trigger: 'Ao criar páginas, componentes visuais, formulários e fluxos interativos.',
    rules: [
      'Use variáveis CSS / design tokens consistentes para cores, tipografia, bordas e espaçamentos.',
      'Todo estado assíncrono deve contemplar loading, empty state, erro amigável e sucesso.',
      'Garanta usabilidade plena em desktop e mobile, contraste AA mínimo e navegação por teclado.',
    ],
  },
  {
    id: 'backend-api-engineer',
    slug: 'backend-api-engineer',
    name: 'Engenharia de API & Domínio',
    category: 'Backend',
    summary: 'Padroniza contratos REST/RPC, validação de entrada, tratamento de erros e regras de negócio.',
    trigger: 'Ao criar endpoints, serviços de domínio, integrações e validações.',
    rules: [
      'Valide todos os payloads de entrada com schema tipado na borda da aplicação.',
      'Retorne erros padronizados com código semântico, mensagem clara e nunca exponha stack traces em produção.',
      'Isole regras de negócio da camada HTTP/UI para facilitar testes unitários.',
    ],
  },
  {
    id: 'database-modeling',
    slug: 'database-modeling',
    name: 'Modelagem de Dados & Persistência',
    category: 'Backend',
    summary: 'Estrutura entidades, índices, migrations reversíveis e integridade referencial.',
    trigger: 'Ao definir tabelas, schemas, migrations ou persistência local.',
    rules: [
      'Defina chaves primárias, estrangeiras, constraints de unicidade e índices para consultas frequentes.',
      'Toda mudança estrutural deve ser versionada e compatível com dados existentes.',
      'Evite consultas N+1 e normalize dados críticos sem comprometer clareza.',
    ],
  },
  {
    id: 'docker-container-ops',
    slug: 'docker-container-ops',
    name: 'Docker & Ambiente Reprodutível',
    category: 'DevOps',
    summary: 'Cria builds multi-stage leves, docker-compose funcional e configuração via variáveis de ambiente.',
    trigger: 'Ao configurar Dockerfile, docker-compose, Nginx ou scripts de deploy.',
    rules: [
      'Use multi-stage builds com imagens Alpine enxutas e .dockerignore configurado.',
      'Exponha portas configuráveis via variáveis de ambiente e forneça um .env.example documentado.',
      'Valide que o container sobe limpo com um único comando docker compose up --build.',
    ],
  },
  {
    id: 'qa-automated-testing',
    slug: 'qa-automated-testing',
    name: 'QA & Verificação Contínua',
    category: 'Qualidade',
    summary: 'Verifica build, tipagem estrita, testes automatizados e critérios de aceite do PRD.',
    trigger: 'Ao concluir cada feature ou antes de declarar o projeto pronto.',
    rules: [
      'Rode checagem de tipos (tsc/lint) e build de produção após cada bloco relevante de mudanças.',
      'Escreva testes cobrindo regras de negócio críticas e casos de borda definidos na Constituição.',
      'Confira cada critério de aceite dos RFs do MVP antes de finalizar.',
    ],
  },
  {
    id: 'security-guardrails',
    slug: 'security-guardrails',
    name: 'Segurança by Design',
    category: 'Qualidade',
    summary: 'Previne vulnerabilidades comuns (XSS, CSRF, SQLi, vazamento de segredos e auth fraca).',
    trigger: 'Ao lidar com autenticação, permissões, inputs de usuário ou variáveis de ambiente.',
    rules: [
      'Nunca hardcode chaves de API, tokens ou senhas no código-fonte.',
      'Sanitize entradas e respeite o princípio do menor privilégio em rotas e ações.',
      'Aplique headers de segurança adequados e proteção contra injeção em todas as queries.',
    ],
  },
  {
    id: 'vibe-coding-hygiene',
    slug: 'vibe-coding-hygiene',
    name: 'Higiene de Vibe Coding',
    category: 'Produto',
    summary: 'Evita alucinações, dependências desnecessárias, over-engineering e perda de contexto.',
    trigger: 'Durante toda a sessão de desenvolvimento com o agente de IA.',
    rules: [
      'Nunca invente APIs, bibliotecas ou versões inexistentes; use apenas o que está aprovado no TRD.',
      'Não refatore código fora do escopo atual sem justificativa explícita.',
      'Ao final de cada marco, resuma o que foi entregue, o que foi testado e o próximo passo.',
    ],
  },
]
