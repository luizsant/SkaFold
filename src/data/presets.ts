import { SkaFoldProject } from '../types/project'
import { FULLSTACK_SECURITY_IDS, LOCAL_FIRST_SECURITY_IDS } from './securityControls'
import { captureSnapshot } from '../utils/checkpointDiff'

export function createId(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || 'meu-projeto'
  )
}

export function createEmptyProject(name = 'novo-projeto'): SkaFoldProject {
  const now = new Date().toISOString()
  return {
    id: createId('proj'),
    name,
    slug: slugify(name),
    summary: '',
    createdAt: now,
    updatedAt: now,
    skafoldVersion: 'v1.0.0',
    docsMeta: {
      brd: { status: 'rascunho', version: '0.1', updatedAt: now },
      prd: { status: 'rascunho', version: '0.1', updatedAt: now },
      constituicao: { status: 'rascunho', version: '0.1', updatedAt: now },
      trd: { status: 'rascunho', version: '0.1', updatedAt: now },
      design: { status: 'pendente', version: '0.1', updatedAt: now },
    },
    brd: {
      problem: {
        description: '',
        affectedPeople: '',
        currentWorkaround: '',
      },
      objectives: [
        {
          id: createId('obj'),
          goal: '',
          metric: '',
          target: '',
          priority: 'Alta',
        },
      ],
      stakeholders: [],
      scope: {
        inScope: [],
        outOfScope: [],
      },
      constraints: {
        timeline: '',
        budget: '',
        team: '',
        mandatoryRules: '',
        hardLimits: '',
      },
      assumptions: [],
      risks: [],
    },
    prd: {
      vision: {
        oneLiner: '',
        valueProposition: '',
        targetAudience: '',
      },
      journeys: [],
      requirements: [],
      features: [],
      nonFunctional: {
        performance: '',
        security: '',
        accessibility: '',
        availability: '',
        compatibility: '',
      },
      metrics: [],
    },
    constituicao: {
      principles: [],
      businessRules: [],
      codingStandards: {
        languageStyle: '',
        folderConventions: '',
        namingRules: '',
        testingPolicy: '',
        gitWorkflow: '',
      },
      aiBoundaries: {
        allowedAutonomously: [
          'Criar e editar arquivos previstos na arquitetura do TRD',
          'Rodar lint, typecheck, build e testes automatizados',
        ],
        requiresConfirmation: [
          'Adicionar novas dependências externas fora da lista aprovada no TRD',
          'Alterar o modelo de dados ou remover funcionalidades existentes',
        ],
        strictlyForbidden: [
          'Hardcodar chaves, tokens ou credenciais no repositório',
          'Inventar APIs, endpoints ou requisitos fora do PRD',
        ],
      },
      definitionOfDone: [
        'Build de produção sem erros de tipagem ou lint',
        'Todos os critérios de aceite dos requisitos entregues validados',
        'Ambiente Docker testado e subindo sem intervenções manuais',
      ],
    },
    trd: {
      architecture: {
        pattern: '',
        summary: '',
        folderStructure: '',
        dataFlow: '',
      },
      stack: {
        frontend: '',
        backend: '',
        database: '',
        auth: '',
        infrastructure: '',
        testing: '',
        observability: '',
      },
      dependencies: [],
      avoidPackages: '',
      dataModel: [],
      integrations: [],
      adrs: [],
      security: {
        dataSensitivity: 'Públicos / Locais',
        lgpdNotes: '',
        accessRoles: [],
        selectedControlIds: ['input-validation-zod', 'secrets-management', 'docker-non-root'],
        threatNotes: '',
        secretsAndDockerPolicy: '',
      },
    },
    design: {
      letAgentDecide: false,
      identity: {
        visualTone: '',
        references: '',
        themeSupport: 'Automático (Claro/Escuro)',
        brandVoice: '',
      },
      logo: {
        brandName: name,
        tagline: '',
        concept: '',
        style: 'gradient_badge',
        shape: 'rounded_square',
        symbol: 'layers',
        backgroundColor: '#8b5cf6',
        accentColor: '#f97316',
        includeWordmark: true,
        usageNotes:
          'Aplicar em public/logo.svg (header/sidebar) e public/favicon.svg (aba do navegador), preservando contraste em tema claro e escuro.',
      },
      tokens: {
        primaryColor: '#8b5cf6',
        accentColor: '#f97316',
        surfaceStyle: 'Obsidian violeta profundo (#0c0a14 / #141122) com acentos em roxo, laranja e verde esmeralda',
        headingFont: 'Plus Jakarta Sans',
        bodyFont: 'Inter',
        borderRadius: '14px (cantos suaves)',
      },
      layout: {
        navigationPattern: '',
        keyScreens: [],
        responsiveness: 'Desktop-first com adaptação fluida para mobile (>= 360px)',
      },
      componentsAndUx: {
        keyComponents: '',
        microinteractions: '',
        accessibilityNotes: 'Contraste mínimo WCAG AA, foco visível e atalhos básicos de teclado',
      },
    },
    construcao: {
      targetAgent: 'Antigravity',
      executionMode: 'master_prompt',
      selectedSkillIds: [
        'spec-driven-architect',
        'frontend-ui-craft',
        'docker-container-ops',
        'qa-automated-testing',
        'vibe-coding-hygiene',
      ],
      customSkills: [],
      extraInstructions: '',
    },
    corrections: [],
    checkpoints: [],
    lastMaintenanceAt: null,
    lastBackupAt: null,
  }
}

export function createKanbanExampleProject(): SkaFoldProject {
  const now = new Date().toISOString()
  const project: SkaFoldProject = {
    id: createId('proj'),
    name: 'sprintflow-studio',
    slug: 'sprintflow-studio',
    summary: 'Painel enxuto de sprints e entregas para freelancers controlarem demandas por cliente sem estourar prazos.',
    createdAt: now,
    updatedAt: now,
    skafoldVersion: 'v1.0.0',
    docsMeta: {
      brd: { status: 'aprovado', version: '1.0', updatedAt: now },
      prd: { status: 'aprovado', version: '1.0', updatedAt: now },
      constituicao: { status: 'aprovado', version: '1.0', updatedAt: now },
      trd: { status: 'aprovado', version: '1.0', updatedAt: now },
      design: { status: 'aprovado', version: '1.0', updatedAt: now },
    },
    brd: {
      problem: {
        description:
          'Quando conduzo 4 ou 5 freelas em paralelo, demandas de clientes ficam espalhadas entre e-mails, mensagens e arquivos soltos. Sem um limite claro de carga semanal, aceito tarefas além da capacidade e descubro atrasos só na véspera da entrega.',
        affectedPeople:
          'Desenvolvedores e designers independentes que acumulam gestão e execução, além de clientes que precisam de previsibilidade.',
        currentWorkaround:
          'Anoto prazos num documento de texto solto e reviso mensagens antigas toda segunda-feira para tentar lembrar o que ficou pendente.',
      },
      objectives: [
        {
          id: createId('obj'),
          goal: 'Consolidar todas as entregas ativas por cliente em uma visão única',
          metric: 'Tempo gasto toda segunda-feira para montar o plano da semana',
          target: 'reduzir de 40 minutos para menos de 3 minutos',
          priority: 'Alta',
        },
        {
          id: createId('obj'),
          goal: 'Impedir sobrecarga operacional durante a semana',
          metric: 'Quantidade de entregas simultâneas na coluna Em Execução',
          target: 'teto configurável de 3 entregas ativas',
          priority: 'Alta',
        },
        {
          id: createId('obj'),
          goal: 'Sinalizar demandas sem atualização antes que estourem o prazo',
          metric: 'Entregas travadas há mais de 5 dias sem alerta',
          target: '0 entregas silenciosamente atrasadas',
          priority: 'Média',
        },
      ],
      stakeholders: [
        {
          id: createId('stk'),
          name: 'Freelancer / Consultor Solo',
          role: 'Operador diário e decisor',
          need: 'Bater o olho de manhã e saber exatamente o que atacar primeiro.',
          influence: 'Alta',
        },
        {
          id: createId('stk'),
          name: 'Clientes contratantes',
          role: 'Beneficiários indiretos',
          need: 'Receber atualizações previsíveis e entregas dentro da data combinada.',
          influence: 'Média',
        },
      ],
      scope: {
        inScope: [
          'Quadro visual por estágio (Backlog, Em Execução, Aguardando Cliente, Entregue)',
          'Cadastro rápido de entregas com cliente, prazo, prioridade e estimativa de horas',
          'Alerta automático de limite de carga (WIP) e destaque para prazos próximos ou estagnados',
          'Resumo semanal copiável em Markdown para enviar status ao cliente',
          'Armazenamento local + backup/restauração em JSON',
        ],
        outOfScope: [
          'Portal autenticado para clientes externos ou chat em tempo real',
          'Emissão de boletos, notas fiscais ou faturamento recorrente na v1',
          'Aplicativo mobile nativo iOS/Android',
        ],
      },
      constraints: {
        timeline: 'MVP rodando em 1 fim de semana',
        budget: 'Infraestrutura gratuita (container Docker local)',
        team: '1 dev construindo em Vibe Coding guiado por especificações',
        mandatoryRules: 'Operar 100% localmente sem exigir login ou nuvem paga',
        hardLimits: 'Bundle leve, carregamento rápido e dados exportáveis em formato aberto',
      },
      assumptions: [
        {
          id: createId('ass'),
          statement: 'A primeira versão atenderá um único profissional por instância.',
          validationPlan: 'Validar uso diário em desktop e navegador mobile durante 1 semana.',
        },
      ],
      risks: [
        {
          id: createId('rsk'),
          risk: 'Limpeza de dados do navegador apagar o histórico de entregas.',
          impact: 'Alta',
          mitigation: 'Exibir data do último backup e botão de exportação JSON em destaque no topo.',
        },
        {
          id: createId('rsk'),
          risk: 'Movimentação por arraste ficar desconfortável em telas touch.',
          impact: 'Média',
          mitigation: 'Disponibilizar seletor rápido de estágio dentro do próprio cartão.',
        },
      ],
    },
    prd: {
      vision: {
        oneLiner: 'Central visual de sprints pessoais que protege freelancers contra sobrecarga e atrasos.',
        valueProposition:
          'Une quadro enxuto, controle de capacidade semanal e gerador de resumo de status em um app local-first rodando em Docker.',
        targetAudience: 'Desenvolvedores, designers e consultores independentes com múltiplos clientes.',
      },
      journeys: [
        {
          id: createId('jrn'),
          actor: 'Freelancer',
          title: 'Registrar nova demanda de cliente',
          steps: '1. Clica em "+ Nova entrega" → 2. Informa título, cliente, prazo e prioridade → 3. Salva no Backlog.',
          expectedOutcome: 'Entrega aparece imediatamente no quadro e permanece salva após recarregar.',
        },
        {
          id: createId('jrn'),
          actor: 'Freelancer',
          title: 'Gerar status semanal para cliente',
          steps: '1. Filtra pelo cliente desejado → 2. Clica em "Copiar resumo" → 3. Cola o Markdown pronto no e-mail ou WhatsApp.',
          expectedOutcome: 'Resumo organizado em Concluído, Em Execução e Aguardando Cliente copiado em 1 clique.',
        },
      ],
      requirements: [
        {
          id: createId('rf'),
          code: 'RF-01',
          title: 'CRUD completo de entregas por cliente',
          description: 'Criar, editar, filtrar e remover entregas contendo título, cliente, prazo, prioridade, horas estimadas e notas.',
          priority: 'Must',
          acceptanceCriteria: 'Qualquer criação ou edição atualiza a interface imediatamente e persiste após reload.',
          status: 'pendente',
        },
        {
          id: createId('rf'),
          code: 'RF-02',
          title: 'Transição fluida entre estágios',
          description: 'Mover entregas entre colunas via drag-and-drop e via menu rápido acessível por teclado/mobile.',
          priority: 'Must',
          acceptanceCriteria: 'Ao trocar de estágio, os contadores e a data da última movimentação são atualizados.',
          status: 'pendente',
        },
        {
          id: createId('rf'),
          code: 'RF-03',
          title: 'Guarda de capacidade (WIP) e radar de prazo',
          description: 'Destacar quando "Em Execução" ultrapassa o limite configurado e sinalizar entregas paradas há >5 dias ou com prazo <= 48h.',
          priority: 'Must',
          acceptanceCriteria: 'Coluna acima do limite exibe selo de alerta laranja; entregas paradas/urgentes exibem tag visual clara.',
          status: 'pendente',
        },
        {
          id: createId('rf'),
          code: 'RF-04',
          title: 'Resumo de status em Markdown e backup JSON',
          description: 'Gerar relatório copiável filtrado por cliente e exportar/importar todo o estado em JSON validado.',
          priority: 'Should',
          acceptanceCriteria: 'Importar um JSON válido restaura todas as colunas e entregas rejeitando arquivos corrompidos.',
          status: 'pendente',
        },
      ],
      features: [
        {
          id: createId('feat'),
          code: 'F-01',
          name: 'Quadro de Sprints + Persistência Local',
          release: 'MVP',
          linkedRfCodes: 'RF-01, RF-02',
          description: 'Colunas configuráveis, CRUD de entregas, drag-and-drop e persistência automática.',
          status: 'pendente',
        },
        {
          id: createId('feat'),
          code: 'F-02',
          name: 'Controle de Capacidade & Alertas de Prazo',
          release: 'MVP',
          linkedRfCodes: 'RF-03',
          description: 'Limite WIP ajustável e sinalização visual de prazos críticos e tarefas estagnadas.',
          status: 'pendente',
        },
        {
          id: createId('feat'),
          code: 'F-03',
          name: 'Relatório de Cliente & Backup Portátil',
          release: 'MVP',
          linkedRfCodes: 'RF-04',
          description: 'Exportador de resumo semanal em Markdown e backup/restauração JSON.',
          status: 'pendente',
        },
      ],
      nonFunctional: {
        performance: 'Interações locais em < 50ms; carregamento inicial < 1.2s.',
        security: 'Escaping contra XSS em campos livres e validação de schema Zod na importação JSON.',
        accessibility: 'Suporte a navegação por teclado, foco visível e contraste WCAG AA.',
        availability: 'Operação 100% offline após primeiro carregamento.',
        compatibility: 'Chrome, Firefox, Edge e Safari em desktop e mobile.',
      },
      metrics: [
        {
          id: createId('met'),
          name: 'Tempo de planejamento semanal',
          formula: 'Minutos para revisar prioridades da semana',
          target: '< 3 minutos',
        },
        {
          id: createId('met'),
          name: 'Pontualidade das entregas',
          formula: '% de entregas concluídas até a data combinada',
          target: '>= 95%',
        },
      ],
    },
    constituicao: {
      principles: [
        {
          id: createId('pri'),
          title: 'Foco radical na próxima entrega',
          description: 'A interface deve eliminar ruído visual e destacar imediatamente prazos críticos e gargalos.',
        },
        {
          id: createId('pri'),
          title: 'Soberania total dos dados',
          description: 'Nenhum dado sai da máquina do usuário; backup e restauração em JSON aberto sempre disponíveis.',
        },
      ],
      businessRules: [
        {
          id: createId('rn'),
          code: 'RN-01',
          rule: 'A coluna "Em Execução" inicia com limite WIP de 3 entregas; ultrapassar gera aviso visual sem bloquear o fluxo.',
          edgeCase: 'O usuário pode configurar o limite entre 0 (sem limite) e 15 por coluna.',
        },
        {
          id: createId('rn'),
          code: 'RN-02',
          rule: 'Toda troca de coluna atualiza `movedAt`; entregas em "Entregue" não disparam alertas de atraso.',
          edgeCase: 'Entregas sem prazo definido nunca exibem selo de vencimento.',
        },
      ],
      codingStandards: {
        languageStyle: 'TypeScript strict (`strict: true`), React funcional sem `any`.',
        folderConventions: 'Módulos isolados em `src/types`, `src/hooks`, `src/utils`, `src/components`.',
        namingRules: 'Componentes PascalCase, hooks `use*`, funções e variáveis camelCase.',
        testingPolicy: 'Testes unitários nas regras de WIP, prazos e validação de importação JSON.',
        gitWorkflow: 'Conventional Commits (`feat:`, `fix:`, `chore:`).',
      },
      aiBoundaries: {
        allowedAutonomously: [
          'Criar estrutura de pastas, componentes, hooks e estilos previstos no TRD',
          'Incluir dados iniciais demonstrativos opcionais com botão para limpar',
          'Validar build TypeScript, testes e Dockerfile',
        ],
        requiresConfirmation: [
          'Adicionar bibliotecas fora da tabela aprovada no TRD',
          'Alterar colunas padrão ou remover exportação JSON',
        ],
        strictlyForbidden: [
          'Criar autenticação ou backend não solicitados na v1',
          'Deixar botões sem ação real ou dados mockados sem persistência',
        ],
      },
      definitionOfDone: [
        'Build limpo sem erros em `tsc -b && npm run build`',
        'Todos os RFs do MVP (RF-01 a RF-04) testados ponta a ponta',
        'Container Docker subindo limpo na porta configurada',
      ],
    },
    trd: {
      architecture: {
        pattern: 'SPA Local-First em React + TypeScript servida via Nginx Alpine em Docker',
        summary: 'Estado reativo centralizado com persistência automática em localStorage e camada pura para regras de WIP, relatórios Markdown e validação JSON.',
        folderStructure: `src/
  types/        # Interfaces de Delivery, Stage, Client
  hooks/        # Estado + persistência localStorage
  utils/        # Regras de WIP, prazos, relatório MD e validação Zod
  components/   # Board, StageColumn, DeliveryCard, ReportModal, Header
Dockerfile
docker-compose.yml
nginx.conf`,
        dataFlow: 'Ação na UI -> Hook de estado -> Atualiza React -> Persistência automática no localStorage.',
      },
      stack: {
        frontend: 'React 19 + TypeScript + Vite + Tailwind CSS v4',
        backend: 'Não se aplica na v1 (arquitetura Local-First no navegador)',
        database: 'localStorage + exportação/importação JSON versionada',
        auth: 'Não se aplica (uso local individual)',
        infrastructure: 'Docker multi-stage (Node 22 Alpine build -> Nginx 1.27 Alpine)',
        testing: 'Vitest para regras puras + `tsc -b`',
        observability: 'Logs limpos + alertas amigáveis na interface',
      },
      dependencies: [
        { id: createId('dep'), name: 'react / react-dom', category: 'Frontend', version: '^19.0.0', purpose: 'Interface reativa componentizada' },
        { id: createId('dep'), name: 'tailwindcss', category: 'Frontend', version: '^4.0.0', purpose: 'Design tokens e layout responsivo' },
        { id: createId('dep'), name: 'lucide-react', category: 'Frontend', version: '^0.469.0', purpose: 'Ícones vetoriais leves' },
        { id: createId('dep'), name: 'zod', category: 'Qualidade', version: '^3.24.0', purpose: 'Validação estrita na importação JSON' },
      ],
      avoidPackages: 'Evitar Redux, Moment.js, jQuery ou suites pesadas de componentes (MUI/AntD).',
      dataModel: [
        {
          id: createId('ent'),
          entity: 'Stage',
          fields: 'id, title, order, wipLimit, isDoneStage',
          relations: '1:N com Delivery',
        },
        {
          id: createId('ent'),
          entity: 'Delivery',
          fields: 'id, stageId, clientName, title, notes, priority, estimatedHours, dueDate, createdAt, movedAt',
          relations: 'N:1 com Stage',
        },
      ],
      integrations: [
        {
          id: createId('int'),
          service: 'Docker / Nginx',
          purpose: 'Servir SPA com compressão gzip e fallback de rotas',
          envVars: 'SPRINTFLOW_PORT=3400',
        },
      ],
      adrs: [
        {
          id: createId('adr'),
          code: 'ADR-01',
          title: 'Persistência Local-First com Backup JSON validado na v1',
          status: 'Aceita',
          context: 'O projeto exige custo zero de infraestrutura, uso offline imediato e entrega rápida.',
          decision: 'Persistir o quadro em localStorage com exportação/importação validada via Zod.',
          alternatives: 'Backend Node + Postgres (adiado para v2 caso surja trabalho em equipe).',
          consequences: 'Zero latência e deploy instantâneo; requer botão visível de backup JSON.',
        },
      ],
      security: {
        dataSensitivity: 'Públicos / Locais',
        lgpdNotes: 'Dados de entregas ficam exclusivamente no navegador local, sem envio para terceiros.',
        accessRoles: [],
        selectedControlIds: [...LOCAL_FIRST_SECURITY_IDS],
        threatNotes: 'Validar schema Zod ao importar JSON para evitar arquivos corrompidos ou injeção XSS.',
        secretsAndDockerPolicy: 'Nginx Alpine com headers de segurança (`nosniff`, `X-Frame-Options`, `server_tokens off`).',
      },
    },
    design: {
      letAgentDecide: false,
      identity: {
        visualTone: 'Minimalista premium escuro com acentos roxo, laranja e verde esmeralda',
        references: 'Linear, Raycast, Stripe',
        themeSupport: 'Automático (Claro/Escuro)',
        brandVoice: 'Objetiva, moderna e em Português do Brasil claro.',
      },
      logo: {
        brandName: 'SprintFlow',
        tagline: 'Sprints & entregas sem atraso',
        concept: 'Camadas ágeis com gradiente violeta-laranja evocando fluxo contínuo e controle de carga WIP.',
        style: 'gradient_badge',
        shape: 'rounded_square',
        symbol: 'layers',
        backgroundColor: '#8b5cf6',
        accentColor: '#f97316',
        includeWordmark: true,
        usageNotes: 'Usar lockup horizontal no header desktop, ícone isolado no mobile e public/favicon.svg.',
      },
      tokens: {
        primaryColor: '#8b5cf6',
        accentColor: '#f97316',
        surfaceStyle: 'Obsidian violeta profundo (#0c0a14 / #141122) com brilho roxo/laranja e sinais de status em verde esmeralda',
        headingFont: 'Plus Jakarta Sans',
        bodyFont: 'Inter',
        borderRadius: '14px para cards e colunas, 999px para badges/pills',
      },
      layout: {
        navigationPattern: 'Barra superior enxuta com filtro por cliente, botão + Nova Entrega, Relatório MD, Backup e tema',
        keyScreens: [
          'Quadro principal com 4 estágios lado a lado e medidores de WIP',
          'Modal de cadastro/edição de entrega com estimativa de horas e prazo',
          'Modal de preview/cópia do relatório semanal por cliente',
        ],
        responsiveness: 'Colunas com rolagem horizontal fluida em telas menores e controles táteis confortáveis.',
      },
      componentsAndUx: {
        keyComponents: 'StageHeader com indicador de carga, DeliveryCard com badge de cliente/prazo, ReportModal, Toast',
        microinteractions: 'Elevação suave ao arrastar, realce na coluna destino e feedback imediato ao copiar relatório',
        accessibilityNotes: 'Contraste AA, foco de teclado nítido e troca de estágio sem depender exclusivamente de drag-and-drop.',
      },
    },
    construcao: {
      targetAgent: 'Antigravity',
      executionMode: 'master_prompt',
      selectedSkillIds: [
        'spec-driven-architect',
        'frontend-ui-craft',
        'docker-container-ops',
        'qa-automated-testing',
        'vibe-coding-hygiene',
      ],
      customSkills: [
        {
          id: createId('csk'),
          slug: 'sprint-capacity-guard',
          name: 'Guarda de Capacidade Semanal',
          trigger: 'Ao implementar colunas, limites de carga e alertas de prazo.',
          instructions: 'Destaque imediatamente excesso de WIP e prazos em <= 48h sem exigir cliques extras.',
        },
      ],
      extraInstructions: 'Inclua 4 entregas demonstrativas no primeiro carregamento com opção rápida para limpar tudo.',
    },
    corrections: [],
    checkpoints: [],
    lastMaintenanceAt: now,
    lastBackupAt: now,
  }
  project.checkpoints.push({
    id: createId('chk'),
    label: 'Spec v1.0 validada',
    notes: 'Todas as 5 especificações aprovadas e prontas para gerar o Prompt Inicial Mestre.',
    createdAt: now,
    snapshotSummary: '5/5 specs aprovadas · 4 RFs · 3 features · 1 ADR · Score 100/100',
    snapshot: captureSnapshot(project),
  })
  return project
}

export function createSaasCrmPreset(): SkaFoldProject {
  const base = createEmptyProject('pulse-crm-ia')
  const now = new Date().toISOString()
  base.summary = 'Micro-CRM full-stack em Docker para pequenos times comerciais com agenda automática de follow-ups.'
  base.docsMeta = {
    brd: { status: 'aprovado', version: '1.0', updatedAt: now },
    prd: { status: 'aprovado', version: '1.0', updatedAt: now },
    constituicao: { status: 'rascunho', version: '0.2', updatedAt: now },
    trd: { status: 'rascunho', version: '0.2', updatedAt: now },
    design: { status: 'pendente', version: '0.1', updatedAt: now },
  }
  base.brd.problem = {
    description:
      'Contatos comerciais que chegam pelo formulário do site e redes sociais ficam espalhados em planilhas; quase 30% ficam sem retorno após a primeira conversa.',
    affectedPeople: 'Sócios e 2 executivos comerciais que perdem contratos por esquecer follow-ups.',
    currentWorkaround: 'Planilha compartilhada atualizada manualmente só no final da semana.',
  }
  base.brd.objectives = [
    {
      id: createId('obj'),
      goal: 'Garantir retorno em até 24h para todo lead qualificado',
      metric: '% de leads com primeiro contato registrado em < 24h',
      target: '95% dos leads',
      priority: 'Alta',
    },
    {
      id: createId('obj'),
      goal: 'Aumentar conversão de propostas enviadas',
      metric: 'Taxa de fechamento mensal',
      target: 'subir de 12% para 20% em 90 dias',
      priority: 'Alta',
    },
  ]
  base.brd.scope = {
    inScope: ['Funil visual de oportunidades', 'Cadastro de contatos e histórico de interações', 'Lembretes de follow-up vencidos', 'Docker Compose com API + PostgreSQL'],
    outOfScope: ['Integração oficial paga de WhatsApp Business API na v1', 'Emissão de nota fiscal ou ERP'],
  }
  base.prd.vision = {
    oneLiner: 'Micro-CRM enxuto focado em nunca deixar um lead sem follow-up.',
    valueProposition: 'Em poucos segundos o vendedor enxerga quem precisa de resposta hoje, com histórico consolidado.',
    targetAudience: 'Pequenas agências, consultorias e times comerciais de 1 a 10 pessoas.',
  }
  base.prd.requirements = [
    {
      id: createId('rf'),
      code: 'RF-01',
      title: 'Pipeline de oportunidades por estágio',
      description: 'Visualizar e mover negócios entre Novo Lead, Qualificado, Proposta, Negociação e Ganho/Perdido.',
      priority: 'Must',
      acceptanceCriteria: 'Total financeiro por estágio recalculado automaticamente ao mover cards.',
      status: 'pendente',
    },
    {
      id: createId('rf'),
      code: 'RF-02',
      title: 'Linha do tempo e lembretes de follow-up',
      description: 'Registrar notas de ligação/e-mail e agendar próxima data de contato com destaque para atrasados.',
      priority: 'Must',
      acceptanceCriteria: 'Painel "Para Hoje" lista todos os follow-ups vencidos ou do dia.',
      status: 'pendente',
    },
  ]
  base.prd.features = [
    {
      id: createId('feat'),
      code: 'F-01',
      name: 'Funil Comercial + API Postgres',
      release: 'MVP',
      linkedRfCodes: 'RF-01',
      description: 'CRUD completo de deals com persistência relacional em PostgreSQL.',
      status: 'pendente',
    },
    {
      id: createId('feat'),
      code: 'F-02',
      name: 'Central de Follow-ups do Dia',
      release: 'MVP',
      linkedRfCodes: 'RF-02',
      description: 'Agenda diária automática de retornos pendentes.',
      status: 'pendente',
    },
  ]
  base.trd.architecture.pattern = 'Monorepo SPA React + API REST Fastify/Node + PostgreSQL em Docker Compose'
  base.trd.stack = {
    frontend: 'React + TypeScript + Vite + Tailwind CSS',
    backend: 'Node.js 22 + Fastify + Zod',
    database: 'PostgreSQL 16 + Drizzle ORM',
    auth: 'JWT em cookie HttpOnly com senha hash Argon2',
    infrastructure: 'Docker Compose (web + api + db com volume persistente)',
    testing: 'Vitest + Supertest',
    observability: 'Pino JSON logs + endpoint /health',
  }
  base.trd.dependencies = [
    { id: createId('dep'), name: 'fastify', category: 'Backend', version: '^5.0.0', purpose: 'Servidor HTTP rápido e tipado' },
    { id: createId('dep'), name: 'drizzle-orm', category: 'Banco/ORM', version: '^0.38.0', purpose: 'Queries SQL type-safe e migrations' },
    { id: createId('dep'), name: 'zod', category: 'Qualidade', version: '^3.24.0', purpose: 'Validação de contratos de entrada/saída' },
  ]
  base.trd.security = {
    dataSensitivity: 'Dados Pessoais (LGPD / PII)',
    lgpdNotes: 'Armazenar apenas contatos comerciais essenciais, com exclusão sob solicitação (LGPD) e sem vazar e-mails/telefones nos logs.',
    accessRoles: [
      { id: createId('role'), role: 'Admin Comercial', permissions: 'Ver todos os negócios, gerenciar usuários e exportar relatórios', isolationRule: 'Escopo restrito à própria organização' },
      { id: createId('role'), role: 'Vendedor', permissions: 'Gerenciar seus próprios leads e follow-ups', isolationRule: 'Validar deal.ownerId == session.userId em toda mutação (anti-IDOR)' },
    ],
    selectedControlIds: [...FULLSTACK_SECURITY_IDS],
    threatNotes: 'Proteger /auth/login com rate limiting contra força bruta e cookies HttpOnly + SameSite.',
    secretsAndDockerPolicy: 'PostgreSQL acessível apenas na rede interna do Docker Compose; JWT_SECRET e DATABASE_URL somente em .env.',
  }
  base.design.letAgentDecide = true
  base.construcao.selectedSkillIds = [
    'spec-driven-architect',
    'frontend-ui-craft',
    'backend-api-engineer',
    'database-modeling',
    'docker-container-ops',
    'security-guardrails',
    'qa-automated-testing',
    'vibe-coding-hygiene',
  ]
  return base
}
