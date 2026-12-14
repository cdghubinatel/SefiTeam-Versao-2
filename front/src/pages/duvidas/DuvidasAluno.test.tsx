import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { Duvida } from '../../api/tipos.js';
import { respostaDeErro, rotaDaApi } from '../../test/api.js';
import { alunaMaria, logarComo, renderizarApp } from '../../test/app.js';
import { server } from '../../test/server.js';

function responderDuvidas(duvidas: Duvida[]) {
  server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.json(duvidas)));
}

async function abrirDuvidas() {
  logarComo(alunaMaria);
  const app = renderizarApp('/duvidas');
  await screen.findByRole('heading', { name: 'Dúvidas Frequentes' });
  return app;
}

describe('Dúvidas frequentes do aluno', () => {
  it('mostra perguntas e respostas na ordem da API, sem subtítulo de edição', async () => {
    responderDuvidas([
      { id: 3, pergunta: 'Como monto meu grupo?', resposta: 'Pelo dashboard.', ordem: 1 },
      { id: 1, pergunta: 'Qual é o prazo?', resposta: 'Está no card da Física.', ordem: 2 },
    ]);
    await abrirDuvidas();

    await screen.findByRole('heading', { name: 'Como monto meu grupo?' });
    const perguntas = screen.getAllByRole('heading', { level: 2 });
    expect(perguntas.map((p) => p.textContent)).toEqual([
      'Como monto meu grupo?',
      'Qual é o prazo?',
    ]);
    expect(screen.getByText('Está no card da Física.')).toBeInTheDocument();
    expect(screen.queryByText(/^Edição/)).not.toBeInTheDocument();
  });

  it('mantém as quebras de linha da resposta e não interpreta HTML', async () => {
    responderDuvidas([
      { id: 1, pergunta: 'Pergunta', resposta: 'Linha 1\nLinha 2 <b>negrito</b>', ordem: 1 },
    ]);
    await abrirDuvidas();

    const resposta = await screen.findByText(/Linha 1/);
    expect(resposta.textContent).toBe('Linha 1\nLinha 2 <b>negrito</b>');
    expect(resposta).toHaveClass('whitespace-pre-line');
    expect(resposta.querySelector('b')).toBeNull();
  });

  it('sem dúvidas: card de vazio', async () => {
    responderDuvidas([]);
    await abrirDuvidas();

    expect(
      await screen.findByRole('heading', { name: 'Nenhuma dúvida cadastrada ainda.' }),
    ).toBeInTheDocument();
  });

  it('carregando e erro com "Tentar de novo"', async () => {
    let chamadas = 0;
    server.use(
      http.get(rotaDaApi('/duvidas'), () => {
        chamadas++;
        return chamadas === 1 ? respostaDeErro(500, 'ERRO_INTERNO') : HttpResponse.json([]);
      }),
    );
    const { usuario } = await abrirDuvidas();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando...');
    await usuario.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(
      await screen.findByRole('heading', { name: 'Nenhuma dúvida cadastrada ainda.' }),
    ).toBeInTheDocument();
  });
});
