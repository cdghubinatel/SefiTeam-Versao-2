import type { DetalheDeErro } from './tipos.js';

/** Códigos que só o front gera: a API nem chegou a responder com o formato dela. */
export const SEM_CONEXAO = 'SEM_CONEXAO';
export const RESPOSTA_INVALIDA = 'RESPOSTA_INVALIDA';

/** Texto para mostrar ao usuário: a mensagem da API, ou uma genérica para erro inesperado. */
export function mensagemDoErro(erro: unknown, generica = 'Algo deu errado. Tente de novo.') {
  return erro instanceof ErroDaApi ? erro.message : generica;
}

/**
 * Erro de uma chamada à API, no formato da API: `codigo` é estável (o front decide o que
 * fazer por ele) e `mensagem` pode ser mostrada ao usuário. Ver docs/autenticacao.md.
 */
export class ErroDaApi extends Error {
  constructor(
    /** Status HTTP; 0 quando a API não respondeu. */
    readonly status: number,
    readonly codigo: string,
    mensagem: string,
    readonly detalhes: DetalheDeErro[] = [],
  ) {
    super(mensagem);
    this.name = 'ErroDaApi';
  }
}
