import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from './server.js';

// Garante que o MSW está ligado: as próximas entregas dependem dele para testar as telas.
describe('API falsa (MSW)', () => {
  it('responde com o que o teste registrou', async () => {
    server.use(http.get('http://api.teste/ping', () => HttpResponse.json({ ok: true })));

    const resposta = await fetch('http://api.teste/ping');

    expect(await resposta.json()).toEqual({ ok: true });
  });

  it('recusa requisição sem resposta registrada, sem ir para a rede', async () => {
    // Confere a causa: sem isso, o teste passaria também com a requisição indo para a rede
    // (o host não existe e o fetch falharia do mesmo jeito).
    const erro = await fetch('http://api.teste/nao-registrada').then(
      () => null,
      (e: unknown) => e,
    );

    expect(erro).toBeInstanceOf(TypeError);
    expect(String((erro as TypeError).cause)).toContain('[MSW]');
  });
});
