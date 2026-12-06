export interface CoachTip {
  title: string
  body: string
  good?: string
  avoid?: string
  extra?: string
}

export const COACH_TIPS: Record<string, CoachTip[]> = {
  'inicio:overview': [
    {
      title: 'Fluxo guiado do SkaFold',
      body: 'Estruture seu projeto em 5 camadas progressivas — do contexto de negócio até a interface — e feche na etapa Build & Prompt com tudo empacotado para seu agente de IA.',
      good: 'Foque primeiro na dor real e nas fronteiras do escopo antes de escolher frameworks.',
      avoid: 'Abrir o chat da IA pedindo "crie um sistema completo" sem requisitos nem limites.',
      extra: 'Quer ver um exemplo preenchido na hora? Carregue o modelo SprintFlow Studio aqui no Início.',
    },
    {
      title: 'Central do Projeto & Pacote Agent-Ready',
      body: 'Acompanhe o Score Anti-Alucinação, diagramas Mermaid ao vivo, Checkpoints com Diff e baixe o ZIP já contendo CLAUDE.md, AGENTS.md, regras do Cursor e SKILL.md.',
      extra: 'Se preferir acelerar, clique em "Assistente IA" no topo para gerar um rascunho inicial via Ollama ou sua API key.',
    },
  ],
  'porque:intro': [
    {
      title: 'Etapa 1: Contexto (BRD)',
      body: 'Esta camada documenta a razão de existir do software: gargalo atual, metas verificáveis, perfis envolvidos, fronteiras de escopo, limitações, premissas e riscos.',
      good: 'Descreva o impacto real no negócio ou na rotina antes de citar telas ou bancos de dados.',
      avoid: 'Misturar escolhas técnicas aqui — arquitetura e pacotes entram na Etapa 4.',
      extra: 'Você pode preencher só o essencial; nenhuma etapa trava sua navegação.',
    },
  ],
  'porque:1.1': [
    {
      title: 'Cenário & Dor atual',
      body: 'Concentre-se no atrito concreto que existe hoje: onde se perde tempo, dinheiro, previsibilidade ou qualidade.',
      good: '"Orçamentos enviados por e-mail ficam sem acompanhamento e cerca de 25% expiram sem retorno."',
      avoid: '"Preciso de um sistema de orçamentos." Isso já é a ferramenta, não a dor.',
      extra: 'Números reais (horas perdidas, frequência, taxa de erro) ajudam a IA a priorizar o que importa.',
    },
    {
      title: 'Solução improvisada atual',
      body: 'Contar como o processo é feito hoje (planilha, documento solto, conferência manual) deixa claro qual fluxo o novo software precisa substituir.',
    },
  ],
  'porque:1.2': [
    {
      title: 'Metas & Indicadores de Sucesso',
      body: 'Defina resultados observáveis começando com verbo de ação: reduzir, eliminar, acelerar, consolidar, aumentar.',
      good: '"Consolidar entregas ativas por cliente" · Meta: "montar o plano semanal em menos de 3 minutos".',
      avoid: '"Ter um painel bonito." Beleza é meio; o objetivo é o ganho concreto após usar o painel.',
    },
  ],
  'porque:1.3': [
    {
      title: 'Perfis & Atores',
      body: 'Liste quem opera a aplicação diariamente, quem aprova mudanças e quem recebe os frutos do processo.',
      good: 'Separe perfis com necessidades distintas (ex.: operador diário vs gestor que só consulta indicadores).',
      avoid: 'Escrever apenas "usuários" sem explicar contexto nem dor.',
    },
  ],
  'porque:1.4': [
    {
      title: 'Fronteiras do Escopo',
      body: 'Explicitar o que FICA DE FORA é a trava mais eficaz contra agentes de IA que inventam telas, cadastros e integrações não pedidas.',
      good: 'Fora de escopo: "Sem cobrança recorrente, sem chat em tempo real e sem app nativo na v1."',
      avoid: 'Deixar o campo de exclusões em branco.',
    },
  ],
  'porque:1.5': [
    {
      title: 'Limitações & Restrições',
      body: 'Informe teto de prazo, custo de infraestrutura, tamanho da equipe ou exigências operacionais (ex.: rodar 100% em Docker local).',
      good: '"Custo zero de nuvem; subir com docker compose up sem serviços pagos."',
    },
  ],
  'porque:1.6': [
    {
      title: 'Premissas assumidas',
      body: 'Registre hipóteses que simplificam a primeira versão (ex.: uso individual inicial, navegadores modernos, idioma único).',
    },
  ],
  'porque:1.7': [
    {
      title: 'Riscos & Mitigação',
      body: 'Antecipe falhas prováveis (perda de dados, complexidade de UX, API instável) e já deixe o plano B pronto para o agente implementar.',
      good: 'Risco: "Limpeza de cache apagar dados" → Mitigação: "Exportação/importação JSON validada."',
    },
  ],
  'porque:revisao': [
    {
      title: 'Fechamento do Contexto (BRD)',
      body: 'Confira o documento consolidado, marque como aprovado quando estiver satisfeito e avance para a Etapa 2 (Produto / PRD).',
    },
  ],
  'oque:intro': [
    {
      title: 'Etapa 2: Produto (PRD)',
      body: 'Traduza o contexto em entregas testáveis: visão do produto, fluxos do usuário, Requisitos Funcionais (RF-XX) com critérios de aceite e recorte do MVP.',
      good: 'Um requisito por comportamento, sempre acompanhado de como testar se ficou pronto.',
      avoid: 'Juntar 4 funcionalidades grandes dentro de um único requisito genérico.',
    },
  ],
  'oque:2.1': [
    {
      title: 'Visão do Produto',
      body: 'Sintetize em uma linha o que a solução faz, para quem existe e qual diferencial entrega.',
    },
  ],
  'oque:2.2': [
    {
      title: 'Fluxos & Jornadas',
      body: 'Descreva a sequência exata de ações do usuário do ponto de entrada até o resultado final.',
      good: '"1. Filtra por cliente → 2. Clica em Copiar resumo → 3. Cola o relatório pronto no e-mail."',
    },
  ],
  'oque:2.3': [
    {
      title: 'Requisitos Funcionais (RF)',
      body: 'Use códigos sequenciais (RF-01, RF-02...), priorize via MoSCoW e escreva um critério de aceite objetivo para cada item.',
      good: 'RF-01: CRUD de entregas · Aceite: "Alterações persistem após atualizar a página."',
      avoid: 'Critérios subjetivos como "deve ser fácil de usar".',
    },
  ],
  'oque:2.4': [
    {
      title: 'Features & Recorte de Releases',
      body: 'Agrupe os RFs em blocos verticais (MVP, v1.1, Futuro) para que o agente implemente na ordem certa.',
    },
  ],
  'oque:2.5': [
    {
      title: 'Requisitos Não-Funcionais',
      body: 'Estabeleça metas de latência, segurança, acessibilidade, operação offline e compatibilidade de telas.',
    },
  ],
  'oque:2.6': [
    {
      title: 'Indicadores de Produto',
      body: 'Defina quais métricas vão provar que o produto resolveu a dor inicial após entrar em uso.',
    },
  ],
  'oque:revisao': [
    {
      title: 'Fechamento do PRD',
      body: 'Verifique se todo objetivo da Etapa 1 está coberto por pelo menos um RF e aprove o documento.',
    },
  ],
  'regras:intro': [
    {
      title: 'Etapa 3: Diretrizes & Guardrails',
      body: 'Aqui ficam os limites do projeto e do agente de IA: princípios arquiteturais, regras de negócio críticas (RN-XX), padrões de código e o que é estritamente proibido.',
      good: 'Diga claramente o que o agente pode alterar sozinho e o que exige confirmação prévia.',
    },
  ],
  'regras:3.1': [
    {
      title: 'Princípios do Projeto',
      body: 'Critérios de desempate para qualquer decisão durante o desenvolvimento (ex.: simplicidade acima de abstração prematura).',
    },
  ],
  'regras:3.2': [
    {
      title: 'Regras de Negócio (RN)',
      body: 'Cálculos, limites, validações e casos de borda que o software nunca pode violar.',
    },
  ],
  'regras:3.3': [
    {
      title: 'Padrões de Código & Git',
      body: 'Estabeleça tipagem estrita, convenção de nomes, estrutura modular e política de testes.',
    },
  ],
  'regras:3.4': [
    {
      title: 'Guardrails do Agente de IA',
      body: 'Evite surpresas no Vibe Coding separando autonomia, ações que exigem aprovação e proibições absolutas.',
      good: 'Proibido: "Instalar pacotes fora do TRD sem confirmar" ou "Expor segredos no código".',
    },
  ],
  'regras:3.5': [
    {
      title: 'Definição de Pronto (DoD)',
      body: 'Checklist técnico obrigatório antes de o agente declarar a tarefa encerrada (typecheck, build, testes, Docker).',
    },
  ],
  'regras:revisao': [
    {
      title: 'Fechamento das Diretrizes',
      body: 'Estas regras também serão gravadas automaticamente em CLAUDE.md, AGENTS.md e .cursor/rules no ZIP.',
    },
  ],
  'como:intro': [
    {
      title: 'Etapa 4: Arquitetura (TRD)',
      body: 'Defina arquitetura, stack, dependências exatas, modelo de dados, variáveis .env e ADRs — ou use um Blueprint em 1 clique para começar instantaneamente.',
      good: 'Prefira uma stack enxuta e fácil de subir via Docker Compose.',
      avoid: 'Superdimensionar a arquitetura com microserviços desnecessários para um MVP.',
    },
  ],
  'como:4.1': [
    {
      title: 'Arquitetura & Árvore de Pastas',
      body: 'Mostrar a estrutura de diretórios esperada impede o agente de concentrar toda a aplicação em poucos arquivos gigantes.',
    },
  ],
  'como:4.2': [
    {
      title: 'Stack Tecnológica',
      body: 'Especifique cada camada com clareza. Se alguma camada não existir (ex.: app local-first sem backend), informe explicitamente.',
    },
  ],
  'como:4.3': [
    {
      title: 'Dependências Aprovadas',
      body: 'Fixar as bibliotecas esperadas reduz alucinações e impede que a IA instale pacotes redundantes.',
    },
  ],
  'como:4.4': [
    {
      title: 'Modelo de Dados',
      body: 'As entidades cadastradas aqui alimentam automaticamente o Diagrama ER em Mermaid!',
    },
  ],
  'como:4.5': [
    {
      title: 'Integrações & .env',
      body: 'Todas as variáveis listadas aqui são compiladas automaticamente no arquivo .env.example dentro do ZIP.',
    },
  ],
  'como:4.6': [
    {
      title: 'ADRs (Decisões Técnicas)',
      body: 'Documente o porquê de escolhas estruturais para evitar que o agente tente revertê-las em sessões futuras.',
    },
  ],
  'como:4.7': [
    {
      title: 'Segurança, LGPD & OWASP no Vibe Coding',
      body: 'Agentes de IA costumam omitir checagens de autorização (IDOR), rate limiting e headers HTTP se não forem pedidos explicitamente. Marque aqui o que é obrigatório!',
      good: 'Ative "Trava contra IDOR", "Validação estrita na borda" e "Zero Segredos" em qualquer app com API/banco.',
      avoid: 'Deixar segurança para "depois do MVP" quando já existem dados pessoais ou login.',
      extra: 'Tudo que você marcar aqui gera automaticamente o arquivo docs/08-SEGURANCA.md e reforça o Prompt Mestre e o CLAUDE.md.',
    },
  ],
  'como:revisao': [
    {
      title: 'Fechamento da Arquitetura (TRD)',
      body: 'Revise a coerência entre stack, dependências e requisitos, aprove o TRD e siga para a Interface.',
    },
  ],
  'visual:intro': [
    {
      title: 'Etapa 5: Estúdio Visual & Logo',
      body: 'Escolha um Estilo Visual pronto em 1 clique, crie o Logo vetorial em SVG (exportado como public/logo.svg e favicon.svg) e personalize paleta, tipografia e telas.',
      good: 'Usar um Estilo Visual pronto já configura paleta, fontes e logo coerentes em segundos.',
    },
  ],
  'visual:5.1': [
    {
      title: 'Identidade & Referências',
      body: 'Indique referências reais (ex.: Linear, Stripe, Raycast) e se o produto terá modo escuro, claro ou automático.',
    },
  ],
  'visual:5.2': [
    {
      title: 'Criador de Logo & Marca (SVG)',
      body: 'Defina nome, slogan, estilo, moldura, símbolo vetorial e cores. O SVG gerado entra automaticamente no Prompt Inicial e no ZIP Agent-Ready em public/logo.svg e public/favicon.svg.',
      good: 'Teste o preview tanto no fundo escuro quanto no claro antes de baixar ou avançar.',
    },
  ],
  'visual:5.3': [
    {
      title: 'Design Tokens',
      body: 'Cores, tipografia e raio de bordas claros garantem consistência em todos os componentes gerados.',
    },
  ],
  'visual:5.4': [
    {
      title: 'Layout & Telas Principais',
      body: 'Mapeie a navegação e as telas essenciais para evitar rotas desnecessárias.',
    },
  ],
  'visual:5.5': [
    {
      title: 'Componentes & Acessibilidade',
      body: 'Liste interações críticas (modais, filtros, arraste, toasts) e requisitos de contraste/teclado.',
    },
  ],
  'visual:revisao': [
    {
      title: 'Fechamento de Visual & Logo',
      body: 'Aprove o documento de UI e avance para a etapa Build & Prompt para gerar o pacote final.',
    },
  ],
  'construcao:main': [
    {
      title: 'Etapa 6: Build, Skills & Prompt Inicial',
      body: 'Confira seu Score Anti-Alucinação, selecione as Skills desejadas, copie o Prompt Inicial Mestre ou baixe o ZIP Agent-Ready com CLAUDE.md, AGENTS.md, regras do Cursor e SKILL.md.',
      good: 'Extrair o ZIP na pasta do repositório já deixa o ambiente pronto para abrir na IDE.',
    },
  ],
  'painel:main': [
    {
      title: 'Central do Projeto',
      body: 'Monitore aprovações das 5 especificações, entrega de requisitos e features, integridade entre camadas, diagramas Mermaid e Checkpoints com Diff e restauração.',
      extra: 'Crie um retrato de Checkpoint antes de fazer grandes alterações de escopo ou arquitetura.',
    },
  ],
}
