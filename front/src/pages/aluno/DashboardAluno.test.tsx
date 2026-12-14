import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { FisicaDoAluno, Grupo, MinhasFisicas } from '../../api/tipos.js';
import { respostaDeErro, rotaDaApi } from '../../test/api.js';
import { alunaMaria, logarComo, renderizarApp } from '../../test/app.js';
import { server } from '../../test/server.js';

// 16/06/2099 23:59:59 em Brasília, como a API manda.
const PRAZO_FUTURO = '2099-06-17T02:59:59.999Z';
const PRAZO_PASSADO = '2020-06-17T02:59:59.999Z';

function fisica(dados: Partial<FisicaDoAluno> = {}): FisicaDoAluno {
  return {
    id: 1,
    codigo: 'Fis1',
    nome: 'Física 1',
    minimoIntegrantes: 2,
    maximoIntegrantes: 4,
    multiturma: false,
    turma: 'A',
    grupo: null,
    ...dados,
  };
}

function grupo(dados: Partial<Grupo> = {}): Grupo {
  return {
    id: 10,
    numero: 2,
    fisicaId: 3,
    formado: true,
    integrantes: [
      { id: 7, nome: 'Maria Souza', curso: 'GES', matricula: '589', turma: 'A' },
      { id: 8, nome: 'João Victor Godoy da Silva', curso: 'GEC', matricula: '1020', turma: 'A' },
    ],
    ...dados,
  };
}

function responder(dados: MinhasFisicas) {
  server.use(http.get(rotaDaApi('/fisicas/minhas'), () => HttpResponse.json(dados)));
}

async function abrirDashboard() {
  logarComo(alunaMaria);
  const app = renderizarApp('/aluno');
  await screen.findByRole('heading', { name: 'Olá, Maria Souza' });
  return app;
}

function cardDa(nome: string) {
  return screen.getByRole('heading', { name: nome }).closest('section')!;
}

describe('Dashboard do aluno', () => {
  it('mostra a edição e um card por Física', async () => {
    responder({
      edicao: { semestre: '2026/1', dataLimite: PRAZO_FUTURO },
      fisicas: [fisica(), fisica({ id: 3, codigo: 'Fis3', nome: 'Física 3', grupo: grupo() })],
    });
    await abrirDashboard();

    expect(screen.getByText('Edição 2026/1')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Física 1',
      'Física 3',
    ]);
    expect(screen.getByRole('link', { name: 'Dúvidas Frequentes' })).toHaveAttribute(
      'href',
      '/duvidas',
    );
  });

  describe('Física sem grupo', () => {
    it('antes do prazo: pill "Sem grupo", o prazo em Brasília e o "Montar meu grupo"', async () => {
      responder({
        edicao: { semestre: '2099/1', dataLimite: PRAZO_FUTURO },
        fisicas: [fisica({ id: 5 })],
      });
      const { router, usuario } = await abrirDashboard();
      const card = within(cardDa('Física 1'));

      expect(card.getByText('Sem grupo')).toBeInTheDocument();
      expect(card.getByText('Prazo: 16/06/2099')).toBeInTheDocument();

      await usuario.click(card.getByRole('link', { name: 'Montar meu grupo' }));
      expect(router.state.location.pathname).toBe('/aluno/fisicas/5/grupo');
    });

    it('depois do prazo: sem o botão, com o aviso de procurar o professor', async () => {
      responder({
        edicao: { semestre: '2020/1', dataLimite: PRAZO_PASSADO },
        fisicas: [fisica()],
      });
      await abrirDashboard();
      const card = within(cardDa('Física 1'));

      expect(
        card.getByText('Prazo encerrado. Procure o professor para entrar num grupo.'),
      ).toBeInTheDocument();
      expect(card.queryByRole('link', { name: 'Montar meu grupo' })).not.toBeInTheDocument();
    });
  });

  describe('Física com grupo', () => {
    it('mostra o grupo, o contador sobre o máximo e os integrantes', async () => {
      responder({
        edicao: { semestre: '2026/1', dataLimite: PRAZO_FUTURO },
        fisicas: [fisica({ id: 3, codigo: 'Fis3', nome: 'Física 3', grupo: grupo() })],
      });
      await abrirDashboard();
      const card = within(cardDa('Física 3'));

      expect(card.getByText('Grupo formado')).toBeInTheDocument();
      expect(card.getByText('Grupo 2')).toBeInTheDocument();
      expect(card.getByText('Número de Integrantes: 2/4')).toBeInTheDocument();
      expect(card.queryByRole('link', { name: 'Montar meu grupo' })).not.toBeInTheDocument();

      const integrantes = within(card.getByRole('list', { name: 'Integrantes do grupo 2' }));
      const itens = integrantes.getAllByRole('listitem');
      expect(itens).toHaveLength(2);
      expect(itens[1]).toHaveTextContent('João Victor Godoy da Silva');
      expect(itens[1]).toHaveTextContent('GEC 1020 · Turma Fis3-A');
      expect(itens[1]).toHaveTextContent('JV');
    });

    it('grupo abaixo do mínimo: pill "Grupo não formado"', async () => {
      responder({
        edicao: { semestre: '2026/1', dataLimite: PRAZO_FUTURO },
        fisicas: [fisica({ grupo: grupo({ formado: false }) })],
      });
      await abrirDashboard();

      expect(within(cardDa('Física 1')).getByText('Grupo não formado')).toBeInTheDocument();
    });

    it('depois do prazo, o grupo continua aparecendo', async () => {
      responder({
        edicao: { semestre: '2020/1', dataLimite: PRAZO_PASSADO },
        fisicas: [fisica({ grupo: grupo() })],
      });
      await abrirDashboard();

      expect(within(cardDa('Física 1')).getByText('Grupo 2')).toBeInTheDocument();
      expect(screen.queryByText(/Prazo encerrado/)).not.toBeInTheDocument();
    });
  });

  describe('vazio', () => {
    it('sem edição ativa: "Nenhuma Física disponível" e o caminho para as dúvidas', async () => {
      responder({ edicao: null, fisicas: [] });
      await abrirDashboard();

      expect(
        screen.getByRole('heading', { name: 'Nenhuma Física disponível no momento.' }),
      ).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Dúvidas Frequentes' })).toHaveAttribute(
        'href',
        '/duvidas',
      );
      expect(screen.queryByText(/^Edição/)).not.toBeInTheDocument();
    });

    it('edição ativa sem nenhuma Física do aluno: o mesmo card, sem o subtítulo', async () => {
      responder({ edicao: { semestre: '2026/1', dataLimite: PRAZO_FUTURO }, fisicas: [] });
      await abrirDashboard();

      expect(
        screen.getByRole('heading', { name: 'Nenhuma Física disponível no momento.' }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Edição 2026/1')).not.toBeInTheDocument();
    });
  });

  it('mostra "Carregando..." enquanto busca', async () => {
    logarComo(alunaMaria);
    server.use(http.get(rotaDaApi('/fisicas/minhas'), () => new Promise<never>(() => {})));
    renderizarApp('/aluno');

    expect(await screen.findByRole('status')).toHaveTextContent('Carregando...');
  });

  it('erro: mostra o aviso e "Tentar de novo" busca outra vez', async () => {
    logarComo(alunaMaria);
    let chamadas = 0;
    server.use(
      http.get(rotaDaApi('/fisicas/minhas'), () => {
        chamadas++;
        return chamadas === 1
          ? respostaDeErro(500, 'ERRO_INTERNO')
          : HttpResponse.json<MinhasFisicas>({
              edicao: { semestre: '2026/1', dataLimite: PRAZO_FUTURO },
              fisicas: [fisica()],
            });
      }),
    );
    const { usuario } = renderizarApp('/aluno');

    await usuario.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { name: 'Física 1' })).toBeInTheDocument();
    expect(chamadas).toBe(2);
  });
});
