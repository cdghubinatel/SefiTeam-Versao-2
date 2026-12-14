# Roadmap

O que já está pronto e o que vem a seguir. Atualize este arquivo quando uma etapa for concluída.

## Pronto

- [x] **Base do back-end**: Node + TypeScript (ESM), Fastify, Zod, Swagger em `/docs`, ESLint, Prettier, Vitest e CI no GitHub Actions.
- [x] **Banco de dados**: modelo completo ([modelo-banco.md](modelo-banco.md)), migrations e seed do admin.
- [x] **Autenticação**: login por curso + matrícula (senha do aluno = primeiro nome), `/auth/me`, logout que encerra as sessões e controle de acesso por papel ([autenticacao.md](autenticacao.md)).
- [x] **Dúvidas frequentes**: o admin cadastra, edita, apaga e reordena; qualquer usuário logado consulta ([duvidas-frequentes.md](duvidas-frequentes.md)).

## Próximos passos (back-end)

O front-end só começa quando o back-end estiver finalizado. Ordem combinada:

> Em 2026-11-12, as três etapas abaixo estão prontas: o back-end tem todas as rotas das telas do Figma. Fora do código, faltam as decisões de deploy ([Decisões em aberto](#decisões-em-aberto)). Finalizar uma edição sem criar outra **não será feito** (decisão de 2026-11-13): a edição ativa só é finalizada quando a próxima é criada. Para conferir a API de ponta a ponta, `npm run simular` (ver [back/README.md](../back/README.md)).

1. **Grupos** (pronto no back-end, ver [grupos.md](grupos.md))
   - [x] Leitura do aluno: minhas Físicas (dashboard), grupos em que pode entrar, colegas disponíveis (busca sem acentos). Seed de demonstração (`npm run db:seed:demo`).
   - [x] Criar grupo (com colegas), com lock na Física e testes de concorrência. O grupo já nasce formado (`GRUPO_INCOMPLETO` abaixo do mínimo).
   - [x] Entrar num grupo, com testes de concorrência (última vaga, clique duplo, criar e entrar ao mesmo tempo).
   - [x] Mensagens de validação do Zod em português (`z.locales.ptBR`).
   - Entrega 4: ações de gerenciamento, dividida em três partes. O admin age em **qualquer edição** e **sem prazo**, mas respeita o máximo de integrantes e a turma; as telas do admin focam na última edição que está ou já foi ativa (o professor ajusta os grupos depois do prazo).
     - [x] **4a. Adicionar integrantes** (`POST /grupos/:grupoId/integrantes`): qualquer integrante, na edição ativa e até o prazo; o admin, em qualquer grupo. Tudo ou nada, com testes de concorrência.
     - [x] **4b. Remover integrante** (`DELETE /admin/grupos/:grupoId/integrantes/:alunoId`): um aluno por vez, responde `200 { grupo }`, com `grupo: null` quando o último integrante sai e o grupo é apagado em cascata. **Não existe rota de apagar grupo** (decisão do grupo; o Figma também não tem). Os outros grupos não são renumerados. Trocar um aluno de grupo = remover + adicionar (sem "mover").
     - [x] **4c. Admin cria grupo e leituras do admin** (tela `Admin/ListaGrupos`): `GET /admin/grupos` (por padrão a última edição criada, mesmo finalizada, ou `?edicaoId=`; filtros por Física e status, sem paginação), `GET /admin/fisicas/:fisicaId/alunos-sem-grupo` (busca sem acentos e filtro por turma) e `POST /admin/fisicas/:fisicaId/grupos` (de 1 aluno até o máximo, **sem exigir o mínimo**, respeitando a turma e a quantidade de grupos; o admin fica como autor).
   - O aluno cria um grupo ou entra num grupo existente em cada Física, até o prazo, e pode adicionar colegas ao seu grupo. Ele não sai do grupo; só o admin remove.
   - Regras: máximo de integrantes, quantidade de grupos por Física, prazo da edição e multiturma.
   - Sem histórico de quem fez cada ação: é controle interno da organização.
2. **Edições e upload da planilha** (formato definido: é o mesmo que a professora recebe e envia). Decisões de 2026-10-29: **o front lê a planilha** (`read-excel-file/browser`) e guarda os passos do assistente (Upload → Prazo → Físicas → Revisão); só "Criar edição" chama a API, numa **rota única** com tudo em JSON. Sem upload de arquivo no back e sem rascunho no banco. Duas partes:
   - [x] **5a. Criar a edição** (`POST /admin/edicoes`, ver [edicoes.md](edicoes.md)): prazo e Físicas (código, configuração e alunos), gravados numa transação. A nova edição já nasce **ativa** e a anterior é **finalizada** (só uma ativa por vez). O back valida tudo de novo, porque a API não confia no front.
   - [x] **5b. Leituras do admin** ([edicoes.md](edicoes.md#get-admindashboard)): `GET /admin/edicoes` (lista para o seletor e o histórico, da mais recente para a mais antiga, com a quantidade de Físicas e de alunos) e `GET /admin/dashboard` (`Dashboard/Admin/Vazio` e `Ativo`; sem `edicaoId`, a última edição criada). O card de cada Física traz **grupos formados / quantidade de grupos**, grupos abaixo do mínimo, alunos e alunos sem grupo.
   - Planilha (lida pelo front): só `.xlsx`, uma aba por Física, com o nome da aba como código (`Fis1`, `Fis2`...) e o nome derivado (`Fis1` → "Física 1"; fora desse padrão, o próprio código). Colunas na linha 1, em qualquer ordem e sem diferenciar maiúsculas nem acentos: **Curso** (sigla, ex.: `GES`), **Matricula**, **Aluno** (nome completo) e **Turma**. Não há e-mail nem a configuração das Físicas. Aba sem as colunas (ex.: instruções) é ignorada; aba com coluna faltando é erro.
   - Validações do back (todos os erros de uma vez, `400 VALIDACAO`, identificados pela Física e pelo aluno em `detalhes`, ex.: `{ campo: "Fis1", mensagem: "GES589 (Maria Souza) aparece nas turmas A e B." }`): campo vazio; Física sem alunos; o mesmo aluno (curso + matrícula) em duas turmas da mesma Física; o mesmo aluno com nomes diferentes em Físicas diferentes (diferença só de maiúsculas, acentos ou espaços não conta). Aluno repetido na mesma turma conta uma vez. Essas regras só aparecem para o professor no "Criar edição"; o front pode repetir as checagens simples para avisar antes.
   - Prazo: só a data, valendo até 23:59 (horário de Brasília), no futuro. O **semestre é calculado pela data limite** (até junho → `AAAA/1`; depois → `AAAA/2`); semestre repetido → `409 SEMESTRE_EXISTENTE`.
   - Configurar cada Física: quantidade de grupos, mínimo e máximo de integrantes, multiturma, sem valores padrão. Mínimo ≥ 1, máximo ≥ mínimo, grupos ≥ 1 e todos os alunos precisam caber (grupos × máximo ≥ alunos).
   - Alunos novos são cadastrados com `loginDoAluno({ curso, matricula })` e a senha `senhaDoAluno({ nome })`. Alunos já cadastrados em edições anteriores (mesmo curso + matrícula) são reaproveitados, atualizando o nome e a senha, sem deslogar.
   - A edição **não é editável depois de criada** nesta etapa (nem prazo, nem configuração, nem planilha).
   - Pendências de design do assistente e da gestão de edições em [pendencias-design.md](pendencias-design.md#edições-admin).
3. **Alunos (admin)** (tela `Admin/ListaAlunos`, ver [alunos.md](alunos.md)), em quatro partes. A tela mostra a edição atual (a última criada, ativa ou não), com uma linha por aluno em cada Física; uma edição antiga, só para consulta.
   - [x] **3a. Lista de alunos** (`GET /admin/alunos`): busca sem acentos por nome ou matrícula, filtros por Física e por status (`formado`, `nao-formado`, `sem-grupo`), sem paginação. Traz o número do grupo, para o front exportar a planilha. Desde 2026-12-08, aceita `?edicaoId=` (edição antiga só para consulta), como a lista de grupos e o dashboard.
   - [x] **3b. Adicionar e editar um aluno** (`POST /admin/fisicas/:fisicaId/alunos` e `PUT /admin/fisicas/:fisicaId/alunos/:alunoId`), fora da planilha, só na edição atual. Aluno já cadastrado (curso + matrícula) é reaproveitado, com nome e senha atualizados; turma só das existentes; a Física não passa da capacidade (grupos × máximo). Na edição, nome, curso e matrícula valem para o cadastro inteiro (sem deslogar) e a turma só troca para quem está sem grupo.
   - [x] **3c. Tirar um aluno da Física** (`DELETE /admin/fisicas/:fisicaId/alunos/:alunoId`), em cascata: ele sai do grupo, e o grupo é apagado se ele era o último integrante. Responde o grupo como ficou (ou `null`). O cadastro continua.
   - [x] **3d. Exportar as planilhas** (botão nas telas ListaAlunos e ListaGrupos): feito pelo **front**, a partir do `GET /admin/alunos`, sem rota no back. Dois formatos, com uma aba por Física: alunos (com grupo e status) e grupos (cada grupo com os integrantes, e os alunos sem grupo no fim). Ver [alunos.md](alunos.md#exportar-as-planilhas-front).

## Front-end

Telas do [Figma](https://www.figma.com/design/I1xx6CkhTr5MQHD0WsgLb7/Sefiteam), conforme o [front/README.md](../front/README.md). Plano de 2026-12-14, em 15 entregas, cada uma com testes e as verificações do CI. Os itens de [pendencias-design.md](pendencias-design.md) marcados "fica para o front" (estados de erro, carregando e vazio, seletor de edição...) entram na entrega da tela correspondente.

1. [x] **Esqueleto**: Vite + React + TypeScript, ESLint e Prettier no padrão do back, Vitest + Testing Library + MSW e o CI (`front-ci.yml`).
2. [x] **Tailwind + tokens do Figma**: só as cores do Figma no `@theme` (paleta padrão desligada), fonte Nunito Sans (a do site do Inatel) servida pelo app e os logos.
3. [x] **Cliente da API** (`src/api/`): token, `401` de sessão desloga, `403` não desloga, erros como `ErroDaApi`, TanStack Query configurado e os tipos importados dos schemas Zod do back.
4. [x] **Rotas + Login**: sessão (`useSessao`), rotas protegidas por papel, volta à página pedida depois do login, tela de login com os erros da API. Telas do aluno e do admin ainda provisórias. Corrigiu no back o CORS, que bloqueava PUT e DELETE.
5. [x] **Layout**: header com o menu do papel, menu mobile, telas de estado (sem acesso, não encontrada, carregando, erro de conexão) com o Card de estado, ícones Phosphor. Rotas provisórias para Alunos, Grupos e Dúvidas.
6. [x] **Componentes base**: pill de Status, Modal (Headless UI) e dropdown (`<select>` nativo), somados ao Botão, campo, Faixa e Card de estado.
7. [x] **Dashboard do aluno**: card por Física (sem grupo, grupo formado ou não formado, prazo encerrado), estado vazio, carregando e erro. Nome longo quebra a linha (o Figma corta). O "Adicionar membros" entra na entrega 8.
8. [x] **Montar Grupo** (criar e entrar) e **Adicionar membros**: abas, busca de colegas pela API, confirmação em modal, erros da API no modal e mensagem de sucesso no dashboard.
9. [x] **Dúvidas do aluno**: lista na ordem do admin, com as quebras de linha da resposta, estado vazio, carregando e erro.
10. [ ] **Dashboard do admin** + seletor de edição. Decidido em 2026-12-14: a edição escolhida fica na URL (`?edicao=3`), usada também por Alunos e Grupos; edição finalizada mostra a pill "Finalizada" e esconde as ações de escrita. Card da Física com "14/20 grupos formados" também no mobile (o Figma mostra só "20/20"). Nas "Ações rápidas", só os botões que navegam (Editar Grupos, Editar Dúvidas Frequentes, Criar nova edição); "Exportar Planilha de Grupos" e "Adicionar Aluno" entram com a lista de grupos e a de alunos.
11. [ ] **Lista de grupos** (admin).
12. [ ] **Lista de alunos** (admin) + exportar.
13. [ ] **Dúvidas do admin** (adicionar, editar, apagar, reordenar).
14. [ ] **Criar edição** (leitura da planilha com `read-excel-file`).
15. [ ] **Fechamento**: teste de ponta a ponta com a API, documentação.

## Futuro

- [ ] **Login com segurança**, se um dia for necessário: hoje login e senha do aluno não são secretos, de propósito ([autenticacao.md](autenticacao.md#sem-segurança-de-propósito)). Uma senha aleatória enviada por e-mail exigiria outra fonte de e-mail, porque a planilha não o traz.

## Pendências de design (Figma)

Lista completa em [pendencias-design.md](pendencias-design.md).

## Decisões em aberto

- [ ] Onde hospedar a API e o banco em produção (deploy).

### Checklist para o deploy

Itens que dependem de onde a API vai rodar:

- [ ] **`trustProxy`** no Fastify, se a API ficar atrás de um proxy reverso (Nginx, load balancer da hospedagem). Sem isso, `request.ip` é o IP do proxy e o rate limit do login passa a valer por login apenas. Configurar só com o número de proxies confiáveis (nunca `true` cego, que permite falsificar o IP pelo header `X-Forwarded-For`).
- [ ] **`HOST=0.0.0.0`** quando a API rodar em container (o padrão `127.0.0.1` só aceita conexões da própria máquina).
- [ ] **`JWT_SECRET` forte** e próprio (a API recusa o de exemplo em produção), **`SWAGGER_ENABLED=false`** e **`CORS_ORIGIN`** com a URL real do front.
- [ ] **Seed do admin**: o `npm run db:seed` usa o `tsx`, que é dependência de desenvolvimento. Rodar o seed antes de podar as devDependencies, ou numa etapa separada.
- [ ] **Uma instância só da API**: o rate limit do login fica em memória. Com mais de uma instância, cada uma conta separado (precisaria de Redis).
