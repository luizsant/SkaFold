import { SecurityData } from '../types/project'

export interface SecurityControl {
  id: string
  category: 'OWASP' | 'Auth & Acesso' | 'Infra & Docker' | 'Dados & Logs'
  title: string
  summary: string
  promptDirective: string
}

export const SECURITY_CONTROLS: SecurityControl[] = [
  {
    id: 'input-validation-zod',
    category: 'OWASP',
    title: 'Validação estrita na borda (Schema)',
    summary: 'Validar 100% dos inputs de API, formulários e imports JSON com schema tipado (Zod/Pydantic).',
    promptDirective: 'Valide todos os payloads, parâmetros e arquivos importados com schema estrito (Zod/Pydantic), rejeitando campos inesperados.',
  },
  {
    id: 'sqli-xss-protection',
    category: 'OWASP',
    title: 'Proteção anti-SQLi e anti-XSS',
    summary: 'Queries sempre parametrizadas via ORM/prepared statements e zero HTML não sanitizado.',
    promptDirective: 'Use exclusivamente queries parametrizadas/ORM (nunca concatene SQL) e evite `dangerouslySetInnerHTML` ou HTML sem sanitização.',
  },
  {
    id: 'idor-access-control',
    category: 'Auth & Acesso',
    title: 'Trava contra IDOR & Menor Privilégio',
    summary: 'Checar autorização e propriedade do recurso (ownership/RLS) em toda leitura e escrita.',
    promptDirective: 'Em toda rota protegida, valide que o usuário autenticado tem permissão e é dono do recurso solicitado (prevenção de IDOR / RLS).',
  },
  {
    id: 'auth-session-hardening',
    category: 'Auth & Acesso',
    title: 'Senhas & Sessões Blindadas',
    summary: 'Hash forte (Argon2/bcrypt), cookies HttpOnly + Secure + SameSite e expiração curta.',
    promptDirective: 'Armazene senhas apenas com Argon2id ou bcrypt; use sessões/JWT em cookies `HttpOnly`, `Secure` e `SameSite=Lax/Strict` com expiração definida.',
  },
  {
    id: 'rate-limit-cors',
    category: 'OWASP',
    title: 'Rate Limiting, CORS Restrito & CSRF',
    summary: 'Limitar tentativas em endpoints críticos e permitir apenas origens explicitamente configuradas.',
    promptDirective: 'Aplique rate limiting em login/APIs públicas, restrinja CORS às origens permitidas via `.env` e proteja mutações contra CSRF.',
  },
  {
    id: 'security-headers',
    category: 'Infra & Docker',
    title: 'Headers HTTP de Segurança',
    summary: 'Configurar CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy e HSTS.',
    promptDirective: 'Configure headers de segurança no servidor/Nginx (`X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, `CSP` e `server_tokens off`).',
  },
  {
    id: 'secrets-management',
    category: 'Dados & Logs',
    title: 'Zero Segredos no Repositório',
    summary: 'Segredos somente via variáveis de ambiente (.env no .gitignore) com validação no boot.',
    promptDirective: 'Nunca hardcode chaves, senhas ou tokens; valide variáveis obrigatórias na inicialização e forneça apenas `.env.example` sem valores reais.',
  },
  {
    id: 'docker-non-root',
    category: 'Infra & Docker',
    title: 'Docker Hardening (Multi-stage & Non-root)',
    summary: 'Imagens Alpine mínimas, build multi-stage, portas mínimas e execução sem privilégios extras.',
    promptDirective: 'Use Docker multi-stage com imagens enxutas, `.dockerignore` rigoroso, exponha apenas portas necessárias e evite privilégios desnecessários no container.',
  },
  {
    id: 'supply-chain-audit',
    category: 'Infra & Docker',
    title: 'Supply Chain & Dependências Auditadas',
    summary: 'Lockfile travado, somente pacotes aprovados no TRD e auditoria de vulnerabilidades.',
    promptDirective: 'Instale somente dependências aprovadas no TRD, mantenha o lockfile versionado e valide vulnerabilidades conhecidas (`npm audit` / `pip-audit`).',
  },
  {
    id: 'audit-logs-no-pii',
    category: 'Dados & Logs',
    title: 'Logs Seguros & Trilha de Auditoria',
    summary: 'Nunca logar senhas, tokens ou dados sensíveis; registrar auditoria em ações críticas.',
    promptDirective: 'Nunca grave senhas, tokens, cookies ou PII em logs; registre logs estruturados de eventos críticos (login, alteração de permissão, exclusão).',
  },
]

export const LOCAL_FIRST_SECURITY_IDS = [
  'input-validation-zod',
  'sqli-xss-protection',
  'security-headers',
  'secrets-management',
  'docker-non-root',
  'supply-chain-audit',
]

export const FULLSTACK_SECURITY_IDS = SECURITY_CONTROLS.map((c) => c.id)

export function getSafeSecurity(sec?: SecurityData): SecurityData {
  return {
    dataSensitivity: sec?.dataSensitivity ?? 'Públicos / Locais',
    lgpdNotes: sec?.lgpdNotes ?? '',
    accessRoles: sec?.accessRoles ?? [],
    selectedControlIds: sec?.selectedControlIds ?? [],
    threatNotes: sec?.threatNotes ?? '',
    secretsAndDockerPolicy: sec?.secretsAndDockerPolicy ?? '',
  }
}
