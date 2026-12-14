import { describe, expect, it } from 'vitest';
import { ErroDaApi } from './erros.js';
import { criarQueryClient, deveRepetir } from './query-client.js';

const erro = (status: number) => new ErroDaApi(status, 'X', 'x');

describe('deveRepetir', () => {
  it.each([0, 500, 503])('repete uma vez quando o status é %i', (status) => {
    expect(deveRepetir(0, erro(status))).toBe(true);
    expect(deveRepetir(1, erro(status))).toBe(false);
  });

  it.each([400, 401, 403, 404, 409, 429])('não repete erro %i', (status) => {
    expect(deveRepetir(0, erro(status))).toBe(false);
  });

  it('não repete erro que não veio da API (ex.: bug no código)', () => {
    expect(deveRepetir(0, new TypeError('x'))).toBe(false);
  });
});

describe('criarQueryClient', () => {
  it('leituras usam deveRepetir, e ações nunca repetem', () => {
    const opcoes = criarQueryClient().getDefaultOptions();

    expect(opcoes.queries?.retry).toBe(deveRepetir);
    expect(opcoes.mutations?.retry).toBe(false);
  });
});
