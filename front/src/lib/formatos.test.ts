import { describe, expect, it } from 'vitest';
import { formatarData, iniciais, prazoEncerrado } from './formatos.js';

describe('formatarData', () => {
  it('mostra o dia do prazo em Brasília (a API manda 02:59 UTC do dia seguinte)', () => {
    expect(formatarData('2026-06-17T02:59:59.999Z')).toBe('16/06/2026');
  });
});

describe('prazoEncerrado', () => {
  const prazo = '2026-06-17T02:59:59.999Z';

  it('no último instante do prazo, ainda vale', () => {
    expect(prazoEncerrado(prazo, new Date('2026-06-17T02:59:59.999Z'))).toBe(false);
  });

  it('um milissegundo depois, encerrou', () => {
    expect(prazoEncerrado(prazo, new Date('2026-06-17T03:00:00.000Z'))).toBe(true);
  });

  it('sem data, compara com agora', () => {
    expect(prazoEncerrado('2020-01-01T00:00:00.000Z')).toBe(true);
    expect(prazoEncerrado('2099-01-01T00:00:00.000Z')).toBe(false);
  });
});

describe('iniciais', () => {
  it.each([
    ['João Victor Godoy da Silva', 'JV'],
    ['Expedito Kayam Reis do Vale', 'EK'],
    ['Maria da Silva', 'MS'],
    ['ana', 'A'],
    ['  Pedro   de  Souza ', 'PS'],
  ])('%s → %s', (nome, esperado) => {
    expect(iniciais(nome)).toBe(esperado);
  });
});
