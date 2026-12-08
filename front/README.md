# SefiTeam — Front-end

Interface web do SefiTeam. Design: [Figma](https://www.figma.com/design/I1xx6CkhTr5MQHD0WsgLb7/Sefiteam).

## Stack

- React + TypeScript
- [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/) v4 (plugin `@tailwindcss/vite`): os tokens do Figma (cores, fonte, raios) ficam no `@theme` do CSS. Decisão de 2026-12-08.
- [TanStack Query](https://tanstack.com/query) v5: busca os dados da API (carregando, erro, cache) e atualiza as listas depois de cada ação (`invalidateQueries`). O `fetch`, o token e o tratamento de `401`/`403` ficam no nosso cliente em `src/api/`. Decisão de 2026-12-08.

> O projeto ainda não foi inicializado (`package.json` e dependências serão criados na próxima etapa).

## Estrutura planejada

```
front/
└── src/
    ├── main.tsx
    ├── routes/        # Definição das rotas e proteção por papel
    ├── pages/         # Uma pasta por tela
    ├── components/    # Componentes reutilizáveis (Botão, Step, Card, Pill...)
    ├── api/           # Chamadas à API do back-end
    └── styles/
```

## Telas e rotas

Todas as telas têm versão desktop e mobile no Figma.

| Rota | Tela (Figma) | Acesso |
|---|---|---|
| `/login` | Login | Público |
| `/aluno` | Dashboard/Aluno | Aluno |
| `/aluno/fisicas/:fisicaId/grupo` | Aluno/EntrarEmUmGrupo e Aluno/CriarUmGrupo (abas) | Aluno |
| `/duvidas` | Aluno/DuvidasFrequentes | Aluno |
| `/admin` | Dashboard/Admin (Vazio / Ativo) | Admin |
| `/admin/edicoes/nova` | Admin/CriarEdição (Upload → Prazo → Físicas → Revisão) | Admin |
| `/admin/alunos` | Admin/ListaAlunos | Admin |
| `/admin/grupos` | Admin/ListaGrupos | Admin |
| `/admin/duvidas` | Admin/DuvidasFrequentes | Admin |

## Scripts previstos

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Serve o build localmente |
