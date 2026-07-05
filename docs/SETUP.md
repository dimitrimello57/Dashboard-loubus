# Setup — Painel Interno Loubus

## Pré-requisitos

- Node.js 18+ (testado com Node 24)
- npm

## Rodando localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`. Não é necessário configurar `.env`, banco de
dados ou provedor de autenticação — este MVP roda inteiramente com dados
mockados em memória (ver `docs/ARCHITECTURE.md`).

## Login

Na tela de login, clique em qualquer usuário mockado para entrar com aquele
perfil (Admin, Gestor/PMO, Designer, Copywriter, Financeiro). A sessão fica
salva no `localStorage` do navegador — "Sair" no menu do avatar (parte
inferior da sidebar) encerra a sessão.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção (também valida os tipos TypeScript)
- `npm run start` — serve o build de produção
- `npm run lint` — lint do Next.js

## Dados de demonstração

Todos os dados (clientes, usuários, campanhas, tarefas, comentários, logs)
estão em `lib/mock-data/*.ts`. Editar esses arquivos é a forma mais rápida de
ajustar o cenário de demonstração. As mutações feitas em tela (mover tarefa no
Kanban, comentar, criar tarefa) vivem só em memória do navegador — um refresh
completo da página volta ao estado inicial dos arquivos mockados.
