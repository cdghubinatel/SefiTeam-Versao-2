import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { env } from './config/env.js';
import { loginBodySchema } from './modules/auth/schemas.js';
import { erroDa } from './test/http.js';
import { mensagemDoZod } from './test/zod.js';

describe('app', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    // Rota só de teste, para exercitar o caminho do erro inesperado.
    app.get('/teste/erro', { config: { publica: true } }, async () => {
      throw new Error('detalhe interno: senha do banco é xyz');
    });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health responde 200 com status ok', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/health' });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({ status: 'ok' });
  });

  it('as mensagens de validação da API saem em português', async () => {
    const payload = { login: '', senha: 'x' };

    const resposta = await app.inject({ method: 'POST', url: '/auth/login', payload });

    expect(resposta.statusCode).toBe(400);
    // Texto calculado pelo próprio Zod (ver src/test/zod.ts), sem depender da tradução exata.
    expect(erroDa(resposta).detalhes).toEqual([
      { campo: 'login', mensagem: mensagemDoZod(loginBodySchema, payload, 'ptBR') },
    ]);
  });

  // O navegador pergunta antes (preflight OPTIONS) se pode usar o método a partir do front.
  // O @fastify/cors libera só GET, HEAD e POST por padrão: sem a lista, o front não
  // conseguiria editar (PUT) nem remover (DELETE).
  it.each(['GET', 'POST', 'PUT', 'DELETE'])(
    'CORS: o front pode usar %s (preflight do navegador)',
    async (metodo) => {
      const resposta = await app.inject({
        method: 'OPTIONS',
        url: '/duvidas/1',
        headers: {
          origin: env.CORS_ORIGIN,
          'access-control-request-method': metodo,
          'access-control-request-headers': 'authorization,content-type',
        },
      });

      expect(resposta.statusCode).toBe(204);
      expect(resposta.headers['access-control-allow-origin']).toBe(env.CORS_ORIGIN);
      const permitidos = String(resposta.headers['access-control-allow-methods'])
        .split(',')
        .map((m) => m.trim());
      expect(permitidos).toContain(metodo);
    },
  );

  it('responde 500 ERRO_INTERNO genérico, sem vazar detalhes do erro', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/teste/erro' });

    expect(resposta.statusCode).toBe(500);
    expect(resposta.json()).toEqual({
      erro: { codigo: 'ERRO_INTERNO', mensagem: 'Erro interno do servidor.' },
    });
    expect(resposta.body).not.toContain('xyz');
    expect(resposta.body).not.toContain('stack');
  });
});
