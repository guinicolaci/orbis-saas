export type IssueStatus = "backlog" | "in_progress" | "in_review" | "done";
export type IssuePriority = "urgent" | "high" | "medium" | "low";
export type IssueArea = "Frontend" | "Backend" | "Infra" | "Design" | "IA";

export interface IssueComment {
  id: string;
  author: string;
  initials: string;
  text: string;
  timeAgo: string;
}

export interface IssueItem {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  area: IssueArea;
  points: number;
  assignee: { name: string; initials: string; color: string };
  cycle: string;
  updatedAt: string;
  comments: IssueComment[];
}

export const STATUS_META: Record<
  IssueStatus,
  { label: string; dotClass: string; order: number }
> = {
  backlog: { label: "Backlog", dotClass: "bg-zinc-500", order: 0 },
  in_progress: { label: "Em progresso", dotClass: "bg-sky-400", order: 1 },
  in_review: { label: "Em revisão", dotClass: "bg-amber-400", order: 2 },
  done: { label: "Concluído", dotClass: "bg-emerald-400", order: 3 },
};

export const PRIORITY_META: Record<
  IssuePriority,
  {
    label: string;
    badgeVariant: "rose" | "amber" | "indigo" | "outline";
    dotClass: string;
    textClass: string;
  }
> = {
  urgent: {
    label: "Urgente",
    badgeVariant: "rose",
    dotClass: "bg-rose-400",
    textClass: "text-rose-400",
  },
  high: {
    label: "Alta",
    badgeVariant: "amber",
    dotClass: "bg-amber-400",
    textClass: "text-amber-300",
  },
  medium: {
    label: "Média",
    badgeVariant: "indigo",
    dotClass: "bg-sky-400",
    textClass: "text-zinc-400",
  },
  low: {
    label: "Baixa",
    badgeVariant: "outline",
    dotClass: "bg-zinc-500",
    textClass: "text-zinc-500",
  },
};

export const TEAM_MEMBERS = [
  { name: "Guilherme N.", initials: "GN", color: "bg-zinc-800 text-zinc-200 border-zinc-700" },
  { name: "Marina Costa", initials: "MC", color: "bg-zinc-800 text-zinc-200 border-zinc-700" },
  { name: "Rafael Lima", initials: "RL", color: "bg-zinc-800 text-zinc-200 border-zinc-700" },
  { name: "Camila Alves", initials: "CA", color: "bg-zinc-800 text-zinc-200 border-zinc-700" },
] as const;

export const INITIAL_ISSUES: IssueItem[] = [
  {
    id: "ORB-141",
    title: "Implementar fila de retry com backoff exponencial nos webhooks",
    description:
      "Garantir reentrega idempotente para eventos de pagamento e assinatura com dead-letter queue após 5 tentativas.",
    status: "in_progress",
    priority: "urgent",
    area: "Backend",
    points: 5,
    assignee: TEAM_MEMBERS[0],
    cycle: "Ciclo 14",
    updatedAt: "há 18 min",
    comments: [
      {
        id: "c1",
        author: "Rafael Lima",
        initials: "RL",
        text: "Redis Streams já provisionado em staging. Falta expor a métrica de atraso no Prometheus.",
        timeAgo: "há 40 min",
      },
    ],
  },
  {
    id: "ORB-142",
    title: "Padronizar navegação por teclado nos filtros e modais de cobrança",
    description:
      "Garantir Esc, setas e foco visível consistentes em todos os filtros, tabelas e diálogos do painel financeiro.",
    status: "in_review",
    priority: "high",
    area: "Frontend",
    points: 3,
    assignee: TEAM_MEMBERS[1],
    cycle: "Ciclo 14",
    updatedAt: "há 1 h",
    comments: [
      {
        id: "c2",
        author: "Camila Alves",
        initials: "CA",
        text: "Aprovado no review visual. Só ajustar o contraste do foco no modo escuro.",
        timeAgo: "há 25 min",
      },
    ],
  },
  {
    id: "ORB-143",
    title: "Reduzir p95 da consulta de métricas de MRR para < 80ms",
    description:
      "Criar materialized view diária no PostgreSQL e índice composto por organization_id + created_at.",
    status: "done",
    priority: "high",
    area: "Infra",
    points: 5,
    assignee: TEAM_MEMBERS[2],
    cycle: "Ciclo 14",
    updatedAt: "ontem",
    comments: [],
  },
  {
    id: "ORB-144",
    title: "Gerador de notas de release agrupadas por área a partir dos PRs",
    description:
      "Agrupar Pull Requests mergeados por squad (Frontend, Backend, Infra) e montar rascunho editável de changelog.",
    status: "in_progress",
    priority: "medium",
    area: "IA",
    points: 3,
    assignee: TEAM_MEMBERS[0],
    cycle: "Ciclo 14",
    updatedAt: "há 3 h",
    comments: [],
  },
  {
    id: "ORB-145",
    title: "Auditoria de permissões RBAC para convites de convidados",
    description:
      "Restringir leitura de variáveis de ambiente e logs de deploy para perfis Viewer e Guest.",
    status: "in_review",
    priority: "urgent",
    area: "Backend",
    points: 3,
    assignee: TEAM_MEMBERS[2],
    cycle: "Ciclo 14",
    updatedAt: "há 2 h",
    comments: [],
  },
  {
    id: "ORB-146",
    title: "Atalhos globais de teclado (C para nova issue, / para busca)",
    description:
      "Agilizar triagem do backlog sem tirar as mãos do teclado, com suporte a busca instantânea por ID ou autor.",
    status: "done",
    priority: "medium",
    area: "Frontend",
    points: 2,
    assignee: TEAM_MEMBERS[1],
    cycle: "Ciclo 14",
    updatedAt: "há 2 dias",
    comments: [],
  },
  {
    id: "ORB-147",
    title: "Exportação CSV e JSON de relatórios do ciclo atual",
    description:
      "Permitir download filtrado das entregas por squad com soma de pontos e lead time médio.",
    status: "backlog",
    priority: "medium",
    area: "Frontend",
    points: 2,
    assignee: TEAM_MEMBERS[3],
    cycle: "Ciclo 14",
    updatedAt: "há 4 h",
    comments: [],
  },
  {
    id: "ORB-148",
    title: "Configurar failover multi-região para workers de filas",
    description:
      "Health-check ativo a cada 15s e drenagem graciosa de jobs em execução durante deploy zero-downtime.",
    status: "backlog",
    priority: "high",
    area: "Infra",
    points: 5,
    assignee: TEAM_MEMBERS[2],
    cycle: "Ciclo 14",
    updatedAt: "há 1 dia",
    comments: [],
  },
  {
    id: "ORB-149",
    title: "Escala tipográfica e contraste WCAG AA das telas internas",
    description:
      "Revisar hierarquia de títulos, tabelas densas e estados de foco para leitura confortável em sessões longas.",
    status: "done",
    priority: "low",
    area: "Design",
    points: 3,
    assignee: TEAM_MEMBERS[3],
    cycle: "Ciclo 14",
    updatedAt: "há 3 dias",
    comments: [],
  },
  {
    id: "ORB-150",
    title: "Sincronização bidirecional de status com Pull Requests do GitHub",
    description:
      "Mover automaticamente para Em revisão ao abrir PR referenciando ORB-XXX e para Concluído após merge.",
    status: "done",
    priority: "high",
    area: "Backend",
    points: 5,
    assignee: TEAM_MEMBERS[0],
    cycle: "Ciclo 14",
    updatedAt: "há 2 dias",
    comments: [],
  },
];
