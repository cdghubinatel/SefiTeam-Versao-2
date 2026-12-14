# CLAUDE.md

Contexto para o Claude Code neste repositório. Regras de negócio no `README.md`; detalhes em `docs/` (`modelo-banco.md`, `autenticacao.md`, `roadmap.md`) e em `back/README.md`.

## Forma de trabalho

Atue como engenheiro de software sênior: o objetivo é código de alta qualidade, no padrão de projetos modernos, e não apenas código que funciona.

**Antes de implementar**

- Ler os docs e o código relacionados antes de propor qualquer coisa. Seguir os padrões já estabelecidos no projeto.
- Levantar **todas** as dúvidas de negócio e de engenharia (tecnologia, modelagem, contrato da API, regras, casos de borda) e perguntar. Cada pergunta vem com uma **recomendação** e o motivo. Não assumir decisões que são do usuário ou do grupo.
- Para um módulo novo, apresentar um plano curto (o que será feito, arquivos, decisões) e esperar a confirmação antes de codar.
- **Não adicionar dependência, mudar a stack nem alterar uma decisão já documentada sem perguntar.** Ao sugerir uma lib, conferir no npm a versão atual e a compatibilidade com a stack.

**Durante**

- Trabalhar em **entregas pequenas**. Ao fim de cada uma, parar e esperar o usuário validar antes de seguir. O usuário aprova cada edição de arquivo manualmente.
- Toda funcionalidade nova vem com testes: unitários para regras do service e de integração para as rotas, cobrindo os casos de erro e de borda, não só o caminho feliz. Ao corrigir um bug, primeiro escrever o teste que o reproduz.
- Evitar gambiarras. Se um workaround for inevitável, explicar o porquê, comentar no código e registrar no doc pertinente.
- Quando algo der errado, investigar a causa raiz antes de corrigir.

**Ao entregar**

- Antes de dizer que terminou, rodar `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test:coverage` (testes + cobertura mínima, como no CI) e `npm run build`, e testar a funcionalidade de ponta a ponta (API rodando / Swagger).
- Relatar com honestidade: o que foi feito, o que foi verificado, o que não foi verificado e quais decisões foram tomadas. Destacar as decisões que o usuário deve revisar.
- Atualizar a documentação afetada (`docs/`, READMEs, este arquivo) e o `docs/roadmap.md`.
- Explicar em linguagem simples quando o usuário pedir. Ele também quer entender o que o código faz do ponto de vista de quem usa o sistema e programa.

**Regras fixas**

- **Não rodar git que altere o repositório** (commit, push, branch, stash, checkout, merge). Quem faz isso é o usuário. Comandos de leitura (`git status`, `git diff`) podem ser usados.
- Ao fim de cada entrega validada, o usuário costuma pedir: (1) sugestão de branch; (2) lista de commits (título em Conventional Commits, em inglês, + arquivos); (3) descrição do PR num `.md` para copiar, sem emojis, no template do grupo (`.github/pull_request_template.md`: Por quê? / O que foi feito? / Pontos de atenção / Como testar? / Testes realizados / Checklist com "Reconhecimento de uso de IA" / Comentários / Evidências).
- Conversa e documentação em **português**. No código: domínio em português (`usuario`, `papel`, `edicao`), termos técnicos em inglês (`routes.ts`, `service.ts`, `plugins/`).

## Back-end (`back/`)

Comandos (rodar dentro de `back/`; o Docker precisa estar ligado para banco e testes):

```bash
docker compose up -d     # na raiz: PostgreSQL
npm run dev              # API em http://127.0.0.1:3333, Swagger em /docs
npm test                 # Vitest (integração usa o banco sefiteam_test)
npm run typecheck && npm run lint && npm run format:check
npm run db:migrate       # nova migration / aplicar no banco local
npm run db:seed          # admin a partir de ADMIN_LOGIN / ADMIN_SENHA
npm run db:seed:demo     # edições DEMO (ativa) e DEMO 2025/1, 2025/2 (finalizadas), 40 alunos e grupos (teste manual)
npm run simular          # simula alunos e admin usando a API de dev no ar (87 passos); recria o seed no fim
```

Convenções:

- **ESM**: imports relativos com extensão `.js` (`from './config/env.js'`); `verbatimModuleSyntax` ligado → imports só de tipo usam `import type`.
- Módulos em `src/modules/<dominio>/`: `schemas.ts` (Zod) → `routes.ts` (rotas + validação) → `service.ts` (regras, recebe `{ prisma }` como dependência, sem saber de HTTP).
- **Toda rota exige token por padrão.** Rota pública: `config: { publica: true }`. Restrição por papel: `config: { papeis: ['ADMIN'] }`. O usuário logado fica em `request.usuario`.
- Erros: lançar subclasses de `AppError` (`src/shared/errors/app-error.ts`); a resposta sai como `{ erro: { codigo, mensagem, detalhes? } }` (`detalhes` só em `VALIDACAO`). Novos códigos devem entrar na tabela de `docs/autenticacao.md`.
- Mensagens de validação do Zod em **pt-BR**: `z.config(z.locales.ptBR())` em `src/config/zod.ts`, primeiro import de `config/env.ts` e dos seeds. Nos testes, calcular a mensagem esperada com `mensagemDoZod` (`src/test/zod.ts`), nunca comparar o texto fixo da tradução.
- Schemas de resposta com Zod em todas as rotas (eles geram o Swagger); erros documentados com `erroSchema`.
- Testes `*.test.ts` ao lado do código, importando de `'vitest'`. Unitários mockam o Prisma; os de integração usam `buildApp()` + `app.inject()` e `src/test/db.ts` (`limparBanco`, `criarUsuario`). Módulo com muitas rotas: um arquivo de integração por rota, `routes.<rota>.test.ts`, com o que é comum em `src/test/` (ex.: `requisicaoComo` em `http.ts`, `criarCenarioDeGrupos` em `db.ts`).
- Não existe e-mail. O login é `usuario.login` (único), sempre gravado com `normalizarLogin` (sem espaços, maiúsculas): do aluno, `loginDoAluno({ curso, matricula })` (ex.: `GES589`); do admin, `ADMIN_LOGIN`. A senha do aluno é `senhaDoAluno({ nome })` (primeira palavra do nome, ex.: `MARIA`), comparada sem diferenciar maiúsculas nem acentos; a do admin, exata. Tudo em `src/modules/auth/service.ts`. O login do aluno não tem segurança de propósito (decisão do grupo, ver `docs/autenticacao.md`).
- Planilha da edição: uma aba por Física (nome da aba = `fisica.codigo`, ex.: `Fis1`), colunas Curso (sigla), Matricula, Aluno e Turma. **O front lê a planilha**; a API recebe tudo em JSON numa rota única (`POST /admin/edicoes`), sem multipart nem lib de `.xlsx` no back, e valida tudo de novo (regras puras em `modules/edicoes/regras.ts`, erros de planilha todos de uma vez via `new DadosInvalidos([...])`, `campo` = código da Física). Ver `docs/edicoes.md`.
- Hash da senha de aluno: sempre `hashDaSenhaDoAluno(senhaDoAluno(...))` (argon2 de custo baixo, de propósito; ver `docs/autenticacao.md`), nunca `argon2.hash` direto. Admin continua com o custo padrão.
- Testes que precisam de edição/Física/turma/inscrição/grupo: helpers `criarEdicao`, `criarFisica`, `criarAluno`, `inscrever`, `criarGrupo` em `src/test/db.ts`.
- Busca de alunos por texto: ignora acentos com `unaccent` via `$queryRaw` (ver `alunosDaBusca` em `modules/grupos/service.ts`). Em qualquer `LIKE`/`contains`, passar o texto por `escaparLike` (`src/lib/prisma.ts`), senão `%` e `_` viram curingas.
- Regras que dependem de contagem ou de prazo (máximo de integrantes, quantidade de grupos, prazo, multiturma) ficam no service, **dentro de transação**, que começa com `travarFisica(tx, fisicaId)` (`SELECT ... FOR UPDATE` na Física; ver `docs/grupos.md#concorrência`). Toda ação nova que altera grupos precisa disso, e de um teste de concorrência com `Promise.all`. Em rota por grupo: `fisicaDoGrupo` antes da transação e reler o grupo depois do lock.
- Grupos, aluno × admin: o aluno só age na edição ativa e até o prazo; o admin, em qualquer edição e sem prazo, mas respeitando máximo e turma. Rota usada pelos dois (`papeis: ['ALUNO', 'ADMIN']`) chama uma função do service por papel (ex.: `adicionarIntegrantesComoAluno` / `...ComoAdmin`), com o núcleo comum separado (`incluirNoGrupo`). Prefixo de rota: **só do admin → `/admin/...`** (ex.: `GET /admin/grupos`, `DELETE /admin/grupos/:grupoId/integrantes/:alunoId`); do aluno ou usada pelos dois → sem prefixo (ex.: `POST /grupos/:grupoId/integrantes`). Sem `edicaoId`, as leituras do admin usam a última edição criada, mesmo finalizada: usar `edicaoDoAdmin(prisma, edicaoId?)` (`modules/edicoes/service.ts`), que também dá o `404` da edição inexistente. Edição antiga é só consulta; as escritas do admin sobre alunos valem só na atual.
- Validação que só o service consegue fazer (ex.: depende do usuário logado): lançar `DadosInvalidos(campo, mensagem)`, que sai como `400 VALIDACAO` com `detalhes`, igual à do schema.

Armadilhas conhecidas:

- **TypeScript fixado em `~6.0`**: o `typescript-eslint` ainda não suporta a 7.
- **Prisma fixado em `7.10.0`**: a tag `latest` do npm aponta para uma RC da 8. Não aplicar `npm audit fix --force` (rebaixa o Prisma para a 6). As vulnerabilidades apontadas (`mysql2`, `deepmerge-ts`) vêm do pacote `prisma` (CLI). Ele é _peer dependency_ do `@prisma/client`, então **também é instalado em produção** (`npm ci --omit=dev`), o que serve para rodar o `prisma migrate deploy`. O risco real é baixo: não usamos MySQL, e o `deepmerge-ts` é dependência do `@prisma/config` (carregamento de configuração do CLI), não do código da API. Acompanhar a correção nas versões 7.x pelo Dependabot.
- **`vite` declarado nas devDependencies de propósito** (peer do Vitest; ver `back/README.md`). Sem ele, o `npm install` apaga do lock os binários nativos do rolldown/lightningcss e o Vitest quebra. Depois de instalar um pacote, conferir no `git diff package-lock.json` se só entrou o que devia.
- O `CHECK(minimo_integrantes <= maximo_integrantes)` está escrito à mão na migration inicial. Ao gerar migrations, conferir que o Prisma não tentou removê-lo.
- Apagar grupo: a FK `(grupo_id, fisica_id)` é `ON DELETE RESTRICT`; desvincular os integrantes antes, na mesma transação.
- URLs do banco usam **`127.0.0.1`**, não `localhost` (na máquina do usuário, outro processo escuta em `::1:5432`).
- O usuário costuma deixar `npm run dev` rodando na porta 3333. Para testar a API compilada, usar outra porta (`PORT=3399`).
- Depois de mudar o `schema.prisma`, rodar `npm run db:generate` e reiniciar o `npm run dev`.
- `ADMIN_SENHA` precisa ter 16+ caracteres, senão o `db:seed` falha (o valor do `.env.example` é recusado de propósito).
- O ESLint usa regras com tipos (`recommendedTypeChecked`), inclusive nos testes: promise solta precisa de `await`, `.catch` ou `void` explícito, e `any` não passa. Nos testes, tipar o corpo com `resposta.json<T>()` (com `z.infer` do schema da rota) e ler erros com `erroDa(resposta)` (`src/test/http.ts`).
- **CORS**: o `@fastify/cors` libera só GET, HEAD e POST por padrão. Os métodos ficam listados em `src/app.ts` (com teste em `app.test.ts`); uma rota com método novo (ex.: PATCH) precisa entrar na lista, senão o navegador bloqueia a chamada do front (o Swagger e o `app.inject` não passam pelo CORS e não percebem).
- A API escuta em `HOST` (padrão `127.0.0.1`) e o Postgres do compose só em `127.0.0.1`: não expor dev na rede local/VPN.

## Front-end (`front/`)

Em construção, em 15 entregas (lista e andamento em `docs/roadmap.md`, seção Front-end). Stack: React 19 + TypeScript + Vite 8 + React Router (modo data, SPA) + Tailwind CSS v4 + TanStack Query v5 + Headless UI (Modal) + Phosphor (ícones); testes com Vitest + Testing Library + MSW; telas e rotas em `front/README.md`; design no Figma (link no `README.md`). O token fica no `localStorage` e vai em `Authorization: Bearer <token>`; `401` → apagar o token e ir para `/login`; `403` → tela "sem acesso" (sem deslogar).

```bash
npm run dev              # dentro de front/: http://localhost:5173 (a API libera essa origem no CORS)
npm run typecheck && npm run lint && npm run format:check && npm run test:coverage && npm run build
```

Convenções:

- **Mesmo padrão do back**: ESLint com `recommendedTypeChecked` (+ `react-hooks` e `react-refresh`), Prettier igual, TypeScript `~6.0`, imports relativos com `.js`, `import type` para tipos, cobertura mínima igual. Não trocar pelo oxlint/TS 7 do template novo do Vite (decisão de 2026-12-14).
- **Componentizado**: os componentes do Figma (Botão, Faixa, Card de estado, Status, Modal, Header) viram componentes em `src/components/`, e as telas em `src/pages/` só os montam. Só cores e estilos que existem no Figma: os tokens ficam no `@theme` de `src/styles/index.css`, com a paleta padrão do Tailwind desligada (`bg-red-500` não existe; usar `bg-danger-bg`, `text-neutral-600`...). Fonte Nunito Sans (`@fontsource-variable`, sem Google Fonts). Arredondamento: `rounded-lg` (botão, campo), `rounded-2xl` (card, modal), `rounded-full` (pill, avatar).
- Testes `*.test.ts(x)` ao lado do código, importando de `'vitest'`; telas testadas por papel/texto (`screen.getByRole`) e `user-event`; API simulada com MSW (`server.use(...)` de `src/test/server.ts`). Requisição sem resposta registrada falha o teste (MSW 3: `onUnhandledFrame: 'error'`).
- **API**: sempre por `requisicao<T>()` (`src/api/cliente.ts`), nunca `fetch` direto; erros chegam como `ErroDaApi` e o front decide pelo `codigo`. Leituras e ações pelo TanStack Query (`criarQueryClient` em `src/api/query-client.ts`). Endereço em `VITE_API_URL` (dev: `http://127.0.0.1:3333`).
- **Tipos da API vêm do back**: em `src/api/tipos.ts`, `import type` dos schemas Zod (`@back/modules/<dominio>/schemas.js`) com `z.infer`. Nunca escrever à mão o formato de uma resposta, e nunca importar valor de `@back/*` (o ESLint recusa). Mudou um schema do back → rodar o `typecheck` do front também.
- Testes da API com `rotaDaApi(...)` e `respostaDeErro(...)` de `src/test/api.ts`.
- **Sessão e rotas**: `useSessao()` (`src/sessao/`) dá o estado (`carregando`, `erro`, `anonimo`, `logado` + `usuario`), `entrar` e `sair`; o usuário fica no cache do TanStack Query (chave `['sessao']`), e sair ou a sessão cair limpa o resto do cache. Rotas em `src/routes/rotas.tsx`, protegidas por `<ExigePapel papel="...">` (sem login → `/login` lembrando a página; outro papel → "sem acesso", sem deslogar). Depois do login, quem redireciona é só a guarda `SoAnonimo` (dois redirecionamentos disputariam o destino).
- Testes de tela: `renderizarApp('/rota')` e `logarComo(usuario)` de `src/test/app.tsx` (app inteiro com `createMemoryRouter`). O `src/test/server.ts` tem uma resposta padrão só para `GET /fisicas/minhas` (vazia), porque todo login de aluno passa pelo dashboard; o teste que precisa de dados usa `server.use(...)`, que tem prioridade.
- Ações (mutations): erro mostrado com `mensagemDoErro` (`src/api/erros.ts`); recarga das listas em `onSettled: () => void queryClient.invalidateQueries(...)`, **sem** devolver a promessa (senão o erro só aparece depois da recarga). Depois de uma ação, um redirecionamento só: quem já redireciona pelo estado dos dados (ex.: o Montar Grupo, quando o aluno tem grupo) leva a mensagem; a ação atualiza o cache (`gravarMeuGrupo`) em vez de chamar `navigate`.
- Tela atrás do `ExigePapel` lê o usuário com `useUsuarioLogado()`. Datas da API pelo `formatarData` (fuso de Brasília), prazo pelo `prazoEncerrado` (`src/lib/formatos.ts`).
- Telas logadas já ganham header, menu e rodapé pelo `ExigePapel` (`LayoutLogado`): a página só monta o conteúdo. Menu por papel em `MENU` (`src/components/Header.tsx`). Estados (sem acesso, não encontrada, carregando, erro) em `src/pages/estados/`, com o `CardDeEstado`.
- Ícones: Phosphor (`@phosphor-icons/react`), só os nomes com sufixo `Icon` (`ListIcon`); os sem sufixo estão obsoletos.
- Modal sempre pelo `Modal` (`src/components/`, Headless UI por baixo), nunca `<dialog>` nativo (não funciona no jsdom). Dropdown pelo `CampoDeSelecao` (`<select>` nativo). Pill pelo `Status`, com a variante pelo significado (`formado`, `naoFormado`, `semGrupo`, `ativa`, `finalizada`).
- Antes de cada tela, conferir em `docs/pendencias-design.md` os itens marcados "fica para o front": um `[x]` ali **não** quer dizer que o front já tem.
