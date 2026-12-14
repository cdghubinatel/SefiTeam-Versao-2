import { describe, expect, it } from 'vitest';
import { ErroDaApi, mensagemDoErro } from './erros.js';

describe('mensagemDoErro', () => {
  it('erro da API: a mensagem dela', () => {
    expect(mensagemDoErro(new ErroDaApi(409, 'GRUPO_CHEIO', 'O grupo já está completo.'))).toBe(
      'O grupo já está completo.',
    );
  });

  it('erro inesperado: a mensagem genérica (padrão ou a da tela)', () => {
    expect(mensagemDoErro(new Error('bug'))).toBe('Algo deu errado. Tente de novo.');
    expect(mensagemDoErro('x', 'Não deu para salvar.')).toBe('Não deu para salvar.');
  });
});
