# Pendências de design (Figma)

O que a API já faz (ou vai fazer), mas ainda não está desenhado no [Figma](https://www.figma.com/design/I1xx6CkhTr5MQHD0WsgLb7/Sefiteam), ou foi desenhado de outro jeito. Marque o item quando o design for atualizado.

As versões mobile do Figma são as telas desktop reduzidas (revisão de 2026-12-08); não há comportamento próprio do mobile.

## Geral (todas as telas)

- [ ] **Menu do admin**: o header muda de tela para tela (Dashboard, ListaGrupos e CriarEdição mostram "Home / Alunos"; ListaAlunos e DuvidasFrequentes mostram "Home / Grupos"). Falta um menu fixo, ex.: "Home / Alunos / Grupos / Dúvidas / Sair", com o item da tela atual destacado.
- [ ] **Menu do aluno, "Grupos"**: o header do aluno tem "Grupos", mas não há tela de grupos do aluno (os grupos dele estão nos cards do dashboard). Sugestão: trocar por "Dúvidas" (hoje só se chega nela pelo botão do dashboard) ou tirar o item.
- [ ] **Tela "sem acesso" (403) e página não encontrada (404)**: o front mostra "sem acesso" quando a API responde `403` (ex.: aluno abrindo uma URL do admin), sem deslogar, e "página não encontrada" para uma rota que não existe. Nenhuma das duas está desenhada; sugestão: o mesmo card do `Dashboard/Admin/Vazio`, com um ícone, a mensagem e o botão "Voltar ao início".
- [ ] **Estados vazios**: ListaAlunos sem resultado na busca ou nos filtros, ListaGrupos sem nenhum grupo (ou nenhum no filtro), Dúvidas (aluno e admin) sem nenhuma dúvida cadastrada. Sugestão: o mesmo card do `Aluno/EntrarEmUmGrupo/Vazio`.
- [ ] **Carregando e erro genérico**: o que aparece enquanto a tela busca os dados e quando a API não responde ("Não foi possível carregar. Tentar de novo"). Também o estado de carregando dos botões que chamam a API (ex.: "Confirmar" desabilitado com indicador), para evitar clique duplo.
- [ ] **Tabela da ListaAlunos no mobile**: a versão mobile é a desktop reduzida, e as 7 colunas não cabem em 375px. Sugestão: rolagem horizontal só na tabela (a busca e os filtros ficam fixos).

## Login

- [ ] **Tela de login**: os campos são **Login** (curso + matrícula, ex.: `GES589`) e **Senha** (o primeiro nome, ex.: `maria`), sem diferenciar maiúsculas nem acentos. Vale um texto de ajuda com esse formato, já que o aluno não recebe a senha. Ver [autenticacao.md](autenticacao.md).
- [ ] **Login: mensagens de erro**: falta onde mostrar `401 CREDENCIAIS_INVALIDAS` ("Login ou senha inválidos.") e `429 MUITAS_TENTATIVAS` ("Muitas tentativas. Aguarde um pouco e tente novamente."). Sugestão: uma faixa acima do botão "Entrar", no estilo dos avisos dos modais.

## Edições (admin)

### Criar edição (`Admin/CriarEdição`)

O assistente tem quatro passos: Upload → Prazo → Físicas → Revisão. O **front lê a planilha** e guarda os passos; nada é gravado até "Criar edição", que envia tudo à API de uma vez.

- [ ] **Upload: só `.xlsx`**: a tela diz "Formatos aceitos: .xlsx, .csv", mas cada aba da planilha é uma Física, e um CSV não tem abas. Trocar para "Formato aceito: .xlsx".
- [ ] **Upload: erros de leitura**: o front acusa no Upload o que dá para ver no arquivo (não é `.xlsx`, aba com coluna faltando, célula vazia, nenhuma aba de Física), com a aba e a linha (ex.: "Fis1, linha 5: Matricula vazia."). Falta o estado de erro na tela (a lista, e o "Continuar" desabilitado) e o de carregando enquanto o arquivo é lido.
- [ ] **Upload: o que foi lido**: depois do upload, mostrar um resumo para o professor conferir antes de seguir (ex.: "3 Físicas: Fis1 (40 alunos, turmas A e B), Fis2 (...)").
- [ ] **Prazo: até que horas**: a tela tem só a data, e o prazo vale até **23:59 daquele dia** (horário de Brasília). Vale um texto de ajuda ("Os alunos podem montar grupos até 23:59 do dia escolhido"). A data precisa ser futura.
- [ ] **Semestre da edição**: nenhum passo tem o campo. Ele é **calculado pela data limite** (até junho → `2026/1`; de julho em diante → `2026/2`). Mostrar o semestre na Revisão (ex.: "Edição 2026/1") e o erro quando ele já existir ("Já existe a edição 2026/1").
- [ ] **Físicas: alunos e turmas da Física**: o card "Configuração — Física 1" não mostra quantos alunos e quais turmas a Física tem, e o professor precisa disso para escolher a quantidade de grupos e o máximo (ex.: "40 alunos · turmas A e B").
- [ ] **Físicas: validação dos campos**: mínimo ≥ 1, máximo ≥ mínimo, grupos ≥ 1, e **todos os alunos precisam caber** (grupos × máximo ≥ alunos; ex.: "Fis1 tem 40 alunos, mas 5 grupos de até 6 cabem 30."). Falta onde mostrar essas mensagens, e o "Próxima Física" desabilitado.
- [ ] **Revisão: edição ativa será finalizada**: criar uma edição nova **finaliza a edição ativa** (só há uma ativa por vez). A Revisão deve avisar antes ("A edição 2026/1 será finalizada e vira histórico"). Também cabe o total de alunos da edição.
- [ ] **Revisão: erros ao criar**: algumas regras só a API confere, e só no "Criar edição": semestre já existente, aluno em duas turmas da mesma Física, o mesmo aluno com nomes diferentes em Físicas diferentes, configuração inválida. A API devolve todos de uma vez, identificados pela Física e pelo aluno (ex.: "Fis1: GES589 (Maria Souza) aparece nas turmas A e B."). Falta o lugar da lista na Revisão, com o caminho de volta ao Upload para trocar a planilha.

### Gerenciar edições

- [ ] **Criar edição com uma edição ativa**: o botão "Criar edição" só existe no `Dashboard/Admin/Vazio`. O `Dashboard/Admin/Ativo` não tem como chegar ao assistente, e o professor precisa criar a edição do semestre seguinte (que finaliza a atual). Sugestão: um quinto botão "Criar nova edição" nas "Ações rápidas".
- [ ] **Lista de edições (histórico)**: não há tela com as edições anteriores. O admin altera grupos de **qualquer edição** (para ajustar alunos depois do prazo), mas todas as telas mostram só "Edição 2026/1". Falta uma tela ou um seletor (ex.: no subtítulo ou no header) com semestre, prazo e situação (ativa / finalizada), que leve aos grupos e alunos daquela edição. Sem escolher, as telas mostram a última edição criada. Os alunos de uma edição antiga são **só para consulta** (e exportar): adicionar, editar e tirar da Física valem só na edição atual (decisão de 2026-12-08). A API já aceita `edicaoId` no dashboard, na lista de grupos e na lista de alunos.
- [ ] **Edição não é editável depois de criada** (decisão desta etapa): prazo e configuração das Físicas só mudam dentro do assistente (os "Editar" da Revisão). Nenhuma tela deve oferecer editar a edição criada, nem trocar a planilha.
- [ ] **Finalizar edição**: não existe ação de finalizar, nem vai existir (decisão de 2026-11-13). A edição ativa é finalizada quando a próxima é criada; nenhuma tela deve oferecer "Finalizar edição".
- [ ] **Dashboard do admin, card de cada Física** (`Dashboard/Admin/Ativo`): o "14/20" conta **grupos formados / quantidade de grupos** da Física. Escrever o rótulo no card (ex.: "14/20 grupos formados").
- [ ] **Dashboard do admin, o que mais o card pode mostrar**: a API (`GET /admin/dashboard`) também devolve os grupos abaixo do mínimo, os alunos inscritos e os alunos sem grupo. Sugestão: uma linha "2 grupos abaixo do mínimo · 12 alunos sem grupo", que ajuda o professor a ver quem falta (e leva à ListaGrupos / ListaAlunos filtrada).
- [ ] **Dashboard do admin, de qual edição**: o dashboard mostra a última edição criada. Com o seletor de edição (item "Lista de edições" acima), o mesmo dashboard mostra uma edição antiga; falta indicar na tela quando ela está finalizada (ex.: selo "Finalizada" ao lado de "Edição 2025/2").

## Físicas

- [ ] **Código da Física**: é o nome da aba da planilha, como está (`Fis1`, `Fis2`...), não `F01`. As telas que mostram "F01-A" passam a mostrar "Fis1-A" (código da Física + turma).

## Dúvidas frequentes

Regras em [duvidas-frequentes.md](duvidas-frequentes.md). A tela **Admin/DuvidasFrequentes** hoje só tem "Adicionar" e o lápis de editar. Faltam:

- [ ] **Excluir**: ação para apagar uma dúvida (ex.: botão no modal de edição), com confirmação.
- [ ] **Reordenar**: botão "Reordenar" e o modo com setinhas ↑/↓, "Salvar ordem" e "Cancelar", em desktop e mobile.
- [ ] **Modal de adicionar/editar**: o formulário de pergunta e resposta não está desenhado.

As telas mostram "Edição 2026/1" no subtítulo, mas as dúvidas são globais. Se o subtítulo ficar, ele vem da edição ativa, não das dúvidas.

## Grupos

Regras em [grupos.md](grupos.md).

### Dashboard do aluno e Montar Grupo

- [ ] **Card da Física, status**: o Figma usa a pill "Grupo não formado" para o aluno **sem grupo** (card com "Montar meu grupo"). A API separa três casos (`GET /fisicas/minhas`): sem grupo (`grupo: null`), grupo abaixo do mínimo (`grupo.formado: false`, acontece quando o admin remove alguém ou cria um grupo menor) e grupo formado. Sugestão: pill "Sem grupo" no card com o botão, e o card do grupo (como o da Física 3) com a pill "Grupo não formado" quando estiver abaixo do mínimo.
- [ ] **Card da Física, prazo encerrado**: depois da data limite, o aluno sem grupo não consegue mais criar nem entrar (`409 PRAZO_ENCERRADO`). O card precisa do estado sem o "Montar meu grupo" (ou com ele desabilitado) e uma mensagem ("Prazo encerrado. Procure o professor para entrar num grupo.").
- [ ] **Dashboard do aluno vazio**: sem edição ativa (`edicao: null`) ou sem nenhuma Física na edição ativa (`fisicas: []`), a tela não tem o que mostrar. Sugestão: o card do `Dashboard/Admin/Vazio` com "Nenhuma Física disponível no momento", mantendo o botão "Dúvidas Frequentes".
- [ ] **Contador de integrantes**: o subtítulo do "Montar Grupo" diz "Mínimo 5, máximo 10 integrantes", mas os cards e o contador mostram "/5". O total deve ser o **máximo** da Física, e o contador da aba "Criar um grupo" deve **contar quem cria** (ex.: "3/10 integrantes" com 2 colegas selecionados), a mesma conta da API.
- [ ] **Texto dos modais "Confirmar criação do grupo?" e "Confirmar entrada no grupo?"**: dizem "você não poderá sair ou **alterar** esse grupo", mas o aluno pode adicionar colegas ao próprio grupo até o prazo. Trocar para "Depois de confirmar, você não poderá sair desse grupo".
- [ ] **Aluno adicionar colegas ao próprio grupo**: qualquer integrante pode incluir colegas sem grupo, até o prazo e respeitando o máximo e a turma. O Figma não tem essa ação. Sugestão: no card do grupo (dashboard) ou na tela "Montar Grupo", um botão "Adicionar colegas" que abre a mesma busca/seleção da aba "Criar um grupo", com o limite de vagas restantes.
- [ ] **"Montar Grupo" para quem já tem grupo**: a aba "Entrar em um grupo" não se aplica (a API responde `409 JA_EM_GRUPO`). A tela deve mostrar o grupo do aluno e a ação de adicionar colegas, ou o front não deve levar o aluno até ela.
- [ ] **Criar grupo: mínimo de colegas.** O grupo já nasce formado: o botão "Criar grupo" deve ficar desabilitado até quem cria + selecionados atingir o mínimo da Física (ex.: "1/2 selecionados — selecione mais 1 colega"). O contador "3/5 selecionados" do Figma já vai nessa direção; falta o estado desabilitado e a mensagem. Se a API responder `409 GRUPO_INCOMPLETO`, mostrar a mensagem dela.
- [ ] **Admin: erros ao adicionar alunos a um grupo**: o modal "Adicionar Aluno no Grupo" (`Admin/ListaGrupos`) já existe e bate com a API (`POST /grupos/:grupoId/integrantes`). Como o admin também respeita o máximo e a turma, o modal precisa de um lugar para a mensagem de `409` (`GRUPO_CHEIO`, `TURMA_DIFERENTE`, `JA_EM_GRUPO`), e o "Confirmar" deveria ficar desabilitado quando a seleção passa das vagas (o contador "4/5 Integrantes" já ajuda).
- [ ] **Admin: opções do filtro "Status de grupo"** (`Admin/ListaGrupos`): o dropdown só mostra "Todos". A API aceita **Formado** e **Não formado** (`status=formado` / `nao-formado` em `GET /admin/grupos`), os mesmos textos da coluna "Status do grupo" da ListaAlunos.
- [ ] **Admin: confirmar antes de remover um integrante**: a lixeira de cada integrante (`Admin/ListaGrupos`) não tem modal de confirmação, e a API remove na hora (`DELETE /admin/grupos/:grupoId/integrantes/:alunoId`). Sugestão: um modal como o "Confirmar Deletar o Aluno?", avisando quando o aluno é o último integrante, porque aí o grupo é apagado junto.
- [ ] **Busca de colegas**: o placeholder "Buscar por nome ou matrícula" está certo; vale indicar que a busca ignora acentos e maiúsculas (ex.: "joao" encontra "João").

### Lista de grupos (admin)

- [ ] **Modal "Adicionar Grupo"** (`Admin/ListaGrupos`): o contador "4/5 Integrantes" aparece antes de escolher a Física, e o total depende dela (o máximo). Faltam: o contador vazio até escolher a Física; numa Física sem multiturma, um filtro de turma (a API aceita `?turma=` em `GET /admin/fisicas/:fisicaId/alunos-sem-grupo`), porque todos os alunos do grupo precisam ser da mesma turma; o "Confirmar" desabilitado sem nenhum aluno; e onde mostrar os erros `409` (`LIMITE_DE_GRUPOS`, `GRUPO_CHEIO`, `TURMA_DIFERENTE`, `JA_EM_GRUPO`).
- [ ] **Botão "Adicionar Grupo" com a Física lotada**: quando a Física já tem a quantidade de grupos configurada, a API recusa (`409 LIMITE_DE_GRUPOS`). Com o filtro de Física escolhido, vale mostrar "5/5 grupos criados" e desabilitar o botão.
- [ ] **Card do grupo, status**: o card mostra "3/5 Integrantes", mas não diz se o grupo está formado, embora a tela tenha o filtro "Status de grupo". Sugestão: a mesma pill do dashboard do aluno ("Grupo formado" / "Grupo não formado") ao lado do título.

## Alunos (admin)

- [ ] **Status "Sem grupo"** (`Admin/ListaAlunos`): a coluna e o filtro "Status de grupo" têm só Formado e Não formado. A API separa três: **Formado** (grupo atingiu o mínimo), **Não formado** (grupo abaixo do mínimo) e **Sem grupo** (aluno sem grupo), para o professor achar quem falta alocar.
- [ ] **Botões de coluna** (Curso, Turma, Física, Status do grupo): mostram ou escondem colunas da tabela. No print, "Status do grupo" aparece desmarcado com a coluna visível; falta o estado de coluna escondida.
- [ ] **Edição mostrada na lista**: sem escolher, a tela mostra a edição atual (a última criada, ativa ou não). Vale escrever o semestre no subtítulo (ex.: "Edição 2026/2"). Com o seletor de edição ("Lista de edições" acima), uma edição antiga aparece só para consulta: sem "Adicionar Aluno", sem os lápis e as lixeiras, mantendo o "Exportar".
- [ ] **Modais "Adicionar Aluno" e "Editar Aluno", campo "Física e Turma"**: hoje é um texto livre ("F01-A"). Precisam ser dois dropdowns: **Física** (das Físicas da edição) e **Turma** (das turmas da Física escolhida, que a lista já traz em `fisicas[].turmas`). No "Editar", a Física vem **travada**: a edição é do aluno naquela Física (`PUT /admin/fisicas/:fisicaId/alunos/:alunoId`), e só a turma muda. No "Adicionar" aberto pela ação rápida do dashboard, a Física precisa ser escolhida; aberto pela ListaAlunos com o filtro de Física, ela já vem preenchida.
- [ ] **Modais, mensagens de erro**: falta onde mostrar os erros da API: "Este aluno já está nesta Física.", "A Física já tem 40 alunos...", "Tire o aluno do grupo antes de trocar a turma.", "Já existe um cadastro com o login GES589.".
- [ ] **Modal "Editar Aluno", avisos**: mudar o nome muda a senha do aluno (a primeira palavra do nome), e mudar curso ou matrícula muda o login. Vale um aviso no modal. Também vale dizer que nome, curso e matrícula mudam em todas as Físicas do aluno, e a turma só nesta.
- [ ] **Modal "Editar Aluno", turma de quem está em grupo**: com o aluno num grupo, o campo turma deveria vir desabilitado, com a explicação ("Tire o aluno do grupo para trocar a turma").
- [ ] **Modal "Confirmar Deletar o Aluno?"**: o texto diz que o aluno "não estará mais presente nessa edição", mas a lixeira é da linha, então ele sai **só daquela Física** (nas outras continua). Ajustar o texto (ex.: "Tirar Maria Souza da Física 1?") e avisar quando ele é o último integrante do grupo, porque o grupo é apagado junto.
- [ ] **Exportar Planilha de Grupos, dois formatos**: alunos (uma aba por Física, com grupo e status) e grupos (cada grupo com os integrantes, e os alunos sem grupo no fim). Falta como o professor escolhe o formato (ex.: dois botões ou um menu). Ver [alunos.md](alunos.md#exportar-as-planilhas-front).
- [ ] **Campo e-mail nos modais "Adicionar Aluno" e "Editar Aluno"** (`Admin/ListaAlunos`): a planilha não traz e-mail e o sistema não usa e-mail (login = curso + matrícula). Remover o campo.
