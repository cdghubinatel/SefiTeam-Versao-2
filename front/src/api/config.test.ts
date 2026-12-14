import { describe, expect, it } from 'vitest';
import { API_URL_DE_DESENVOLVIMENTO, urlDaApi } from './config.js';

describe('urlDaApi', () => {
  it('usa a VITE_API_URL, sem a barra do fim', () => {
    expect(urlDaApi({ VITE_API_URL: 'https://api.exemplo.br/', PROD: true })).toBe(
      'https://api.exemplo.br',
    );
  });

  it('em desenvolvimento, sem VITE_API_URL, usa a API local', () => {
    expect(urlDaApi({ VITE_API_URL: undefined, PROD: false })).toBe(API_URL_DE_DESENVOLVIMENTO);
    expect(urlDaApi({ VITE_API_URL: '', PROD: false })).toBe(API_URL_DE_DESENVOLVIMENTO);
  });

  it('em produção, sem VITE_API_URL, falha em vez de chamar a API local', () => {
    expect(() => urlDaApi({ VITE_API_URL: undefined, PROD: true })).toThrow(/VITE_API_URL/);
  });
});
