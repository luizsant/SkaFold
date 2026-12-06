import { createId } from './presets'
import { FULLSTACK_SECURITY_IDS, LOCAL_FIRST_SECURITY_IDS } from './securityControls'
import { TrdData } from '../types/project'

export interface StackBlueprint {
  id: string
  name: string
  tagline: string
  tags: string[]
  buildTrd: () => TrdData
}

export const STACK_BLUEPRINTS: StackBlueprint[] = [
  {
    id: 'react-vite-local-docker',
    name: 'React + Vite + Tailwind (Local-First Docker)',
    tagline: 'SPA ultra-rápida sem backend, persistência local + backup JSON, servida em Nginx Alpine.',
    tags: ['React 19', 'TypeScript', 'Tailwind v4', 'Docker Nginx'],
    buildTrd: () => ({
      architecture: {
        pattern: 'SPA Local-First modular em React + TypeScript servida via Nginx em Docker',
        summary:
          'Aplicação cliente-only com estado centralizado em hooks/reducer, persistência automática em localStorage e utilitários puros para regras de domínio e exportação JSON.',
        folderStructure: `src/
  types/          # Contratos TypeScript do domínio
  hooks/          # Estado + persistência localStorage
  data/           # Catálogos e presets
  utils/          # Regras puras, validações e exportadores
  components/     # UI modular por feature
Dockerfile
docker-compose.yml
nginx.conf`,
        dataFlow: 'UI -> Hook/Reducer -> Estado React -> Persistência automática em localStorage',
      },
      stack: {
        frontend: 'React 19 + TypeScript strict + Vite 6 + Tailwind CSS v4',
        backend: 'Não se aplica na v1 (arquitetura Local-First no navegador)',
        database: 'localStorage + importação/exportação JSON validada',
        auth: 'Não se aplica (uso local individual)',
        infrastructure: 'Docker multi-stage (Node 22 Alpine build -> Nginx 1.27 Alpine)',
        testing: 'Vitest + checagem estrita `tsc -b`',
        observability: 'Logs limpos + tratamento visual de erros e estados vazios',
      },
      dependencies: [
        { id: createId('dep'), name: 'react / react-dom', category: 'Frontend', version: '^19.0.0', purpose: 'Interface reativa componentizada' },
        { id: createId('dep'), name: 'tailwindcss', category: 'Frontend', version: '^4.0.0', purpose: 'Design tokens e estilização utilitária' },
        { id: createId('dep'), name: 'lucide-react', category: 'Frontend', version: '^0.469.0', purpose: 'Ícones vetoriais leves' },
        { id: createId('dep'), name: 'zod', category: 'Qualidade', version: '^3.24.0', purpose: 'Validação de schema ao importar JSON' },
      ],
      avoidPackages: 'Evitar Redux, Moment.js, jQuery e frameworks UI pesados (MUI/AntD).',
      dataModel: [
        { id: createId('ent'), entity: 'Workspace', fields: 'id, name, createdAt, updatedAt', relations: '1:N com Item' },
        { id: createId('ent'), entity: 'Item', fields: 'id, workspaceId, title, status, priority, createdAt', relations: 'N:1 com Workspace' },
      ],
      integrations: [
        { id: createId('int'), service: 'Docker / Nginx', purpose: 'Servir build estático com gzip e fallback SPA', envVars: 'APP_PORT=3400' },
      ],
      adrs: [
        {
          id: createId('adr'),
          code: 'ADR-01',
          title: 'Arquitetura Local-First em Docker Nginx sem backend na v1',
          status: 'Aceita',
          context: 'Necessidade de zero latência, custo zero de hospedagem e entrega rápida.',
          decision: 'Manter estado no navegador com exportação/importação JSON validada.',
          alternatives: 'API Node + Postgres (adiado para v2 se surgir colaboração multiusuário).',
          consequences: 'Simplicidade extrema de deploy; exige botão visível de backup JSON.',
        },
      ],
      security: {
        dataSensitivity: 'Públicos / Locais',
        lgpdNotes: 'Dados residem apenas no navegador do usuário; nenhuma telemetria ou envio externo.',
        accessRoles: [],
        selectedControlIds: [...LOCAL_FIRST_SECURITY_IDS],
        threatNotes: 'Validar estritamente arquivos JSON importados contra payload malicioso e XSS.',
        secretsAndDockerPolicy: 'Nginx Alpine com headers de segurança, `server_tokens off` e porta configurável.',
      },
    }),
  },
  {
    id: 'fullstack-node-fastify-pg',
    name: 'Fullstack React + Fastify + PostgreSQL (Docker)',
    tagline: 'Monorepo moderno com API REST tipada, Drizzle ORM, Postgres 16 e Docker Compose completo.',
    tags: ['React', 'Fastify', 'PostgreSQL 16', 'Drizzle ORM', 'Docker Compose'],
    buildTrd: () => ({
      architecture: {
        pattern: 'Monorepo Fullstack: SPA React + API REST Fastify + PostgreSQL 16 em Docker Compose',
        summary:
          'Frontend desacoplado falando via JSON REST com API Fastify em camadas (routes -> services -> repositories), validação Zod na entrada e migrations SQL versionadas com Drizzle.',
        folderStructure: `apps/
  web/            # React + Vite + Tailwind
  api/
    src/
      routes/     # Endpoints REST + schemas Zod
      services/   # Regras de negócio puras
      db/         # Schema Drizzle, migrations e seeds
docker-compose.yml`,
        dataFlow: 'React UI -> Fetch API -> Fastify Route (Zod) -> Domain Service -> Drizzle -> PostgreSQL',
      },
      stack: {
        frontend: 'React 19 + TypeScript + Vite + Tailwind CSS v4',
        backend: 'Node.js 22 + Fastify 5 + Zod',
        database: 'PostgreSQL 16 + Drizzle ORM (volume persistente Docker)',
        auth: 'JWT em cookie HttpOnly + Argon2 para hash de senhas',
        infrastructure: 'Docker Compose (web Nginx + api Node + db Postgres 16)',
        testing: 'Vitest + Supertest para integração de endpoints',
        observability: 'Pino JSON logs + endpoint GET /health',
      },
      dependencies: [
        { id: createId('dep'), name: 'fastify', category: 'Backend', version: '^5.0.0', purpose: 'Servidor HTTP rápido com plugins e tipagem' },
        { id: createId('dep'), name: 'drizzle-orm', category: 'Banco/ORM', version: '^0.38.0', purpose: 'Queries SQL type-safe e migrations' },
        { id: createId('dep'), name: 'zod', category: 'Qualidade', version: '^3.24.0', purpose: 'Validação de contratos REST e variáveis de ambiente' },
        { id: createId('dep'), name: 'lucide-react', category: 'Frontend', version: '^0.469.0', purpose: 'Ícones de interface' },
      ],
      avoidPackages: 'Evitar Express antigo sem tipagem, Sequelize ou ORMs muito mágicos.',
      dataModel: [
        { id: createId('ent'), entity: 'User', fields: 'id, name, email, passwordHash, role, createdAt', relations: '1:N com Record' },
        { id: createId('ent'), entity: 'Record', fields: 'id, userId, title, status, metadataJson, updatedAt', relations: 'N:1 com User' },
      ],
      integrations: [
        { id: createId('int'), service: 'PostgreSQL 16', purpose: 'Banco relacional principal', envVars: 'DATABASE_URL, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB' },
        { id: createId('int'), service: 'Auth / Sessão', purpose: 'Assinatura de cookies/JWT', envVars: 'JWT_SECRET, APP_PORT, API_PORT' },
      ],
      adrs: [
        {
          id: createId('adr'),
          code: 'ADR-01',
          title: 'Fastify + Drizzle ORM + PostgreSQL 16 via Docker Compose',
          status: 'Aceita',
          context: 'O sistema precisa de integridade relacional, API rápida e ambiente 100% reproduzível.',
          decision: 'Adotar Fastify com Zod e Drizzle ORM sobre Postgres containerizado.',
          alternatives: 'NestJS + Prisma (mais pesado para MVP); SQLite (limitado para concorrência futura).',
          consequences: 'Tipagem ponta a ponta rápida e migrations explícitas em SQL.',
        },
      ],
      security: {
        dataSensitivity: 'Dados Pessoais (LGPD / PII)',
        lgpdNotes: 'Armazenar apenas dados necessários com exclusão lógica/definitiva e senhas hasheadas via Argon2.',
        accessRoles: [
          { id: createId('role'), role: 'Admin', permissions: 'Gestão total do workspace e usuários', isolationRule: 'Acesso restrito ao próprio tenant' },
          { id: createId('role'), role: 'Usuário', permissions: 'CRUD dos próprios registros', isolationRule: 'Sempre filtrar por userId da sessão JWT (anti-IDOR)' },
        ],
        selectedControlIds: [...FULLSTACK_SECURITY_IDS],
        threatNotes: 'Proteger rotas de login contra brute-force (rate limit) e validar 100% dos bodies com Zod.',
        secretsAndDockerPolicy: 'PostgreSQL exposto somente na rede interna do Docker Compose; JWT_SECRET obrigatório no boot.',
      },
    }),
  },
  {
    id: 'python-fastapi-pg-react',
    name: 'Python FastAPI + PostgreSQL + React (Docker)',
    tagline: 'Ideal para projetos com IA, dados, automação ou integrações Python + UI moderna em React.',
    tags: ['Python 3.12', 'FastAPI', 'Pydantic v2', 'PostgreSQL', 'React'],
    buildTrd: () => ({
      architecture: {
        pattern: 'Backend Python FastAPI (OpenAPI automático) + SPA React + PostgreSQL em Docker',
        summary:
          'API assíncrona em FastAPI com Pydantic v2 e SQLAlchemy 2.0/Alembic separada do frontend React, orquestrados por Docker Compose.',
        folderStructure: `backend/
  app/
    api/          # Routers FastAPI
    core/         # Config, segurança, logging
    models/       # SQLAlchemy models
    schemas/      # Pydantic v2 DTOs
    services/     # Lógica de domínio / IA
frontend/
  src/            # React + Vite + Tailwind
docker-compose.yml`,
        dataFlow: 'React UI -> REST JSON -> FastAPI Router (Pydantic) -> Service -> SQLAlchemy -> Postgres',
      },
      stack: {
        frontend: 'React 19 + TypeScript + Vite + Tailwind CSS',
        backend: 'Python 3.12 + FastAPI + Uvicorn + Pydantic v2',
        database: 'PostgreSQL 16 + SQLAlchemy 2.0 + Alembic',
        auth: 'OAuth2 Bearer JWT (PyJWT + passlib/bcrypt)',
        infrastructure: 'Docker Compose (frontend Nginx + backend Python + postgres)',
        testing: 'Pytest + httpx AsyncClient',
        observability: 'Logging estruturado + OpenAPI /docs + /health',
      },
      dependencies: [
        { id: createId('dep'), name: 'fastapi', category: 'Backend', version: '>=0.115', purpose: 'Framework web assíncrono com OpenAPI nativo' },
        { id: createId('dep'), name: 'sqlalchemy', category: 'Banco/ORM', version: '>=2.0', purpose: 'ORM tipado e queries assíncronas' },
        { id: createId('dep'), name: 'alembic', category: 'Banco/ORM', version: '>=1.14', purpose: 'Migrations versionadas de banco' },
        { id: createId('dep'), name: 'pydantic-settings', category: 'Qualidade', version: '>=2.6', purpose: 'Validação de .env e configurações' },
      ],
      avoidPackages: 'Evitar Flask síncrono legado para APIs async ou mistura de lógica SQL direto nas rotas.',
      dataModel: [
        { id: createId('ent'), entity: 'User', fields: 'id, email, full_name, hashed_password, is_active', relations: '1:N com Job' },
        { id: createId('ent'), entity: 'Job', fields: 'id, user_id, input_payload, result_json, status, created_at', relations: 'N:1 com User' },
      ],
      integrations: [
        { id: createId('int'), service: 'PostgreSQL', purpose: 'Persistência principal', envVars: 'DATABASE_URL, SECRET_KEY, CORS_ORIGINS' },
      ],
      adrs: [
        {
          id: createId('adr'),
          code: 'ADR-01',
          title: 'FastAPI + Pydantic v2 para backend orientado a dados/IA',
          status: 'Aceita',
          context: 'Ecossistema Python facilita integrações com LLMs, processamento de dados e automações.',
          decision: 'Usar FastAPI com documentação OpenAPI automática e frontend desacoplado.',
          alternatives: 'Django monolítico (templates mais rígidos para UI altamente interativa).',
          consequences: 'Contrato de API sempre documentado em /docs e fácil geração de tipos.',
        },
      ],
      security: {
        dataSensitivity: 'Dados Pessoais (LGPD / PII)',
        lgpdNotes: 'Mascarar campos pessoais em logs e exigir consentimento claro caso haja envio para LLMs externas.',
        accessRoles: [
          { id: createId('role'), role: 'Usuário autenticado', permissions: 'Criar e consultar próprios jobs', isolationRule: 'Validar job.user_id == current_user.id em toda rota' },
        ],
        selectedControlIds: [...FULLSTACK_SECURITY_IDS],
        threatNotes: 'Prevenir prompt injection / SSRF em payloads enviados a APIs externas e limitar tamanho de upload.',
        secretsAndDockerPolicy: 'Container Python non-root, `.env` fora da imagem e banco isolado na rede Docker.',
      },
    }),
  },
  {
    id: 'nextjs-supabase-saas',
    name: 'Next.js App Router + Supabase (Micro-SaaS)',
    tagline: 'Stack ágil para SaaS com Auth, Postgres gerenciado (RLS), Storage e Server Actions.',
    tags: ['Next.js 15', 'Supabase', 'Tailwind', 'Auth + RLS'],
    buildTrd: () => ({
      architecture: {
        pattern: 'Fullstack Next.js App Router + Supabase (Postgres, Auth, RLS, Storage)',
        summary:
          'Server Components para leitura rápida, Server Actions / Route Handlers para mutações validadas com Zod e segurança no nível da linha (RLS) no Supabase.',
        folderStructure: `src/
  app/            # App Router (rotas, layouts, API handlers)
  components/     # UI reutilizável
  lib/supabase/   # Clients server/browser + tipos gerados
  actions/        # Server Actions validadas com Zod
supabase/
  migrations/     # SQL versionado + políticas RLS`,
        dataFlow: 'RSC / Client -> Server Action (Zod) -> Supabase Client -> PostgreSQL com RLS',
      },
      stack: {
        frontend: 'Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS',
        backend: 'Next.js Server Actions + Route Handlers',
        database: 'Supabase PostgreSQL com Row Level Security (RLS)',
        auth: 'Supabase Auth (Email/Senha + OAuth Google/GitHub)',
        infrastructure: 'Docker standalone (`output: "standalone"`) ou Vercel + Supabase',
        testing: 'Vitest + Playwright E2E nos fluxos críticos',
        observability: 'Logs de erro estruturados + monitoramento Supabase',
      },
      dependencies: [
        { id: createId('dep'), name: 'next', category: 'Frontend', version: '^15.1.0', purpose: 'Framework React fullstack com SSR e App Router' },
        { id: createId('dep'), name: '@supabase/ssr', category: 'Banco/ORM', version: '^0.5.0', purpose: 'Sessão Auth segura em Server Components e middleware' },
        { id: createId('dep'), name: 'zod', category: 'Qualidade', version: '^3.24.0', purpose: 'Validação de formulários e Server Actions' },
        { id: createId('dep'), name: 'lucide-react', category: 'Frontend', version: '^0.469.0', purpose: 'Ícones de UI' },
      ],
      avoidPackages: 'Evitar expor SERVICE_ROLE_KEY no cliente ou desabilitar RLS em tabelas de usuário.',
      dataModel: [
        { id: createId('ent'), entity: 'profiles', fields: 'id (uuid fk auth.users), full_name, avatar_url, plan', relations: '1:N com projects' },
        { id: createId('ent'), entity: 'projects', fields: 'id, owner_id, title, status, created_at', relations: 'N:1 com profiles' },
      ],
      integrations: [
        { id: createId('int'), service: 'Supabase', purpose: 'Banco Postgres, Auth e Storage', envVars: 'NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY' },
      ],
      adrs: [
        {
          id: createId('adr'),
          code: 'ADR-01',
          title: 'Segurança multi-tenant via Supabase RLS em vez de filtros manuais apenas na API',
          status: 'Aceita',
          context: 'Dados de diferentes usuários compartilham o mesmo banco.',
          decision: 'Ativar RLS em 100% das tabelas públicas com políticas baseadas em `auth.uid()`.',
          alternatives: 'Backend customizado sem RLS (maior risco de vazamento por query esquecida).',
          consequences: 'Isolamento garantido na camada de banco; exige testar políticas nas migrations.',
        },
      ],
      security: {
        dataSensitivity: 'Dados Pessoais (LGPD / PII)',
        lgpdNotes: 'Ativar Row Level Security (RLS) em 100% das tabelas públicas e jamais expor SERVICE_ROLE_KEY no frontend.',
        accessRoles: [
          { id: createId('role'), role: 'Owner', permissions: 'CRUD completo dos próprios projetos', isolationRule: 'Política SQL RLS: owner_id = auth.uid()' },
        ],
        selectedControlIds: [...FULLSTACK_SECURITY_IDS],
        threatNotes: 'Validar sessão em toda Server Action com `supabase.auth.getUser()` (nunca confiar só em getSession).',
        secretsAndDockerPolicy: 'Apenas chaves `NEXT_PUBLIC_*` no cliente; segredos somente no ambiente server.',
      },
    }),
  },
  {
    id: 'automation-cli-worker-docker',
    name: 'Automação / Bot / Worker em Node + Docker',
    tagline: 'Serviço enxuto para agendamentos, webhooks, scraping ético ou bots com SQLite/Postgres.',
    tags: ['Node 22', 'TypeScript', 'Cron / Worker', 'Docker'],
    buildTrd: () => ({
      architecture: {
        pattern: 'Worker / CLI modular em TypeScript empacotado em Docker Alpine',
        summary:
          'Execução desacoplada por comandos ou agendador cron, com adapters para APIs externas, retry exponencial, idempotência e persistência local leve.',
        folderStructure: `src/
  config/         # Leitura e validação de env com Zod
  jobs/           # Tarefas agendadas e pipelines
  adapters/       # Clientes HTTP / APIs externas
  storage/        # Persistência de estado e deduplicação
  index.ts        # Entrypoint CLI / Scheduler
Dockerfile
docker-compose.yml`,
        dataFlow: 'Trigger (Cron/Webhook/CLI) -> Job -> Adapter externo -> Persistência idempotente -> Log/Notificação',
      },
      stack: {
        frontend: 'Não se aplica (interface CLI / logs estruturados)',
        backend: 'Node.js 22 + TypeScript (`tsx` / build `tsc`)',
        database: 'SQLite (`better-sqlite3`) em volume Docker persistente',
        auth: 'Tokens via variáveis de ambiente (.env)',
        infrastructure: 'Docker multi-stage com restart policy `unless-stopped`',
        testing: 'Vitest com mocks para adapters externos',
        observability: 'Pino logs estruturados + alerta de falha via webhook',
      },
      dependencies: [
        { id: createId('dep'), name: 'zod', category: 'Qualidade', version: '^3.24.0', purpose: 'Validação de env e respostas de APIs' },
        { id: createId('dep'), name: 'pino', category: 'Backend', version: '^9.5.0', purpose: 'Logging JSON rápido para Docker logs' },
        { id: createId('dep'), name: 'node-cron', category: 'Backend', version: '^3.0.3', purpose: 'Agendamento de rotinas recorrentes' },
      ],
      avoidPackages: 'Evitar bibliotecas sem manutenção ou credenciais fixas no código.',
      dataModel: [
        { id: createId('ent'), entity: 'ExecutionLog', fields: 'id, jobName, status, startedAt, finishedAt, errorMessage', relations: 'Histórico de execuções' },
      ],
      integrations: [
        { id: createId('int'), service: 'Webhook / Notificação', purpose: 'Enviar alertas de conclusão ou erro', envVars: 'WEBHOOK_URL, CRON_SCHEDULE, TZ' },
      ],
      adrs: [
        {
          id: createId('adr'),
          code: 'ADR-01',
          title: 'Execução idempotente com registro de estado em volume Docker',
          status: 'Aceita',
          context: 'Containers podem reiniciar e tarefas agendadas não devem duplicar efeitos colaterais.',
          decision: 'Registrar chave de idempotência antes de concluir cada job.',
          alternatives: 'Execução stateless (risco de reprocessamento duplicado).',
          consequences: 'Reexecuções seguras e auditoria clara via tabela ExecutionLog.',
        },
      ],
      security: {
        dataSensitivity: 'Dados Pessoais (LGPD / PII)',
        lgpdNotes: 'Não persistir payloads sensíveis em texto plano nos logs de execução.',
        accessRoles: [],
        selectedControlIds: ['input-validation-zod', 'secrets-management', 'docker-non-root', 'supply-chain-audit', 'audit-logs-no-pii'],
        threatNotes: 'Validar assinaturas HMAC em webhooks recebidos e aplicar timeouts em chamadas externas.',
        secretsAndDockerPolicy: 'Tokens injetados exclusivamente via variáveis de ambiente e volume SQLite com permissão restrita.',
      },
    }),
  },
]
