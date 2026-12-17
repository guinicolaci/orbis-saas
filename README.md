# Orbis — SaaS de Gestão de Produto, Sprints e Issues

Workspace SaaS moderno para times de engenharia construído com **React 19, TypeScript, Tailwind CSS v4, Radix UI e shadcn/ui** (`style: new-york`), reunindo quadro **Kanban**, **Lista de Issues**, **Burndown & Métricas de Ciclo**, criação de tarefas em diálogo modal, comentários técnicos e persistência em `localStorage`.

---

## Demonstração em funcionamento

### Fluxo completo (Kanban, filtros, métricas e navegação responsiva)

![Demonstração Orbis SaaS](docs/demo-desktop.gif)

### Capturas reais (Computador e Celular)

| Computador (`1440×900`) | Celular (`390×844`) |
| --- | --- |
| ![Orbis Desktop](docs/preview-desktop.png) | ![Orbis Mobile](docs/preview-mobile.png) |

### Visões adicionais (Lista de Issues e Métricas do Ciclo)

| Tabela de Issues | Burndown & Distribuição por Área |
| --- | --- |
| ![Orbis Lista](docs/feature-list.png) | ![Orbis Analytics](docs/feature-analytics.png) |

---

## Funcionalidades

- **Quadro Kanban interativo:** 4 estágios (`Backlog`, `Em progresso`, `Em revisão`, `Concluído`) com avanço rápido de status e recálculo automático de story points.
- **Criação e inspeção de issues (Radix Dialog):** crie novas tarefas (`ORB-151+`), edite status e prioridade, adicione comentários técnicos e exclua itens — tudo persistido localmente em `localStorage`.
- **Visão de Lista & Busca em tempo real:** filtre instantaneamente por código (`ORB-141`), área (`Frontend`, `Backend`, `Infra`, `IA`, `Design`) e prioridade.
- **Métricas do Ciclo:** gráfico SVG de **Burndown** (ritmo ideal vs real) e barra de progresso por squad sincronizados ao vivo com o estado do quadro.

## Stack técnica

- **React 19** + **TypeScript** + **Vite 6**
- **shadcn/ui** (`Button`, `Card`, `Badge`, `Tabs`, `Dialog`, `Input`, `Progress`, `Separator`) + **Radix UI** + `class-variance-authority`
- **Tailwind CSS v4** + **Lucide React**

## Como rodar localmente

```bash
npm install
npm run dev
```
