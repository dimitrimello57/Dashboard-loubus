# Arquitetura — Painel Interno Loubus (MVP Núcleo)

## Visão geral

Este é um protótipo funcional do painel interno da Loubus BR, construído para
validar o fluxo operacional real da agência (briefing estruturado, revisão
interna, aprovação de cliente, CRM) antes de investir em infraestrutura de
produção. Por decisão explícita, esta primeira entrega roda inteiramente no
front-end, com dados mockados em memória — sem banco de dados, sem
autenticação real e sem variáveis de ambiente.

## Por que dados mockados em vez de um backend real

Construir o núcleo operacional (Kanban, briefing, CRM, regras de negócio) e
validá-lo com a equipe é mais rápido e barato sem a sobrecarga de configurar
Postgres, migrations e um provedor de auth. Todas as entidades de dados foram
desenhadas para espelhar 1:1 o schema Prisma em `prisma/schema.prisma`, então a
migração para um backend real é mecânica, não uma reescrita:

1. As interfaces em `lib/types.ts` correspondem aos models do Prisma (mesmos
   campos, com enums em minúsculo em vez de maiúsculo).
2. `lib/store/data-context.tsx` centraliza toda leitura/escrita de tarefas,
   comentários e logs através de um único `useReducer`/`useState`. Ao trocar
   para um backend real, cada função exposta pelo contexto
   (`moveTaskStatus`, `updateTask`, `addComment`, `addAttachment`,
   `createTask`) vira uma chamada a uma API Route/Server Action que executa a
   mesma operação via Prisma Client, mantendo a mesma assinatura para os
   componentes.
3. `lib/store/auth-context.tsx` simula sessão via `localStorage` guardando o
   `userId` selecionado na tela de Login. Para produção, substituir por
   NextAuth (ou Clerk/Supabase Auth) preservando o mesmo hook `useAuth()` e o
   campo `currentUser`.

## Stack

- **Next.js 14 (App Router) + TypeScript** — roteamento por pastas,
  server/client components.
- **Tailwind CSS** com tokens de cor via CSS variables (`app/globals.css`),
  permitindo trocar a paleta de marca em um único lugar.
- **Radix UI primitives** (`@radix-ui/react-*`) por trás dos componentes em
  `components/ui/*`, no padrão shadcn — acessíveis e sem dependência de um
  registro externo.
- **@dnd-kit** para o drag-and-drop do Kanban.
- **react-hook-form + zod** para os formulários (Nova Tarefa).
- **cmdk** para o command menu (Ctrl+K/Cmd+K).
- **next-themes** para o Light/Dark mode.
- **date-fns** (locale pt-BR) para formatação de datas.
- **@react-pdf/renderer** para gerar o PDF do contrato no navegador
  (`components/contracts/ContractPdf.tsx`), sem backend.

## Estrutura de pastas

```
app/                      Rotas (App Router)
  login/                  Tela de login mock
  (app)/                  Grupo de rotas autenticadas (Sidebar + guarda de sessão)
    home/                 Home (varia por perfil)
    projetos/              Kanban / Lista / Calendário / Minha Semana
    crm/                   Tabela de clientes + ficha do cliente
    financeiro/            Módulo Financeiro completo (8 abas — ver seção própria)
    agenda/, arquivos/, relatorios/, configuracoes/
                           Stubs da Fase 2
components/
  ui/                      Primitivos (Button, Dialog, Sheet, Tabs, Table...)
  layout/                  Sidebar, Topbar, Breadcrumbs, CommandMenu, guardas de rota
  tasks/                   Kanban, List, Calendar, Week, TaskSlideOver, Briefing
  home/                    Widgets da Home
  crm/                     Tabela e ficha de cliente
  financeiro/              Serviços, Calculadora, Orçamentos, Contratos, Caixa,
                           Pagamentos da Equipe, Cobranças, Visão Geral (+ charts/)
  contracts/               ContractPdf.tsx (documento @react-pdf/renderer)
lib/
  types.ts                 Tipos espelhando o schema Prisma
  mock-data/               "Banco de dados" mockado (clients, users, tasks, services,
                           quotes, contracts, cashflow, team-payments...)
  store/                   Contexts de dados e autenticação
  permissions.ts           Regras de acesso por papel
  business-rules.ts        Regras de negócio de transição de status/briefing
  task-filters.ts          Filtros rápidos (Atrasadas, Hoje, etc.)
  billing.ts               Cobranças recorrentes (deriva de Contract assinado)
  pricing.ts               Motor de cálculo da Calculadora de Serviços
  financial-analytics.ts   Seletores dos 6 gráficos da Visão Geral Financeira
  contracts.ts             Preenchimento de {{variavel}} do ContractTemplate
prisma/schema.prisma       Documentação do modelo de dados completo (Fase 2 incl.)
```

## Papéis e permissões

Papéis: `admin`, `gestor`, `designer`, `copywriter`, `financeiro`
(`lib/types.ts`). A matriz de permissões vive em `lib/permissions.ts`
(`can(role, action)`), consultada pelos componentes para decidir o que
mostrar/habilitar (ex.: toggle "mostrar todos os clientes" no modal de nova
tarefa é exclusivo de `admin`).

## Regras de negócio

Centralizadas em `lib/business-rules.ts`:

- `canTransitionStatus(task, nextStatus)` — bloqueia mover para
  **Revisão Interna** sem link de entrega válido, mover para **Em Produção**
  sem responsável, ou sair do **Backlog** sem deadline. Usado tanto no
  drag-and-drop do Kanban (`components/tasks/KanbanBoard.tsx`) quanto na troca
  de status pelo seletor no slide-over (`components/tasks/DetalhesTab.tsx`).
- `isBriefingComplete(task)` / `missingBriefingReasons(task)` — usado para o
  badge de "Briefing incompleto" nos cards e na Home do membro.

Todas as mutações passam por `lib/store/data-context.tsx`, que também grava
entradas em `TaskActivityLog` automaticamente (mudança de status, link de
entrega adicionado, responsável alterado, comentário) — é a mesma
responsabilidade que um middleware/service de backend teria.

## List View avançada (Projetos e Demandas)

A visão "Lista" separa dois conceitos que não devem se misturar:

- **Filtros rápidos** (`lib/task-filters.ts::applyQuickFilter`) decidem
  **quais** tarefas aparecem (Minhas Tarefas, Atrasadas, Sem Link de
  Entrega...). Vivem na barra de filtros em `app/(app)/projetos/page.tsx`,
  compartilhada pelas 4 abas (Kanban/Lista/Calendário/Minha Semana).
- **Controles de Visualização** (`components/tasks/ViewControls.tsx`)
  decidem **como** as tarefas já filtradas são organizadas na tela: Agrupar
  por, Ordem e Mostrar subtarefas. Ficam **dentro** de
  `components/tasks/GroupedTaskListView.tsx`, ou seja, só existem quando a
  aba Lista está ativa — não fazem sentido em Kanban/Calendário/Minha Semana.

Nenhum dos dois filtra/ordena os dados de verdade em `useData()`; são puras
transformações de apresentação sobre o array já recebido via props.

**Motor de agrupamento** — `lib/task-filters.ts::groupTasks(tasks, groupBy,
direction, subtaskMode)`:
- 8 dimensões (`GroupByOption` em `lib/types.ts`): status/prioridade usam a
  ordem de workflow já existente (`STATUS_ORDER`/`PRIORITY_ORDER`); data de
  vencimento usa buckets relativos via `dueDateBucket()` (`lib/utils.ts`) —
  Atrasado/Hoje/Esta semana/Este mês/Mais tarde/Sem prazo; as demais
  (cliente/campanha/responsável/etiquetas/tipo de tarefa) ordenam
  alfabeticamente com um bucket "Sem X" sempre por último. Tipo de tarefa usa
  as tags de categoria `"tipo"` de `lib/mock-data/tags.ts`.
- Uma tarefa com **múltiplos** responsáveis ou tags aparece replicada em cada
  grupo correspondente (mesmo comportamento do ClickUp) — nunca reduzida ao
  primeiro valor.
- `SubtaskDisplayMode` (`lib/types.ts`) muda a própria lógica de agrupamento,
  não só a exibição:
  - **collapsed/expanded**: só tarefas-mãe (`!parentTaskId`) entram no
    agrupamento, usando os *próprios* campos da mãe — uma subtarefa com
    status diferente da mãe continua "morando" dentro dela. A diferença entre
    os dois é puramente visual (contador + expansão manual por linha vs.
    subtarefas sempre visíveis e indentadas).
  - **separate**: mães e subtarefas viram linhas independentes, cada uma
    agrupada pelos **seus próprios** campos — é o único modo em que uma
    subtarefa aparece em um grupo diferente do da mãe. Toda subtarefa nesse
    modo carrega uma nota "Subtarefa de: {mãe}" (`TaskRowData.parentLabel`).
  - Limitação conhecida: em collapsed/expanded, se um filtro rápido ou a
    busca elimina a tarefa-mãe, as subtarefas dela somem junto (a mãe não
    existe na lista filtrada para servir de contexto). Use "Separar" para ver
    subtarefas cuja mãe não passa no filtro atual.
- `components/tasks/TaskGroup.tsx` renderiza um grupo (cabeçalho recolhível +
  linhas) dentro de uma única `<Table>` compartilhada em
  `GroupedTaskListView.tsx` — replica a estrutura do ClickUp (cabeçalho de
  colunas único, seções como divisores), em vez de uma tabela por grupo.
  `components/tasks/TaskListView.tsx` hoje só exporta `TaskRow` (uma linha),
  reaproveitada tanto para tarefas normais quanto para subtarefas
  indentadas/independentes.
- Preferência (`groupBy`/`sortDirection`/`subtaskDisplayMode`) persistida em
  `localStorage` (`loubus.listViewSettings`), mesmo padrão do
  `loubus.adminHomeViewMode` da Home Admin.

## Módulo Financeiro completo

`app/(app)/financeiro/page.tsx` tem 8 abas: **Visão Geral, Cobranças,
Serviços, Calculadora, Orçamentos, Contratos, Caixa, Pagamentos da Equipe**.
Acesso à rota inteira é gated por `RequireFinanceiroAccess` (admin/gestor/
financeiro; designer/copywriter nunca acessam — nem o item de menu aparece).

Fluxo comercial completo: **CRM → Calculadora (monta um orçamento a partir do
catálogo de Serviços) → Orçamento aprovado → Contrato (PDF via
@react-pdf/renderer) → assinatura → Cliente "Ativo" → Cobrança recorrente**.

### Funil comercial do cliente

`Client.commercialStatus` (`ClientCommercialStatus`, 9 valores) substituiu o
antigo `churnStatus` (4 valores) — os 4 antigos (ativo/pausado/cancelado/
em_risco) são os 4 últimos estágios do funil completo: `lead` →
`em_negociacao` → `proposta_enviada` → `contrato_gerado` →
`aguardando_assinatura` → `ativo` / `pausado` / `cancelado` / `em_risco`.
`lib/constants.ts::PRESALE_COMMERCIAL_STATUSES` marca os 5 primeiros — as
ações que avançam o funil (`updateQuoteStatus`, `convertQuoteToContract`,
`markContractSent`, `markContractSigned` em `data-context.tsx`) só tocam o
status do cliente enquanto ele está numa dessas 5 fases, nunca sobrescrevendo
um cliente já ativo/em_risco/pausado/cancelado — assim um contrato adicional
vendido para um cliente recorrente existente não reseta o status dele.

### Serviços, Calculadora e o motor de precificação

`Service` (`lib/mock-data/services.ts`) é o catálogo: nome, categoria, horas
estimadas e 4 custos internos (`internalHourlyCost`/`toolCost`/`aiCost`/
`freelancerCost`) — só quem tem a permissão `view_internal_costs` (hoje só
`admin`) vê esses 4 campos, em `ServiceForm`/`ServiceDetailsDrawer`/
`CalculatorResult`/`QuoteDetailsDrawer`.

`lib/pricing.ts` é o motor de cálculo, funções puras e encadeadas — cada
etapa exposta separadamente para a UI mostrar a composição completa (nunca só
o preço final):

```
custo base (Σ horas×custoHora + ferramentas + IA + freelancer, por item)
  → × multiplicador de complexidade (baixa=1 / média=1.15 / alta=1.35)
  → × multiplicador de urgência (normal=1 / urgente=1.15 / expresso=1.3)
  → + margem desejada (markup sobre o custo, não fração do preço)
  → − desconto (%)
  = preço final do orçamento
```

`buildQuoteCalculation(...)` retorna todos os 5 valores intermediários.
`ServiceCalculator.tsx` monta a lista de itens (`SelectedServicesList`),
ajusta complexidade/urgência/margem/desconto, mostra o resultado
(`CalculatorResult` — omite a composição interna se `view_internal_costs`
faltar, mostrando só o preço final) e salva como `ServiceQuote` em rascunho
via `QuoteSaveDialog`.

### Orçamentos e Contratos

`ServiceQuote.status`: rascunho → enviado → aprovado/recusado → convertido em
contrato. `QuotesTable`/`QuoteDetailsDrawer` fazem essa progressão
(`updateQuoteStatus`); um orçamento aprovado ganha um botão "Converter em
contrato" que cria um `Contract` (`convertQuoteToContract` em
`data-context.tsx`), herdando `finalPrice`/`billingDay` do cliente.

`Contract.status`: rascunho → gerado → aguardando_assinatura → assinado (ou
cancelado). O PDF é gerado sob demanda em
`components/financeiro/ContractDetailsDrawer.tsx` via `@react-pdf/renderer`
(`pdf(<ContractPdf content={...} />).toBlob()`, URL de objeto local — nunca
persiste em storage real nesta fase) a partir de
`lib/contracts.ts::fillContractTemplate`, que substitui `{{variavel}}` do
`ContractTemplate.content` por dados reais do contrato/cliente — nunca
cláusulas geradas por IA. `markContractSent` move o cliente para
"Aguardando assinatura" (se ainda em pré-venda); `attachSignedContract`
recebe um link (colado manualmente, sem upload real); `markContractSigned`
move o cliente para "Ativo" e é o gatilho que passa a incluí-lo na cobrança
recorrente. Todo o histórico de ações fica em `ContractActivityLog`.

**Armadilha evitada**: os drawers de detalhe (`ContractDetailsDrawer`,
`QuoteDetailsDrawer`, `ServiceDetailsDrawer`) nunca guardam o objeto
selecionado em si no `useState` das tabelas — só o `id`. O objeto exibido é
sempre resolvido do array **ao vivo** de `useData()` a cada render
(`contracts.find(c => c.id === selectedId)`). Guardar o objeto por valor
prendia o drawer no snapshot do clique, então ações sequenciais dentro da
mesma sessão do drawer (gerar PDF → marcar enviado → anexar assinatura →
marcar assinado) não atualizavam a UI sem fechar e reabrir.

### Cobranças — agora derivada de Contract, não de Client direto

**`status` continua sempre derivado, nunca armazenado como fonte de
verdade.** `lib/billing.ts::deriveBillingStatus(record, client, today)`
decide o `BillingStatus` a partir de `dueDate`, `paidAt` e
`client.commercialStatus` (pausado/cancelado do cliente sempre vence; depois
`paidAt` preenchido vira "recebido"; senão a distância até `dueDate` decide
em_atraso/vence_hoje/a_vencer/pendente).

`lib/billing.ts::generateBillingRecords(contracts, clients, referenceMonth)`
gera 1 registro por **`Contract` com `status === "assinado"`** (não mais 1
por `Client` direto) — só quem tem contrato assinado entra em cobrança, os 5
estágios de pré-venda nunca geram registro. Um cliente pausado com contrato
assinado ainda gera o registro (mantém histórico — "pausar" não cancela o
contrato), só fica escondido por padrão na tabela (toggle "Mostrar
pausados/cancelados" revela, mesmo comportamento de antes da migração).

`markBillingReceived(recordId, userId, paidAt?)` aceita uma data explícita —
`MarkAsPaidDialog.tsx` deixa o usuário confirmar a data real do recebimento
em vez de sempre usar "agora". `BillingHistory.tsx` mostra o histórico de
`BillingReminderLog` daquele registro. **Não há envio real de lembrete** —
`ReminderModal.tsx` só monta a mensagem (`buildReminderMessage`) e, ao clicar
"Copiar mensagem", copia + registra no mesmo clique. Automação via
WhatsApp/Gmail/Evolution API é Fase 2 — ver `docs/ROADMAP.md`.

### Caixa e Pagamentos da Equipe

`CashFlowEntry` (entrada/saída, com categoria e status previsto/realizado) é
o livro-caixa: 1 lançamento "recorrente" por contrato assinado por mês (seed
+ gerado manualmente via `CashFlowForm`), mais saídas soltas (ferramentas,
impostos, freelancer, equipe). `registerTeamPayment` (Pagamentos da Equipe)
cria automaticamente um `CashFlowEntry` tipo saída/categoria equipe
correspondente — nenhum pagamento à equipe fica de fora do caixa.

### Visão Geral — 6 gráficos

`components/financeiro/FinancialOverview.tsx` + `lib/financial-analytics.ts`
(seletores puros, mesmo princípio de `lib/analytics.ts` — sempre a partir dos
arrays ao vivo de `useData()`): `RevenueComparisonChart` (prevista/recebida/
em aberto), `CostCompositionChart` (donut por categoria de saída),
`BillingStatusChart` (reaproveita `deriveBillingStatus`, nunca duplica a
regra), `MonthlyFinancialEvolutionChart` (linha — só o mês atual é dado real,
os 3 anteriores são a mesma base projetada para trás, rotulado como
"estimativa" na própria UI), `RevenueByClientChart` (barras horizontais via
contratos assinados), `ContractStatusChart` (donut por status de contrato).

A Home Admin acrescenta 2 tiles ao card **Saúde Financeira** já existente:
"Contratos aguardando assinatura" e "Orçamentos aprovados aguardando
contrato" — ao lado dos tiles de cobrança já existentes.

### Permissões específicas do módulo

`lib/permissions.ts`: `canAccessFinanceiro(role)` (admin/gestor/financeiro)
gate a rota inteira; `manage_commercial` (admin/gestor/financeiro) habilita
criar/editar serviços, enviar/aprovar orçamentos, gerar/enviar/assinar
contratos; `view_internal_costs` (só `admin`) controla a visibilidade dos 4
campos de custo interno do serviço e da composição de preço no orçamento —
`gestor` e `financeiro` veem o preço final/sugerido, nunca a composição
interna.

## Camada de Analytics Visual (Home Admin)

A Home do Administrador tem três modos de visualização — **Cards**, **Gráficos**
e **Misto** (padrão) — alternados por `components/home/HomeViewToggle.tsx` e
persistidos em `localStorage` (`loubus.adminHomeViewMode`). Os gráficos usam
[Recharts](https://recharts.org) (v3).

**Reatividade, não dado fixo.** Os gráficos nunca leem `lib/mock-data/*`
diretamente. Toda agregação vive em `lib/analytics.ts` como funções puras
(`getStatusDistribution`, `getWorkloadByResponsible`, `getFinancialSummary`,
`getClientStatusDistribution`, `getBottlenecks`, `getOperationTotals`) que
recebem os arrays **ao vivo** de `useData()` e são recalculadas via `useMemo`
nos componentes de `components/charts/*`. Mover uma tarefa no Kanban, criar uma
tarefa ou um cliente atualiza `data-context.tsx` e, por consequência, todo
gráfico que depende daquele array — sem esse desenho os gráficos ficariam
presos no snapshot inicial dos dados mockados.

**Tema dos gráficos — sem hook, sem JS.** Recharts aceita qualquer string CSS
válida em `fill`/`stroke`, então em vez de resolver cores em runtime com
`getComputedStyle`, os componentes de gráfico referenciam diretamente as CSS
custom properties do app (`hsl(var(--primary))`, `hsl(var(--success))`, etc.,
mais 7 novas variáveis `--chart-cat-1..7` em `app/globals.css` para a paleta
categórica de status). O navegador resolve isso no momento da pintura, então
trocar de tema (a classe `.dark` no `<html>`) já atualiza os gráficos sozinho.
Ver `components/charts/chart-tokens.ts`.

**Paleta e cor por finalidade** (seguindo a skill de dataviz do ambiente,
validada com `scripts/validate_palette.js` para bandas de luminosidade, croma
e separação CVD):
- **Categórica** (identidade, 7 status distintos): os 7 slots dedicados
  `--chart-cat-1..7`, ordem fixa (nunca reordenar por gráfico) — usada só no
  donut de "Tarefas por status".
- **Semântica/status** (bom·neutro·alerta·crítico): reaproveita os tokens que
  já existem no design system (`--success`/`--warning`/`--destructive`/
  `--muted-foreground`), os mesmos das Badges do CRM — usada no donut de
  clientes por status comercial e na severidade do gráfico de gargalos.
- **Magnitude de série única** (comparar uma métrica entre categorias, sem
  identidade a distinguir por cor): um hue neutro só, `--primary` — usada nas
  barras de "tarefas por responsável" e nas 4 barras neutras do resumo
  financeiro (a 5ª, "Saldo previsto", é a única com sinal/polaridade e por
  isso usa `--success`/`--destructive` conforme o valor).

**Componentes** (`components/charts/`):
- `ChartCard.tsx` — moldura (título + altura fixa); cada gráfico gerencia seu
  próprio `ResponsiveContainer` do Recharts internamente (necessário quando o
  gráfico compõe um donut com legenda ao lado).
- `OperationStatusChart.tsx`, `ClientStatusChart.tsx` — donuts.
- `TasksByResponsibleChart.tsx`, `FinancialSummaryChart.tsx`,
  `BottlenecksChart.tsx` — barras.

## Convertendo para produção (Postgres + Prisma + NextAuth real)

1. Rodar `npx prisma migrate dev` com `prisma/schema.prisma` contra um Postgres real.
2. Escrever um seed (`prisma/seed.ts`) que insere os mesmos registros hoje
   hardcoded em `lib/mock-data/*.ts` — os campos já correspondem 1:1.
3. Substituir as funções de `data-context.tsx` por chamadas a API Routes
   (`app/api/tasks/[id]/status/route.ts` etc.) que chamam Prisma Client e
   aplicam as mesmas `business-rules.ts` no servidor (a validação de negócio
   deve ser duplicada no backend — o front não é fonte de verdade).
4. Substituir `auth-context.tsx` por NextAuth (Credentials ou outro provider),
   mantendo a mesma interface `useAuth()`.
5. Trocar os links de Drive mockados (`drive.google.com/drive/folders/<slug>`)
   pela integração real com Google Drive API.
