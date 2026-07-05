# Roadmap — Fase 2 e além

Esta entrega cobriu o núcleo operacional: autenticação por perfil, Home
(Admin/Membro) — incluindo a camada de analytics visual (gráficos Recharts nos
4 cards da Home Admin, com alternância Cards/Gráficos/Misto, ver
`docs/ARCHITECTURE.md`) —, Projetos e Demandas (Kanban, Lista, Calendário,
Minha Semana, com agrupamento avançado na Lista), slide-over de tarefa com
briefing estruturado, CRM de clientes (incluindo cadastro de novos clientes e
o funil comercial de 9 estágios), e o **módulo Financeiro completo** (8 abas:
Visão Geral, Cobranças, Serviços, Calculadora, Orçamentos, Contratos, Caixa,
Pagamentos da Equipe — fluxo CRM → Calculadora → Orçamento → Contrato (com PDF)
→ Assinatura → Cliente Ativo → Cobrança recorrente; ver `docs/ARCHITECTURE.md`).
O que fica para as próximas fases, sob pedido:

## Fase 2 — Financeiro (o que ainda falta além do que já foi entregue)

- Assinatura eletrônica real de contratos (Clicksign/DocuSign/ZapSign) — hoje
  o link do arquivo assinado é colado manualmente pelo usuário.
- Envio automático de PDF/lembrete por WhatsApp (Evolution API) ou e-mail
  (Gmail) — hoje "Gerar PDF"/"Gerar lembrete" só produz o arquivo/texto e
  copia/registra, nunca envia de verdade.
- Tela **Meus Recebimentos** do membro da equipe (perfil financeiro pessoal:
  PIX, dados bancários, histórico dos próprios `TeamPayment`) — a entidade já
  sustenta isso, só falta a tela.
- Integração bancária real (conciliação automática de recebimentos) e emissão
  de nota fiscal.
- Histórico financeiro real de meses anteriores — `MonthlyFinancialEvolutionChart`
  hoje projeta os 3 meses antes do atual a partir do valor corrente (rotulado
  como estimativa na própria UI); evolução real depende de acumular
  `CashFlowEntry`/`ClientBillingRecord` mês a mês, o que só existe daqui a
  diante.
- Armazenamento real do PDF/arquivo assinado no Google Drive — hoje o PDF
  gerado é um Blob local (URL de objeto, não persiste entre sessões) e o
  arquivo assinado é só um link colado.

## Fase 2 — Agenda

- Integração real com Google Calendar corporativo (puxar eventos de
  briefing, alinhamentos, gravações, vencimentos de contrato e datas de
  faturamento).
- Filtros por cliente, usuário e tipo de evento.

## Fase 2 — Configurações completas

- Gestão de usuários, cargos e permissões via UI (hoje a matriz é estática em
  `lib/permissions.ts`).
- Gestão de tags, status e templates de briefing customizáveis.
- Edição e exclusão de clientes pela UI (hoje só é possível criar um novo
  cliente via `/crm`; alterar ou remover um cadastro existente ainda depende
  de editar `lib/mock-data/clients.ts`).

## Fase 2 — Arquivos e Relatórios

- Central de arquivos consolidando anexos de todas as tarefas por cliente.
- Relatórios de produtividade por designer/copywriter e volume de entregas por
  cliente, com exportação.

## Integrações futuras

- Canva e Figma (hoje aceitos apenas como URL válida no campo de link de
  entrega).
- WhatsApp, Slack/Discord, Gmail, Notion, importação do ClickUp.

## Backend real

- Migrar de dados mockados para PostgreSQL + Prisma (schema já pronto) e
  NextAuth para autenticação real — ver seção "Convertendo para produção" em
  `docs/ARCHITECTURE.md`.

## Portal do cliente externo (mencionado no briefing, não obrigatório no MVP)

- A arquitetura de permissões (`lib/permissions.ts`) já isola o que cada papel
  pode ver; adicionar um papel `cliente_externo` com acesso restrito a
  aprovação de entregas é uma extensão natural, não uma reescrita.
