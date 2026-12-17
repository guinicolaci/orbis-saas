import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Circle,
  Clock,
  FolderKanban,
  Layers,
  ListTodo,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Progress,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/primitives";
import {
  INITIAL_ISSUES,
  PRIORITY_META,
  STATUS_META,
  TEAM_MEMBERS,
  type IssueArea,
  type IssueItem,
  type IssuePriority,
  type IssueStatus,
} from "./data/issues";

const STORAGE_KEY = "orbis:issues:v1";

function loadIssues(): IssueItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ISSUES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ISSUES;
  } catch {
    return INITIAL_ISSUES;
  }
}

const COLUMNS: IssueStatus[] = ["backlog", "in_progress", "in_review", "done"];

function nextStatusOf(status: IssueStatus): IssueStatus {
  const idx = COLUMNS.indexOf(status);
  return COLUMNS[(idx + 1) % COLUMNS.length];
}

export default function App() {
  const [issues, setIssues] = useState<IssueItem[]>(loadIssues);
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState<IssueArea | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<IssuePriority | "all">("all");
  const [activeTab, setActiveTab] = useState("board");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  // New issue form state
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPriority, setNewPriority] = useState<IssuePriority>("high");
  const [newArea, setNewArea] = useState<IssueArea>("Frontend");
  const [newPoints, setNewPoints] = useState(3);
  const [newStatus, setNewStatus] = useState<IssueStatus>("backlog");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
    } catch {
      /* ignore storage errors */
    }
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((item) => {
      if (areaFilter !== "all" && item.area !== areaFilter) return false;
      if (priorityFilter !== "all" && item.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${item.id} ${item.title} ${item.area} ${item.assignee.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, search, areaFilter, priorityFilter]);

  const stats = useMemo(() => {
    const totalPoints = issues.reduce((acc, i) => acc + i.points, 0);
    const donePoints = issues
      .filter((i) => i.status === "done")
      .reduce((acc, i) => acc + i.points, 0);
    const inProgress = issues.filter((i) => i.status === "in_progress").length;
    const inReview = issues.filter((i) => i.status === "in_review").length;
    const urgentOpen = issues.filter(
      (i) => i.priority === "urgent" && i.status !== "done"
    ).length;
    const pct = totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;
    return { totalPoints, donePoints, inProgress, inReview, urgentOpen, pct };
  }, [issues]);

  const selectedIssue = useMemo(
    () => issues.find((i) => i.id === selectedId) ?? null,
    [issues, selectedId]
  );

  const handleCreateIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const maxNum = issues.reduce((m, i) => {
      const n = Number.parseInt(i.id.replace("ORB-", ""), 10);
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 150);
    const created: IssueItem = {
      id: `ORB-${maxNum + 1}`,
      title: newTitle.trim(),
      description:
        newDesc.trim() || "Especificação técnica adicionada no Ciclo 14.",
      status: newStatus,
      priority: newPriority,
      area: newArea,
      points: newPoints,
      assignee: TEAM_MEMBERS[0],
      cycle: "Ciclo 14",
      updatedAt: "agora",
      comments: [],
    };
    setIssues((prev) => [created, ...prev]);
    setNewTitle("");
    setNewDesc("");
    setCreateOpen(false);
  };

  const updateIssueStatus = (id: string, status: IssueStatus) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status, updatedAt: "agora" } : item
      )
    );
  };

  const updateIssuePriority = (id: string, priority: IssuePriority) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, priority, updatedAt: "agora" } : item
      )
    );
  };

  const deleteIssue = (id: string) => {
    setIssues((prev) => prev.filter((item) => item.id !== id));
    setSelectedId(null);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue || !commentText.trim()) return;
    const nextComment = {
      id: `c-${Date.now()}`,
      author: "Guilherme N.",
      initials: "GN",
      text: commentText.trim(),
      timeAgo: "agora",
    };
    setIssues((prev) =>
      prev.map((item) =>
        item.id === selectedIssue.id
          ? { ...item, comments: [...item.comments, nextComment], updatedAt: "agora" }
          : item
      )
    );
    setCommentText("");
  };

  // Burndown curve points derived from actual total/done story points
  const burndown = useMemo(() => {
    const start = Math.max(10, stats.totalPoints);
    const remaining = Math.max(0, stats.totalPoints - stats.donePoints);
    const days = ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10"];
    const ideal = days.map((_, i) => Math.round(start * (1 - i / (days.length - 1))));
    const actual = [
      start,
      Math.round(start * 0.94),
      Math.round(start * 0.86),
      Math.round(start * 0.78),
      Math.round(start * 0.66),
      Math.round(start * 0.54),
      remaining,
    ];
    return { days, ideal, actual, start };
  }, [stats.totalPoints, stats.donePoints]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-border bg-[#0C0C0F] p-4 lg:flex">
        <div className="flex items-center gap-2.5 px-1">
          <div className="grid size-8 place-items-center rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/15">
            <span className="size-2.5 rounded-full bg-[#6366F1]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">
              Orbis
            </p>
            <p className="truncate font-mono text-[11px] text-muted-foreground">
              Core Engineering
            </p>
          </div>
        </div>

        <Separator className="my-4" />

        <nav className="space-y-1 text-[13px]" aria-label="Navegação do workspace">
          <p className="px-2 pb-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">
            Workspace
          </p>
          {[
            { id: "board", label: "Board Kanban", Icon: FolderKanban },
            { id: "list", label: "Issues & Backlog", Icon: ListTodo },
            { id: "analytics", label: "Métricas do Ciclo", Icon: BarChart3 },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 font-medium transition-colors ${
                activeTab === id
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              }`}
            >
              <Icon className="size-4 text-[#818CF8]" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <Separator className="my-4" />

        {/* Squad / Area Quick Filters */}
        <div className="space-y-1 text-[13px]">
          <p className="px-2 pb-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">
            Áreas técnicas
          </p>
          {(["all", "Frontend", "Backend", "Infra", "IA", "Design"] as const).map(
            (area) => {
              const count =
                area === "all"
                  ? issues.length
                  : issues.filter((i) => i.area === area).length;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setAreaFilter(area)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 transition-colors ${
                    areaFilter === area
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  }`}
                >
                  <span>{area === "all" ? "Todas as áreas" : area}</span>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {count}
                  </span>
                </button>
              );
            }
          )}
        </div>

        {/* Cycle Health Card */}
        <div className="mt-auto pt-6">
          <Card className="border-border bg-card/90">
            <CardContent className="p-3.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-foreground">Ciclo 14</span>
                <span className="font-mono text-[11px] text-[#A5B4FC]">
                  {stats.pct}%
                </span>
              </div>
              <Progress value={stats.pct} className="mt-2" />
              <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                <span>
                  {stats.donePoints}/{stats.totalPoints} pts
                </span>
                <span>4 dias restantes</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="grid size-7 place-items-center rounded-md border border-[#6366F1]/40 bg-[#6366F1]/15 lg:hidden">
                <span className="size-2 rounded-full bg-[#6366F1]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[15px] font-semibold tracking-[-0.01em]">
                    Ciclo 14 · Plataforma Core
                  </h1>
                  <Badge variant="indigo">Ativo</Badge>
                </div>
                <p className="hidden text-[12px] text-muted-foreground sm:block">
                  Sprint de entregas de confiabilidade, design system shadcn/ui e performance.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIssues(INITIAL_ISSUES);
                  setSearch("");
                  setAreaFilter("all");
                  setPriorityFilter("all");
                }}
                title="Restaurar sprint padrão"
              >
                <RotateCcw className="size-3.5" />
                <span className="hidden sm:inline">Resetar</span>
              </Button>

              <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogTrigger asChild>
                  <Button variant="brand" size="sm">
                    <Plus className="size-3.5" />
                    <span>Nova issue</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Criar nova issue no Ciclo 14</DialogTitle>
                    <DialogDescription>
                      A tarefa entra imediatamente no quadro e atualiza os story points do ciclo.
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleCreateIssue} className="mt-4 space-y-3.5">
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-medium text-foreground">
                        Título
                      </label>
                      <Input
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Ex: Adicionar cache de sessão no edge middleware"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[12px] font-medium text-foreground">
                        Contexto técnico
                      </label>
                      <textarea
                        rows={3}
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="Critérios de aceite, dependências ou links de referência..."
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <label className="space-y-1">
                        <span className="text-[11.5px] text-muted-foreground">Status</span>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value as IssueStatus)}
                          className="h-9 w-full rounded-md border border-input bg-background px-2 text-[12.5px] text-foreground"
                        >
                          {COLUMNS.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11.5px] text-muted-foreground">Prioridade</span>
                        <select
                          value={newPriority}
                          onChange={(e) =>
                            setNewPriority(e.target.value as IssuePriority)
                          }
                          className="h-9 w-full rounded-md border border-input bg-background px-2 text-[12.5px] text-foreground"
                        >
                          <option value="urgent">Urgente</option>
                          <option value="high">Alta</option>
                          <option value="medium">Média</option>
                          <option value="low">Baixa</option>
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11.5px] text-muted-foreground">Área</span>
                        <select
                          value={newArea}
                          onChange={(e) => setNewArea(e.target.value as IssueArea)}
                          className="h-9 w-full rounded-md border border-input bg-background px-2 text-[12.5px] text-foreground"
                        >
                          <option value="Frontend">Frontend</option>
                          <option value="Backend">Backend</option>
                          <option value="Infra">Infra</option>
                          <option value="IA">IA</option>
                          <option value="Design">Design</option>
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11.5px] text-muted-foreground">Pontos</span>
                        <select
                          value={newPoints}
                          onChange={(e) => setNewPoints(Number(e.target.value))}
                          className="h-9 w-full rounded-md border border-input bg-background px-2 text-[12.5px] text-foreground"
                        >
                          {[1, 2, 3, 5, 8].map((pt) => (
                            <option key={pt} value={pt}>
                              {pt} pts
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setCreateOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button type="submit" variant="brand">
                        Criar issue
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 space-y-5 p-4 sm:p-6">
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                  <span>Progresso do Ciclo</span>
                  <Activity className="size-3.5 text-[#818CF8]" />
                </div>
                <p className="mt-2 font-mono text-[22px] font-semibold tabular-nums">
                  {stats.pct}%
                </p>
                <Progress value={stats.pct} className="mt-2 h-1.5" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                  <span>Em Progresso</span>
                  <Clock className="size-3.5 text-indigo-400" />
                </div>
                <p className="mt-2 font-mono text-[22px] font-semibold tabular-nums">
                  {stats.inProgress}
                </p>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  {stats.inReview} aguardando review
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                  <span>Pontos Entregues</span>
                  <CheckCircle2 className="size-3.5 text-emerald-400" />
                </div>
                <p className="mt-2 font-mono text-[22px] font-semibold tabular-nums">
                  {stats.donePoints}
                  <span className="text-[13px] font-normal text-muted-foreground">
                    /{stats.totalPoints}
                  </span>
                </p>
                <p className="mt-1 text-[11.5px] text-emerald-400">
                  +14% vs ciclo anterior
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                  <span>Urgentes Abertas</span>
                  <AlertCircle className="size-3.5 text-rose-400" />
                </div>
                <p className="mt-2 font-mono text-[22px] font-semibold tabular-nums">
                  {stats.urgentOpen}
                </p>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  SLA alvo: &lt; 24h
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search, Priority Filters & View Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TabsList>
                <TabsTrigger value="board">
                  <FolderKanban className="size-3.5" />
                  <span>Kanban</span>
                </TabsTrigger>
                <TabsTrigger value="list">
                  <ListTodo className="size-3.5" />
                  <span>Lista</span>
                </TabsTrigger>
                <TabsTrigger value="analytics">
                  <BarChart3 className="size-3.5" />
                  <span>Métricas</span>
                </TabsTrigger>
              </TabsList>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-64 sm:flex-none">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar ORB-141, webhook, infra..."
                    className="h-8 pl-8 text-[12.5px]"
                  />
                </div>

                <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
                  {(["all", "urgent", "high", "medium"] as const).map((prio) => (
                    <Button
                      key={prio}
                      size="sm"
                      variant={priorityFilter === prio ? "secondary" : "ghost"}
                      onClick={() => setPriorityFilter(prio)}
                      className="h-8 px-2.5 text-[12px]"
                    >
                      {prio === "all" ? "Todas" : PRIORITY_META[prio].label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* ================= KANBAN BOARD ================= */}
            <TabsContent value="board" className="mt-0">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                {COLUMNS.map((status) => {
                  const colIssues = filteredIssues.filter(
                    (i) => i.status === status
                  );
                  const colPts = colIssues.reduce((s, i) => s + i.points, 0);
                  return (
                    <div
                      key={status}
                      className="flex flex-col rounded-xl border border-border bg-[#0D0D10] p-3"
                    >
                      <div className="mb-3 flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`size-2 rounded-full ${STATUS_META[status].dotClass}`}
                          />
                          <h2 className="text-[13px] font-medium text-foreground">
                            {STATUS_META[status].label}
                          </h2>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {colIssues.length}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {colPts} pts
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {colIssues.map((issue) => (
                          <Card
                            key={issue.id}
                            onClick={() => setSelectedId(issue.id)}
                            className="group cursor-pointer border-border bg-card transition-colors hover:border-zinc-700"
                          >
                            <CardContent className="p-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {issue.id}
                                </span>
                                <Badge
                                  variant={PRIORITY_META[issue.priority].badgeVariant}
                                >
                                  {PRIORITY_META[issue.priority].label}
                                </Badge>
                              </div>

                              <p className="mt-2 text-[13.5px] font-medium leading-snug text-foreground">
                                {issue.title}
                              </p>

                              <div className="mt-3 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  <Badge variant="outline">{issue.area}</Badge>
                                  <span className="font-mono text-[11px] text-muted-foreground">
                                    {issue.points}p
                                  </span>
                                  {issue.comments.length > 0 && (
                                    <span className="inline-flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground">
                                      <MessageSquare className="size-3" />
                                      {issue.comments.length}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    title={`Mover para ${STATUS_META[nextStatusOf(issue.status)].label}`}
                                    aria-label={`Avançar ${issue.id}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateIssueStatus(
                                        issue.id,
                                        nextStatusOf(issue.status)
                                      );
                                    }}
                                    className="grid size-6 cursor-pointer place-items-center rounded-md border border-border bg-secondary/70 text-muted-foreground transition-colors hover:border-[#6366F1] hover:text-foreground"
                                  >
                                    <ArrowRight className="size-3" />
                                  </button>
                                  <span
                                    title={issue.assignee.name}
                                    className={`grid size-6 place-items-center rounded-full border font-mono text-[10px] font-medium ${issue.assignee.color}`}
                                  >
                                    {issue.assignee.initials}
                                  </span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            {/* ================= LIST TABLE VIEW ================= */}
            <TabsContent value="list" className="mt-0">
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="border-b border-border bg-muted/50 font-mono text-[11px] uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2.5">ID</th>
                        <th className="px-4 py-2.5">Issue</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5">Prioridade</th>
                        <th className="px-4 py-2.5">Área</th>
                        <th className="px-4 py-2.5">Pts</th>
                        <th className="px-4 py-2.5">Responsável</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredIssues.map((issue) => (
                        <tr
                          key={issue.id}
                          onClick={() => setSelectedId(issue.id)}
                          className="cursor-pointer transition-colors hover:bg-accent/40"
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-muted-foreground">
                            {issue.id}
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Alternar conclusão de ${issue.id}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateIssueStatus(
                                    issue.id,
                                    issue.status === "done" ? "in_progress" : "done"
                                  );
                                }}
                                className="cursor-pointer text-muted-foreground hover:text-emerald-400"
                              >
                                {issue.status === "done" ? (
                                  <CheckCircle2 className="size-4 text-emerald-400" />
                                ) : (
                                  <Circle className="size-4" />
                                )}
                              </button>
                              <span
                                className={
                                  issue.status === "done"
                                    ? "text-muted-foreground line-through"
                                    : ""
                                }
                              >
                                {issue.title}
                              </span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 text-[12px]">
                              <span
                                className={`size-2 rounded-full ${STATUS_META[issue.status].dotClass}`}
                              />
                              {STATUS_META[issue.status].label}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <Badge variant={PRIORITY_META[issue.priority].badgeVariant}>
                              {PRIORITY_META[issue.priority].label}
                            </Badge>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <Badge variant="outline">{issue.area}</Badge>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-muted-foreground">
                            {issue.points}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-[12.5px] text-muted-foreground">
                            {issue.assignee.name}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </TabsContent>

            {/* ================= CYCLE ANALYTICS ================= */}
            <TabsContent value="analytics" className="mt-0">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <Card className="lg:col-span-7">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="size-4 text-[#818CF8]" />
                      Burndown do Ciclo 14
                    </CardTitle>
                    <CardDescription>
                      Story points restantes (linha índigo) vs ritmo ideal (tracejada).
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <svg
                      viewBox="0 0 560 220"
                      className="h-auto w-full overflow-visible"
                      role="img"
                      aria-label="Gráfico burndown do ciclo"
                    >
                      {[0.25, 0.5, 0.75, 1].map((f) => (
                        <line
                          key={f}
                          x1="28"
                          y1={18 + 168 * (1 - f)}
                          x2="544"
                          y2={18 + 168 * (1 - f)}
                          stroke="#242429"
                          strokeDasharray="3 4"
                        />
                      ))}
                      {/* Ideal line */}
                      <path
                        d={burndown.ideal
                          .map((v, i) => {
                            const x = 28 + (i / (burndown.days.length - 1)) * 516;
                            const y = 18 + 168 * (1 - v / burndown.start);
                            return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                          })
                          .join(" ")}
                        fill="none"
                        stroke="#52525B"
                        strokeWidth="1.5"
                        strokeDasharray="5 5"
                      />
                      {/* Actual line */}
                      <path
                        d={burndown.actual
                          .map((v, i) => {
                            const x = 28 + (i / (burndown.days.length - 1)) * 516;
                            const y = 18 + 168 * (1 - v / burndown.start);
                            return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                          })
                          .join(" ")}
                        fill="none"
                        stroke="#6366F1"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      {burndown.actual.map((v, i) => {
                        const x = 28 + (i / (burndown.days.length - 1)) * 516;
                        const y = 18 + 168 * (1 - v / burndown.start);
                        return (
                          <circle key={i} cx={x} cy={y} r="3.5" fill="#818CF8" />
                        );
                      })}
                      {burndown.days.map((d, i) => (
                        <text
                          key={d}
                          x={28 + (i / (burndown.days.length - 1)) * 516}
                          y="208"
                          textAnchor="middle"
                          fill="#71717A"
                          fontSize="11"
                          fontFamily="Geist Mono, monospace"
                        >
                          {d}
                        </text>
                      ))}
                    </svg>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Layers className="size-4 text-emerald-400" />
                      Distribuição por Área
                    </CardTitle>
                    <CardDescription>
                      Story points alocados e concluídos no ciclo atual.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3.5">
                    {(["Backend", "Frontend", "Infra", "IA", "Design"] as IssueArea[]).map(
                      (area) => {
                        const areaItems = issues.filter((i) => i.area === area);
                        const total = areaItems.reduce((a, b) => a + b.points, 0);
                        const done = areaItems
                          .filter((i) => i.status === "done")
                          .reduce((a, b) => a + b.points, 0);
                        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                        return (
                          <div key={area}>
                            <div className="mb-1 flex items-center justify-between text-[12.5px]">
                              <span className="font-medium text-foreground">{area}</span>
                              <span className="font-mono text-[11.5px] text-muted-foreground">
                                {done}/{total} pts ({pct}%)
                              </span>
                            </div>
                            <Progress value={pct} className="h-1.5" />
                          </div>
                        );
                      }
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Issue Inspector Dialog */}
      <Dialog open={Boolean(selectedIssue)} onOpenChange={(o) => !o && setSelectedId(null)}>
        {selectedIssue && (
          <DialogContent className="max-w-[540px]">
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-muted-foreground">
                  {selectedIssue.id}
                </span>
                <Badge variant="outline">{selectedIssue.area}</Badge>
                <Badge variant={PRIORITY_META[selectedIssue.priority].badgeVariant}>
                  {PRIORITY_META[selectedIssue.priority].label}
                </Badge>
              </div>
              <DialogTitle className="pt-1 text-[17px] leading-snug">
                {selectedIssue.title}
              </DialogTitle>
              <DialogDescription>{selectedIssue.description}</DialogDescription>
            </DialogHeader>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-border bg-background/60 p-3 text-[12.5px]">
              <label className="space-y-1">
                <span className="text-[11px] text-muted-foreground">Status</span>
                <select
                  value={selectedIssue.status}
                  onChange={(e) =>
                    updateIssueStatus(selectedIssue.id, e.target.value as IssueStatus)
                  }
                  className="h-8 w-full rounded-md border border-input bg-card px-2 text-[12.5px] text-foreground"
                >
                  {COLUMNS.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-muted-foreground">Prioridade</span>
                <select
                  value={selectedIssue.priority}
                  onChange={(e) =>
                    updateIssuePriority(
                      selectedIssue.id,
                      e.target.value as IssuePriority
                    )
                  }
                  className="h-8 w-full rounded-md border border-input bg-card px-2 text-[12.5px] text-foreground"
                >
                  <option value="urgent">Urgente</option>
                  <option value="high">Alta</option>
                  <option value="medium">Média</option>
                  <option value="low">Baixa</option>
                </select>
              </label>
            </div>

            <Separator className="my-4" />

            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                Atividade ({selectedIssue.comments.length})
              </p>

              {selectedIssue.comments.length > 0 && (
                <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
                  {selectedIssue.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-border bg-background/50 p-2.5 text-[12.5px]"
                    >
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="font-medium text-foreground">{c.author}</span>
                        <span>{c.timeAgo}</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="flex gap-2">
                <Input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Adicionar comentário técnico..."
                  className="h-9"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Enviar
                </Button>
              </form>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="font-mono text-[11px] text-muted-foreground">
                {selectedIssue.assignee.name} · {selectedIssue.points} pts ·{" "}
                {selectedIssue.updatedAt}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteIssue(selectedIssue.id)}
                className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
              >
                <Trash2 className="size-3.5" />
                <span>Excluir</span>
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
