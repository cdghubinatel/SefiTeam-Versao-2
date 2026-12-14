import { describe, expect, it } from 'vitest';
import { apagarToken, lerToken, salvarToken } from './token.js';

describe('token', () => {
  it('começa sem token', () => {
    expect(lerToken()).toBeNull();
  });

  it('guarda, lê e apaga o token', () => {
    salvarToken('abc.def.ghi');
    expect(lerToken()).toBe('abc.def.ghi');

    apagarToken();
    expect(lerToken()).toBeNull();
  });
});
