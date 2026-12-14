import { HttpResponse } from 'msw';
import { API_URL_DE_DESENVOLVIMENTO } from '../api/config.js';
import type { CorpoDeErro } from '../api/tipos.js';

/** URL completa de uma rota da API, como o cliente chama nos testes. */
export function rotaDaApi(caminho: string) {
  return `${API_URL_DE_DESENVOLVIMENTO}${caminho}`;
}

/** Resposta de erro no formato da API: `{ erro: { codigo, mensagem, detalhes? } }`. */
export function respostaDeErro(
  status: number,
  codigo: string,
  mensagem = 'Mensagem da API.',
  detalhes?: CorpoDeErro['erro']['detalhes'],
) {
  const corpo: CorpoDeErro = { erro: { codigo, mensagem, detalhes } };
  return HttpResponse.json(corpo, { status });
}
