import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { AlunoResumo, Grupo, MinhasFisicas } from '../../api/tipos.js';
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

const bruno = aluno({ id: 30, nome: 'Bruno Lima', curso: 'GEC', matricula: '9002' });
const carla = aluno({ id: 31, nome: 'Carla Dias', curso: 'GES', matricula: '9003' });

function responderColegas(colegas: AlunoResumo[]) {
  server.use(
    http.get(rotaDaApi('/fisicas/1/colegas-disponiveis'), () => HttpResponse.json(colegas)),
  );
}

async function abrirModal(dados: MinhasFisicas = edicaoCom(fisica({ grupo: grupo() }))) {
  logarComo(alunaMaria);
  responderMinhasFisicas(dados);
  responderColegas([bruno, carla]);
  const app = renderizarApp('/aluno');
  await app.usuario.click(await screen.findByRole('button', { name: 'Adicionar membros' }));
  const modal = await screen.findByRole('dialog', {
    name: 'Adicionar Aluno no Grupo 2 de Física 1',
  });
  return { ...app, modal: within(modal) };
}

describe('Adicionar membros (dashboard do aluno)', () => {
  it('o botão some com o grupo cheio', async () => {
    const cheio = grupo({
      integrantes: [aluno({ id: 1 }), aluno({ id: 2 }), aluno({ id: 3 }), aluno({ id: 4 })],
    });
    logarComo(alunaMaria);
    responderMinhasFisicas(edicaoCom(fisica({ grupo: cheio })));
    renderizarApp('/aluno');

    expect(await screen.findByText('Número de Integrantes: 4/4')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Adicionar membros' })).not.toBeInTheDocument();
  });

  it('o botão some depois do prazo', async () => {
    logarComo(alunaMaria);
    responderMinhasFisicas({
      edicao: { semestre: '2020/1', dataLimite: PRAZO_PASSADO },
      fisicas: [fisica({ grupo: grupo() })],
    });
    renderizarApp('/aluno');

    expect(await screen.findByText('Grupo 2')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Adicionar membros' })).not.toBeInTheDocument();
  });

  it('abre com o aviso, o contador do grupo e o Confirmar desabilitado', async () => {
    const { modal } = await abrirModal();

    expect(modal.getByText('Os alunos entram neste grupo.')).toBeInTheDocument();
    expect(modal.getByText('2/4 Integrantes')).toBeInTheDocument();
    expect(modal.getByRole('button', { name: 'Confirmar' })).toBeDisabled();
  });

  it('seleciona colegas até as vagas e adiciona; o dashboard mostra o sucesso', async () => {
    let corpo: unknown;
    server.use(
      http.post(rotaDaApi('/grupos/10/integrantes'), async ({ request }) => {
        corpo = await request.json();
        // Depois de adicionar, o dashboard recarrega com o grupo cheio.
        responderMinhasFisicas(
          edicaoCom(
            fisica({ grupo: grupo({ integrantes: [...grupo().integrantes, bruno, carla] }) }),
          ),
        );
        return HttpResponse.json<Grupo>(grupo());
      }),
    );
    const { modal, usuario } = await abrirModal();

    await usuario.click(await modal.findByRole('checkbox', { name: /Bruno Lima/ }));
    await usuario.click(modal.getByRole('checkbox', { name: /Carla Dias/ }));
    expect(modal.getByText('4/4 Integrantes')).toBeInTheDocument();

    await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '2 colegas adicionados ao Grupo 2 de Física 1.',
    );
    expect(corpo).toEqual({ alunos: [30, 31] });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByText('Número de Integrantes: 4/4')).toBeInTheDocument();
  });

  it('com uma vaga só, os outros colegas ficam desabilitados', async () => {
    const tres = grupo({ integrantes: [aluno({ id: 1 }), aluno({ id: 2 }), aluno({ id: 3 })] });
    const { modal, usuario } = await abrirModal(edicaoCom(fisica({ grupo: tres })));

    await usuario.click(await modal.findByRole('checkbox', { name: /Bruno Lima/ }));

    expect(modal.getByRole('checkbox', { name: /Carla Dias/ })).toBeDisabled();
    expect(modal.getByRole('checkbox', { name: /Bruno Lima/ })).toBeEnabled();
  });

  it('um colega só: a mensagem fica no singular', async () => {
    server.use(http.post(rotaDaApi('/grupos/10/integrantes'), () => HttpResponse.json(grupo())));
    const { modal, usuario } = await abrirModal();

    await usuario.click(await modal.findByRole('checkbox', { name: /Bruno Lima/ }));
    await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '1 colega adicionado ao Grupo 2 de Física 1.',
    );
  });

  it('erro da API (ex.: colega entrou em outro grupo): mostra a mensagem e não fecha', async () => {
    server.use(
      http.post(rotaDaApi('/grupos/10/integrantes'), () =>
        respostaDeErro(409, 'JA_EM_GRUPO', 'Bruno Lima já está em um grupo nesta Física.'),
      ),
    );
    const { modal, usuario } = await abrirModal();

    await usuario.click(await modal.findByRole('checkbox', { name: /Bruno Lima/ }));
    await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));

    expect(await modal.findByRole('alert')).toHaveTextContent(
      'Bruno Lima já está em um grupo nesta Física.',
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('enquanto envia, o Esc não fecha', async () => {
    server.use(http.post(rotaDaApi('/grupos/10/integrantes'), () => new Promise<never>(() => {})));
    const { modal, usuario } = await abrirModal();

    await usuario.click(await modal.findByRole('checkbox', { name: /Bruno Lima/ }));
    await usuario.click(modal.getByRole('button', { name: 'Confirmar' }));
    await usuario.keyboard('{Escape}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(modal.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
  });

  it('Cancelar fecha sem adicionar', async () => {
    const { modal, usuario } = await abrirModal();

    await usuario.click(modal.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
