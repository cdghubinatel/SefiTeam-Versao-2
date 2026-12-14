# SefiTeam — Front-end

Interface web do SefiTeam. Design: [Figma](https://www.figma.com/design/I1xx6CkhTr5MQHD0WsgLb7/Sefiteam).

## Stack

- React + TypeScript
- [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/) v4 (plugin `@tailwindcss/vite`): os tokens do Figma (cores, fonte, raios) ficam no `@theme` do CSS. Decisão de 2026-12-08.
- [TanStack Query](https://tanstack.com/query) v5: busca os dados da API (carregando, erro, cache) e atualiza as listas depois de cada ação (`invalidateQueries`). O `fetch`, o token e o tratamento de `401`/`403` ficam no nosso cliente em `src/api/`. Decisão de 2026-12-08.
- Testes: [Vitest](https://vitest.dev/) (o mesmo do back) + [Testing Library](https://testing-library.com/docs/react-testing-library/intro/) (testa as telas como o usuário usa) + [MSW](https://mswjs.io/) (simula a API nos testes, sem o back no ar). Decisão de 2026-12-14.
- Lint e tipos iguais aos do back: ESLint + `typescript-eslint` (`recommendedTypeChecked`) + plugins `react-hooks` e `react-refresh`, Prettier, TypeScript `~6.0` (o `typescript-eslint` ainda não aceita o 7). O template atual do Vite traz oxlint + TypeScript 7; trocamos para manter um padrão só no repositório. Decisão de 2026-12-14.
- Planilha da edição lida no navegador com `read-excel-file` (decisão de 2026-10-29, ver [roadmap](../docs/roadmap.md)).

## Como rodar

Node 24 (o mesmo do back, em `.nvmrc`). Dentro de `front/`:

```bash
npm install
npm run dev              # http://localhost:5173
```

## Estrutura

```
front/
└── src/
    ├── main.tsx
    ├── routes/        # Definição das rotas e proteção por papel
    ├── pages/         # Uma pasta por tela
    ├── components/    # Componentes reutilizáveis (Botão, Step, Card, Pill...)
    ├── api/           # Chamadas à API do back-end
    ├── styles/
    └── test/          # Setup dos testes e a API falsa (MSW)
```

## Telas e rotas

Todas as telas têm versão desktop e mobile no Figma.

| Rota                             | Tela (Figma)                                           | Acesso  |
| -------------------------------- | ------------------------------------------------------ | ------- |
| `/login`                         | Login                                                  | Público |
| `/aluno`                         | Dashboard/Aluno                                        | Aluno   |
| `/aluno/fisicas/:fisicaId/grupo` | Aluno/EntrarEmUmGrupo e Aluno/CriarUmGrupo (abas)      | Aluno   |
| `/duvidas`                       | Aluno/DuvidasFrequentes                                | Aluno   |
| `/admin`                         | Dashboard/Admin (Vazio / Ativo)                        | Admin   |
| `/admin/edicoes/nova`            | Admin/CriarEdição (Upload → Prazo → Físicas → Revisão) | Admin   |
| `/admin/alunos`                  | Admin/ListaAlunos                                      | Admin   |
| `/admin/grupos`                  | Admin/ListaGrupos                                      | Admin   |
| `/admin/duvidas`                 | Admin/DuvidasFrequentes                                | Admin   |

## Scripts

| Script                  | Descrição                                                 |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento                               |
| `npm run build`         | Confere os tipos e gera o build de produção em `dist/`    |
| `npm run preview`       | Serve o build localmente                                  |
| `npm run typecheck`     | Confere os tipos (`tsc -b`)                               |
| `npm run lint`          | ESLint                                                    |
| `npm run format:check`  | Prettier (`npm run format` corrige)                       |
| `npm test`              | Testes (Vitest + Testing Library, API simulada com MSW)   |
| `npm run test:coverage` | Testes com cobertura mínima (a mesma do back), como no CI |

## Testes

- Arquivos `*.test.ts(x)` ao lado do código, importando de `'vitest'` (sem globais, como no back).
- As telas são testadas como o usuário usa: `screen.getByRole(...)` e `@testing-library/user-event`.
- A API é simulada com o MSW (`src/test/server.ts`): cada teste registra as respostas de que precisa com `server.use(http.get(...))`. Requisição sem resposta registrada **falha o teste**, para nenhuma chamada passar despercebida. No MSW 3, essa opção se chama `onUnhandledFrame` (era `onUnhandledRequest`).
