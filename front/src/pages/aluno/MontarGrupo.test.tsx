import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { AlunoResumo, Grupo } from '../../api/tipos.js';
import { respostaDeErro, rotaDaApi } from '../../test/api.js';
import { alunaMaria, logarComo, renderizarApp } from '../../test/app.js';
import {
  PRAZO_PASSADO,
  aluno,
  edicaoCom,
  fisica,
  grupo,
  responderMinhasFisicas,
} from '../../test/grupos.js';
import { server } from '../../test/server.js';

// Física 1: mínimo 2, máximo 4 (ver test/grupos.ts).
const bruno = aluno({ id: 30, nome: 'Bruno Lima', curso: 'GEC', matricula: '9002' });
const carla = aluno({ id: 31, nome: 'Carla Dias', curso: 'GES', matricula: '9003' });
const diego = aluno({ id: 32, nome: 'Diego Rocha', curso: 'GEC', matricula: '9004' });
const elisa = aluno({ id: 33, nome: 'Elisa Prado', curso: 'GES', matricula: '9005' });

function responderGrupos(grupos: Grupo[]) {
  server.use(http.get(rotaDaApi('/fisicas/1/grupos'), () => HttpResponse.json(grupos)));
}

function responderColegas(colegas: AlunoResumo[]) {
  server.use(
    http.get(rotaDaApi('/fisicas/1/colegas-disponiveis'), () => HttpResponse.json(colegas)),
  );
}

async function abrirMontarGrupo({ grupos = [grupo()], colegas = [bruno, carla] } = {}) {
  logarComo(alunaMaria);
  responderMinhasFisicas(edicaoCom(fisica()));
  responderGrupos(grupos);
  responderColegas(colegas);
  const app = renderizarApp('/aluno/fisicas/1/grupo');
  await screen.findByRole('heading', { name: 'Montar Grupo — Física 1' });
  return app;
}

async function abrirAbaCriar() {
  const app = await abrirMontarGrupo();
  await app.usuario.click(screen.getByRole('tab', { name: 'Criar um grupo' }));
  return app;
}

describe('Montar Grupo', () => {
  it('mostra a Física, a edição, o mínimo, o máximo e o prazo', async () => {
    await abrirMontarGrupo();

    expect(screen.getByText('Edição 2026/1')).toBeInTheDocument();
    expect(
      screen.getByText('Mínimo 2, máximo 4 integrantes · Prazo: 16/06/2099'),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Entrar em um grupo' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('Física que não é do aluno: "página não encontrada"', async () => {
    logarComo(alunaMaria);
    responderMinhasFisicas(edicaoCom(fisica()));
    renderizarApp('/aluno/fisicas/99/grupo');

    expect(
      await screen.findByRole('heading', { name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });

  it('sem edição ativa: "página não encontrada"', async () => {
    logarComo(alunaMaria);
    responderMinhasFisicas({ edicao: null, fisicas: [] });
    renderizarApp('/aluno/fisicas/1/grupo');

    expect(
      await screen.findByRole('heading', { name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });

  it('quem já tem grupo volta ao dashboard', async () => {
    logarComo(alunaMaria);
    responderMinhasFisicas(edicaoCom(fisica({ grupo: grupo() })));
    const { router } = renderizarApp('/aluno/fisicas/1/grupo');

    await screen.findByRole('heading', { name: 'Olá, Maria Souza' });
    expect(router.state.location.pathname).toBe('/aluno');
  });

  it('depois do prazo, volta ao dashboard', async () => {
    logarComo(alunaMaria);
    responderMinhasFisicas({
      edicao: { semestre: '2020/1', dataLimite: PRAZO_PASSADO },
      fisicas: [fisica()],
    });
    const { router } = renderizarApp('/aluno/fisicas/1/grupo');

    await screen.findByText('Prazo encerrado. Procure o professor para entrar num grupo.');
    expect(router.state.location.pathname).toBe('/aluno');
  });

  it('carregando e erro da Física', async () => {
    logarComo(alunaMaria);
    let chamadas = 0;
    server.use(
      http.get(rotaDaApi('/fisicas/minhas'), () => {
        chamadas++;
        return chamadas === 1
          ? respostaDeErro(500, 'ERRO_INTERNO')
          : HttpResponse.json(edicaoCom(fisica()));
      }),
    );
    responderGrupos([]);
    const { usuario } = renderizarApp('/aluno/fisicas/1/grupo');

    expect(await screen.findByRole('status')).toHaveTextContent('Carregando...');
    await usuario.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(
      await screen.findByRole('heading', { name: 'Montar Grupo — Física 1' }),
    ).toBeInTheDocument();
  });

  describe('aba "Entrar em um grupo"', () => {
    it('lista os grupos com vaga, com o contador sobre o máximo e os integrantes', async () => {
      await abrirMontarGrupo({ grupos: [grupo(), grupo({ id: 11, numero: 4 })] });

      const painel = within(await screen.findByRole('tabpanel'));
      expect(await painel.findByRole('heading', { name: 'Grupo 2' })).toBeInTheDocument();
      expect(painel.getByRole('heading', { name: 'Grupo 4' })).toBeInTheDocument();
      expect(painel.getAllByText('2/4 integrantes')).toHaveLength(2);
      expect(painel.getByRole('list', { name: 'Integrantes do grupo 2' })).toHaveTextContent(
        'GEC 1020 · Turma Fis1-A',
      );
    });

    it('entrar: confirma e volta ao dashboard com a mensagem de sucesso', async () => {
      let chamou = false;
      server.use(
        http.post(rotaDaApi('/grupos/11/entrar'), () => {
          chamou = true;
          return HttpResponse.json(grupo({ id: 11, numero: 4 }));
        }),
      );
      const { router, usuario } = await abrirMontarGrupo({
        grupos: [grupo(), grupo({ id: 11, numero: 4 })],
      });

      await usuario.click(await screen.findByRole('button', { name: 'Entrar no grupo 4' }));
      const modal = within(
        await screen.findByRole('dialog', { name: 'Confirmar entrada no grupo?' }),
      );
      expect(
        modal.getByText('Depois de confirmar, você não poderá sair desse grupo'),
      ).toBeInTheDocument();
      // O dashboard, ao voltar, já mostra o grupo.
      responderMinhasFisicas(edicaoCom(fisica({ grupo: grupo({ id: 11, numero: 4 }) })));
      await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

      expect(await screen.findByText('Você entrou no Grupo 4 de Física 1.')).toBeInTheDocument();
      expect(chamou).toBe(true);
      expect(router.state.location.pathname).toBe('/aluno');
      // A mensagem sai do histórico (não volta ao recarregar).
      expect(router.state.location.state).toBeNull();
    });

    it('vaga ocupada no meio do caminho: mostra o erro da API e recarrega a lista', async () => {
      let listas = 0;
      server.use(
        http.post(rotaDaApi('/grupos/10/entrar'), () =>
          respostaDeErro(409, 'GRUPO_CHEIO', 'O grupo já está completo.'),
        ),
      );
      const { usuario } = await abrirMontarGrupo();
      server.use(
        http.get(rotaDaApi('/fisicas/1/grupos'), () => {
          listas++;
          return HttpResponse.json([]);
        }),
      );

      await usuario.click(await screen.findByRole('button', { name: 'Entrar no grupo 2' }));
      const modal = within(await screen.findByRole('dialog'));
      await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

      expect(await modal.findByRole('alert')).toHaveTextContent('O grupo já está completo.');
      await screen.findByRole('heading', { name: 'Nenhum grupo com vaga no momento' });
      expect(listas).toBe(1);
    });

    it('Cancelar fecha o modal sem entrar', async () => {
      const { usuario } = await abrirMontarGrupo();

      await usuario.click(await screen.findByRole('button', { name: 'Entrar no grupo 2' }));
      await usuario.click(await screen.findByRole('button', { name: 'Cancelar' }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('enquanto envia, o Esc não fecha o modal', async () => {
      server.use(http.post(rotaDaApi('/grupos/10/entrar'), () => new Promise<never>(() => {})));
      const { usuario } = await abrirMontarGrupo();

      await usuario.click(await screen.findByRole('button', { name: 'Entrar no grupo 2' }));
      await usuario.click(await screen.findByRole('button', { name: 'Confirmar' }));
      await usuario.keyboard('{Escape}');

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('sem grupo com vaga: sugere criar e leva à outra aba', async () => {
      const { usuario } = await abrirMontarGrupo({ grupos: [] });

      expect(
        await screen.findByRole('heading', { name: 'Nenhum grupo com vaga no momento' }),
      ).toBeInTheDocument();
      await usuario.click(screen.getByRole('button', { name: 'Criar um grupo' }));

      expect(screen.getByRole('tab', { name: 'Criar um grupo' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });

    it('aluno que ganhou grupo enquanto a tela estava aberta volta ao dashboard', async () => {
      logarComo(alunaMaria);
      responderMinhasFisicas(edicaoCom(fisica()));
      server.use(
        http.get(rotaDaApi('/fisicas/1/grupos'), () =>
          respostaDeErro(409, 'JA_EM_GRUPO', 'Você já está em um grupo nesta Física.'),
        ),
      );
      const { router } = renderizarApp('/aluno/fisicas/1/grupo');

      await screen.findByRole('heading', { name: 'Olá, Maria Souza' });
      expect(router.state.location.pathname).toBe('/aluno');
    });

    it('erro ao buscar os grupos: "Tentar de novo"', async () => {
      logarComo(alunaMaria);
      responderMinhasFisicas(edicaoCom(fisica()));
      let chamadas = 0;
      server.use(
        http.get(rotaDaApi('/fisicas/1/grupos'), () => {
          chamadas++;
          return chamadas === 1 ? respostaDeErro(500, 'ERRO_INTERNO') : HttpResponse.json([]);
        }),
      );
      const { usuario } = renderizarApp('/aluno/fisicas/1/grupo');

      await usuario.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

      expect(
        await screen.findByRole('heading', { name: 'Nenhum grupo com vaga no momento' }),
      ).toBeInTheDocument();
    });
  });

  describe('aba "Criar um grupo"', () => {
    it('começa contando só quem cria, com o aviso do mínimo e o botão desabilitado', async () => {
      await abrirAbaCriar();

      expect(await screen.findByText('1/4 integrantes (com você)')).toBeInTheDocument();
      expect(
        screen.getByText('Selecione mais 1 colega para chegar ao mínimo de 2 integrantes.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Criar grupo' })).toBeDisabled();
    });

    it('o aviso do mínimo usa o plural', async () => {
      logarComo(alunaMaria);
      responderMinhasFisicas(edicaoCom(fisica({ minimoIntegrantes: 3 })));
      responderGrupos([]);
      responderColegas([]);
      const { usuario } = renderizarApp('/aluno/fisicas/1/grupo');
      await usuario.click(await screen.findByRole('tab', { name: 'Criar um grupo' }));

      expect(
        screen.getByText('Selecione mais 2 colegas para chegar ao mínimo de 3 integrantes.'),
      ).toBeInTheDocument();
    });

    it('a busca vai para a API depois que o aluno para de digitar', async () => {
      const buscas: (string | null)[] = [];
      const { usuario } = await abrirAbaCriar();
      server.use(
        http.get(rotaDaApi('/fisicas/1/colegas-disponiveis'), ({ request }) => {
          const busca = new URL(request.url).searchParams.get('busca');
          buscas.push(busca);
          return HttpResponse.json(busca === 'carla' ? [carla] : [bruno, carla]);
        }),
      );

      await usuario.type(screen.getByLabelText('Buscar por nome ou matrícula'), 'carla');

      await screen.findByRole('checkbox', { name: /Carla Dias/ });
      await expect.poll(() => screen.queryByRole('checkbox', { name: /Bruno Lima/ })).toBeNull();
      // Uma busca só, com o texto inteiro (não uma por tecla).
      expect(buscas).toEqual(['carla']);
    });

    it('busca sem resultado e Física sem colegas sem grupo', async () => {
      const { usuario } = await abrirMontarGrupo({ colegas: [] });
      await usuario.click(screen.getByRole('tab', { name: 'Criar um grupo' }));

      expect(await screen.findByText('Nenhum colega sem grupo nesta Física.')).toBeInTheDocument();

      await usuario.type(screen.getByLabelText('Buscar por nome ou matrícula'), 'zzz');
      expect(await screen.findByText('Nenhum colega encontrado.')).toBeInTheDocument();
    });

    it('erro na busca de colegas', async () => {
      logarComo(alunaMaria);
      responderMinhasFisicas(edicaoCom(fisica()));
      responderGrupos([]);
      server.use(
        http.get(rotaDaApi('/fisicas/1/colegas-disponiveis'), () =>
          respostaDeErro(500, 'ERRO_INTERNO'),
        ),
      );
      const { usuario } = renderizarApp('/aluno/fisicas/1/grupo');
      await usuario.click(await screen.findByRole('tab', { name: 'Criar um grupo' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível buscar os colegas. Tente de novo.',
      );
    });

    it('selecionar, tirar pela lixeira e travar no máximo', async () => {
      const { usuario } = await abrirMontarGrupo({ colegas: [bruno, carla, diego, elisa] });
      await usuario.click(screen.getByRole('tab', { name: 'Criar um grupo' }));

      await usuario.click(await screen.findByRole('checkbox', { name: /Bruno Lima/ }));
      await usuario.click(screen.getByRole('checkbox', { name: /Carla Dias/ }));
      await usuario.click(screen.getByRole('checkbox', { name: /Diego Rocha/ }));

      // Máximo 4 = você + 3: o quarto colega fica desabilitado.
      expect(screen.getByText('4/4 integrantes (com você)')).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: /Elisa Prado/ })).toBeDisabled();
      const selecionados = screen.getByRole('list', { name: 'Colegas selecionados' });
      expect(within(selecionados).getAllByRole('listitem')).toHaveLength(3);

      await usuario.click(screen.getByRole('button', { name: 'Tirar Carla Dias da seleção' }));

      expect(screen.getByText('3/4 integrantes (com você)')).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: /Carla Dias/ })).not.toBeChecked();
      expect(screen.getByRole('checkbox', { name: /Elisa Prado/ })).toBeEnabled();
    });

    it('criar: confirma, envia os colegas e volta ao dashboard com a mensagem', async () => {
      let corpo: unknown;
      server.use(
        http.post(rotaDaApi('/fisicas/1/grupos'), async ({ request }) => {
          corpo = await request.json();
          // Como na API de verdade: depois de criar, o aluno tem grupo.
          responderMinhasFisicas(edicaoCom(fisica({ grupo: grupo({ numero: 5 }) })));
          return HttpResponse.json(grupo({ numero: 5 }), { status: 201 });
        }),
      );
      const { router, usuario } = await abrirAbaCriar();

      await usuario.click(await screen.findByRole('checkbox', { name: /Carla Dias/ }));
      await usuario.click(screen.getByRole('button', { name: 'Criar grupo' }));
      const modal = within(
        await screen.findByRole('dialog', { name: 'Confirmar criação do grupo?' }),
      );
      await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

      expect(await screen.findByText('Grupo 5 de Física 1 criado.')).toBeInTheDocument();
      expect(corpo).toEqual({ colegas: [31] });
      expect(router.state.location.pathname).toBe('/aluno');
    });

    it('erro ao criar (ex.: colega que entrou em outro grupo): mensagem da API no modal', async () => {
      server.use(
        http.post(rotaDaApi('/fisicas/1/grupos'), () =>
          respostaDeErro(409, 'JA_EM_GRUPO', 'Carla Dias já está em um grupo nesta Física.'),
        ),
      );
      const { usuario } = await abrirAbaCriar();

      await usuario.click(await screen.findByRole('checkbox', { name: /Carla Dias/ }));
      await usuario.click(screen.getByRole('button', { name: 'Criar grupo' }));
      const modal = within(await screen.findByRole('dialog'));
      await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

      expect(await modal.findByRole('alert')).toHaveTextContent(
        'Carla Dias já está em um grupo nesta Física.',
      );
    });

    it('Cancelar fecha o modal e mantém a seleção', async () => {
      const { usuario } = await abrirAbaCriar();

      await usuario.click(await screen.findByRole('checkbox', { name: /Carla Dias/ }));
      await usuario.click(screen.getByRole('button', { name: 'Criar grupo' }));
      await usuario.click(await screen.findByRole('button', { name: 'Cancelar' }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: /Carla Dias/ })).toBeChecked();
    });

    it('erro sem conexão: mensagem genérica do cliente', async () => {
      server.use(http.post(rotaDaApi('/fisicas/1/grupos'), () => HttpResponse.error()));
      const { usuario } = await abrirAbaCriar();

      await usuario.click(await screen.findByRole('checkbox', { name: /Carla Dias/ }));
      await usuario.click(screen.getByRole('button', { name: 'Criar grupo' }));
      const modal = within(await screen.findByRole('dialog'));
      await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

      expect(await modal.findByRole('alert')).not.toBeEmptyDOMElement();
    });
  });
});
