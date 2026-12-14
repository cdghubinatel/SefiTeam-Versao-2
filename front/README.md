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

A API precisa estar no ar (ver `back/README.md`). O endereço vem de `VITE_API_URL` (ver `.env.example`); em desenvolvimento, sem ela, o front usa `http://127.0.0.1:3333`. No build de produção ela é obrigatória. A API já libera a origem `http://localhost:5173` no CORS (`CORS_ORIGIN`).

## API (`src/api/`)

- **`requisicao<T>(caminho, { metodo, corpo, query, sinal })`** (`cliente.ts`): envia o token, manda e recebe JSON e converte qualquer falha em **`ErroDaApi`** (`status`, `codigo`, `mensagem`, `detalhes`). O front decide pelo `codigo`, como na tabela de [docs/autenticacao.md](../docs/autenticacao.md#respostas-de-erro). Dois códigos são só do front: `SEM_CONEXAO` (status 0, a API não respondeu) e `RESPOSTA_INVALIDA` (resposta fora do formato da API).
- **Sessão**: `401 TOKEN_AUSENTE`/`TOKEN_INVALIDO` apaga o token e avisa quem se inscreveu em `aoEncerrarSessao` (o app leva para `/login`). `401 CREDENCIAIS_INVALIDAS` (login errado) e `403 SEM_PERMISSAO` **não** deslogam.
- **Token** no `localStorage` (`token.ts`). Por isso o front nunca renderiza HTML vindo do usuário (`dangerouslySetInnerHTML`).
- **Auth** (`auth.ts`): `login` (guarda o token), `usuarioLogado` (`GET /auth/me`) e `logout` (apaga o token mesmo se a API falhar).
- **TanStack Query** (`query-client.ts`): leituras repetem uma vez só em falha de rede ou 5xx (um 4xx daria o mesmo erro); ações nunca repetem sozinhas.
- **Tipos da API vêm do back** (`tipos.ts`): `import type` dos schemas Zod de `back/src/modules/*/schemas.ts`, pelo atalho `@back/*` do `tsconfig.app.json`. Se o back mudar uma resposta, o typecheck do front quebra no ponto exato, e o CI do front também roda quando esses schemas mudam. Só tipos: o ESLint recusa import de valor de `@back/*`, e nada do back entra no build. O `zod` dos arquivos do back resolve para o `node_modules` do front (devDependency, só para os tipos), então o CI do front não instala o back. Decisão de 2026-12-14: os geradores a partir do Swagger foram descartados (`openapi-typescript` não suporta o TypeScript 6; `@hey-api/openapi-ts` trazia dependências vulneráveis).

## Sessão e rotas

- **`useSessao()`** (`src/sessao/`): `estado` (`carregando` enquanto busca o usuário do token, `erro` se a API não respondeu, `anonimo` ou `logado` com o `usuario`), `entrar(dados)` e `sair()`. O usuário fica no cache do TanStack Query; sair, ou a API encerrar a sessão, limpa também o resto do cache (os dados de um usuário não aparecem para o próximo no mesmo navegador).
- **Rotas** em `src/routes/rotas.tsx`:
  - `<ExigePapel papel="ALUNO">` / `"ADMIN"`: sem login, vai para `/login` lembrando a página pedida (volta para ela depois de entrar); com outro papel, mostra "sem acesso" **sem deslogar**.
  - `/login` só para quem não entrou; `/` leva ao início do papel.
  - Depois do login, quem redireciona é só a guarda `SoAnonimo`: dois redirecionamentos disputariam o destino.
  - Rota inexistente: "página não encontrada", dentro do layout para quem está logado e sem o header para quem não está.
- **Layout das telas logadas** (`LayoutLogado`, aplicado pelo `ExigePapel`): header com o logo do SEFITEL (leva ao início) e o menu do papel (admin: Home, Alunos, Grupos, Dúvidas; aluno: Home, Dúvidas) + Sair, conteúdo e rodapé do Inatel. O item da tela atual fica destacado (`aria-current="page"`). No mobile, o menu abre por um botão e fecha pelo botão, pelo Esc, clicando fora ou escolhendo um item.
- **Telas de estado** (`src/pages/estados/`): Sem acesso (403), Página não encontrada (404), Carregando e Erro de conexão (com "Tentar de novo"), todas montadas com o `CardDeEstado`. O Figma não tem essas telas: elas usam os componentes existentes (ver [docs/pendencias-design.md](../docs/pendencias-design.md)).
- Componentes em `src/components/` (Botão e `LinkBotao`, campo de texto, dropdown, Faixa, pill de Status, Card de estado, Modal, Header, rodapé do Inatel), reaproveitados pelas telas em `src/pages/`:
  - **`Modal`**: [Headless UI](https://headlessui.com/) (`@headlessui/react`, do time do Tailwind, sem estilo próprio), que cuida do foco preso no modal e devolvido a quem o abriu, do Esc, do clique fora e de deixar o resto da página inerte. As ações do rodapé (ex.: Cancelar/Confirmar) vêm da tela. Decisão de 2026-12-14: o `<dialog>` nativo não funciona no jsdom dos testes (falta o `showModal`), e escrever isso à mão é fácil de errar em acessibilidade.
  - **`CampoDeSelecao`** (dropdown): `<select>` nativo com a seta do Figma, para filtros e campos dos modais. A lista aberta tem o visual do sistema (no celular, o seletor nativo). Decisão de 2026-12-14.
  - **`Status`** (pill): a cor vem do significado e o texto, da tela. Formado = success, Não formado = warning, Ativa = info, Sem grupo e Finalizada = neutro (cinza, como no Dashboard/Aluno do Figma). Decisão de 2026-12-14.
- **Datas** (`src/lib/formatos.ts`): o prazo vale até 23:59:59 de Brasília, e a API manda 16/06 como `2026-06-17T02:59:59.999Z`. `formatarData` mostra no fuso de Brasília (`16/06/2026`) em qualquer navegador; `prazoEncerrado` compara com o relógio do aparelho (a API confere de novo).
- **Dashboard do aluno** (`/aluno`, `GET /fisicas/minhas`): um card por Física, com a pill "Sem grupo" (e "Montar meu grupo" até o prazo, ou o aviso de procurar o professor depois), "Grupo formado" ou "Grupo não formado" (abaixo do mínimo). Sem edição ativa ou sem Física, o card "Nenhuma Física disponível no momento.". No card do grupo, "Adicionar membros" (some com o grupo cheio ou depois do prazo) abre o modal de busca de colegas, limitado às vagas.
- **Dúvidas do aluno** (`/duvidas`, `GET /duvidas`): perguntas e respostas na ordem do admin, sem subtítulo de edição (as dúvidas são globais). A resposta mantém as quebras de linha e é sempre texto (nunca HTML). Sem dúvidas, o card "Nenhuma dúvida cadastrada ainda.".
- **Montar Grupo** (`/aluno/fisicas/:fisicaId/grupo`), em duas abas (`Tabs` do Headless UI):
  - **Entrar em um grupo** (`GET /fisicas/:id/grupos`): os grupos com vaga e, sem nenhum, o card "Nenhum grupo com vaga no momento", que leva à outra aba.
  - **Criar um grupo**: busca de colegas pela API (`colegas-disponiveis?busca=`, espera 300 ms sem digitar), contador que conta quem cria, seleção travada no máximo e "Criar grupo" desabilitado até o mínimo, com a Faixa "Selecione mais N colegas".
  - Os dois confirmam num modal ("Depois de confirmar, você não poderá sair desse grupo"). Erros da API (vaga ocupada, colega que entrou em outro grupo, prazo) aparecem no modal, e as listas recarregam.
  - Quem já tem grupo, ou chegou depois do prazo, volta ao dashboard.
  - **Um redirecionamento só**: a ação grava o grupo novo no cache (`gravarMeuGrupo`) e entrega a mensagem ao Montar Grupo, que redireciona ao dashboard com a Faixa de sucesso. Um `navigate` na própria ação disputava o destino com esse redirecionamento e perdia a mensagem (o mesmo problema do login, ver "Sessão e rotas").
  - As ações não esperam a recarga das listas (`onSettled: () => void invalidateQueries(...)`): o resultado aparece na hora.
- **Ícones**: [Phosphor](https://phosphoricons.com/) (`@phosphor-icons/react`), sempre pelos nomes com sufixo `Icon` (`ListIcon`, `XIcon`); os nomes sem sufixo estão obsoletos. Decisão de 2026-12-14.

## Estrutura

```
front/
└── src/
    ├── main.tsx
    ├── routes/        # Definição das rotas e proteção por papel
    ├── sessao/        # Usuário logado (useSessao)
    ├── pages/         # Uma pasta por tela
    ├── components/    # Componentes reutilizáveis (Botão, Step, Card, Pill...)
    ├── api/           # Chamadas à API do back-end
    ├── styles/
    └── test/          # Setup dos testes e a API falsa (MSW)
```

## Design (tokens)

Os tokens do Figma ficam no `@theme` de `src/styles/index.css`:

- **Cores**: só as variáveis do Figma (`primary-50/500/600/700`, `neutral-0/50/200/400/600/800` e os pares `success`/`warning`/`danger`/`info` com `-text` e `-bg`). A paleta padrão do Tailwind está desligada (`--color-*: initial`): uma classe como `bg-red-500` não gera nada. Cor nova entra primeiro no Figma, depois no `@theme`. Ex.: `bg-primary-500 text-neutral-0`, `bg-warning-bg text-warning-text`.
- **Fonte**: Nunito Sans, a do site do Inatel, pelo pacote `@fontsource-variable/nunito-sans` (licença OFL). Ela é servida pelo próprio app, sem chamar o Google Fonts, e por isso nenhum dado do aluno vai para terceiros (LGPD). Decisão de 2026-12-14.
- **Arredondamento**: os tamanhos padrão do Tailwind, sem copiar o Figma ao pixel (decisão de 2026-12-14): `rounded-lg` em botões e campos, `rounded-2xl` em cards e modais, `rounded-full` em pills e avatares.
- **Logos**: `src/assets/sefitel.png` (header) e `src/assets/inatel.png` (rodapé), as versões coloridas.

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
- A API é simulada com o MSW (`src/test/server.ts`): cada teste registra as respostas de que precisa com `server.use(http.get(...))`. Requisição sem resposta registrada **falha o teste**, para nenhuma chamada passar despercebida. No MSW 3, essa opção se chama `onUnhandledFrame` (era `onUnhandledRequest`). Para montar as respostas: `rotaDaApi('/auth/me')` e `respostaDeErro(401, 'TOKEN_INVALIDO')` (`src/test/api.ts`).
- O `localStorage` é limpo depois de cada teste (`src/test/setup.ts`).
