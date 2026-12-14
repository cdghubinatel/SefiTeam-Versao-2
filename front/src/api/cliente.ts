import { urlDaApi } from './config.js';
import { ErroDaApi, RESPOSTA_INVALIDA, SEM_CONEXAO } from './erros.js';
import type { CorpoDeErro } from './tipos.js';
import { apagarToken, lerToken } from './token.js';

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type ValorDeQuery = string | number | boolean | undefined;

export interface OpcoesDaRequisicao {
  metodo?: Metodo;
  /** Enviado como JSON. */
  corpo?: unknown;
  /** Parâmetros da URL; os `undefined` ficam de fora. */
  query?: Record<string, ValorDeQuery>;
  /** Cancelamento (o TanStack Query passa o dele). */
  sinal?: AbortSignal;
}

/** 401 de sessão (sem token, token inválido, expirado ou revogado): o usuário precisa entrar de novo. */
const CODIGOS_DE_SESSAO_ENCERRADA = new Set(['TOKEN_AUSENTE', 'TOKEN_INVALIDO']);

const ouvintesDeSessaoEncerrada = new Set<() => void>();

/**
 * Avisa quando a API encerra a sessão. O token já foi apagado; quem ouve leva para o login.
 * Devolve a função que para de ouvir.
 */
export function aoEncerrarSessao(ouvinte: () => void) {
  ouvintesDeSessaoEncerrada.add(ouvinte);
  return () => {
    ouvintesDeSessaoEncerrada.delete(ouvinte);
  };
}

/**
 * Chama a API: envia o token, manda e recebe JSON e converte qualquer falha em `ErroDaApi`.
 * O tipo da resposta vem de quem chama (tipos de `tipos.ts`); a API é nossa e valida
 * a própria saída com Zod, então o front não valida de novo.
 */
export async function requisicao<T>(caminho: string, opcoes: OpcoesDaRequisicao = {}): Promise<T> {
  const { metodo = 'GET', corpo, query, sinal } = opcoes;

  const cabecalhos = new Headers({ Accept: 'application/json' });
  const token = lerToken();
  if (token) {
    cabecalhos.set('Authorization', `Bearer ${token}`);
  }
  // Só com corpo: a API recusa Content-Type JSON com o corpo vazio (ex.: POST /auth/logout).
  if (corpo !== undefined) {
    cabecalhos.set('Content-Type', 'application/json');
  }

  let resposta: Response;
  try {
    resposta = await fetch(montarUrl(caminho, query), {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: sinal,
    });
  } catch (erro) {
    // Cancelamento não é falha: o TanStack Query espera o AbortError como veio.
    // Confere pelo nome, não por `instanceof DOMException`: o erro pode vir de outra classe
    // DOMException (ex.: a do Node nos testes, que não é a do jsdom).
    if (erro instanceof Error && erro.name === 'AbortError') {
      throw erro;
    }
    throw new ErroDaApi(
      0,
      SEM_CONEXAO,
      'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.',
    );
  }

  if (resposta.ok) {
    if (resposta.status === 204) {
      return undefined as T;
    }
    return (await lerJson(resposta)) as T;
  }

  const erro = await erroDaResposta(resposta);
  if (erro.status === 401 && CODIGOS_DE_SESSAO_ENCERRADA.has(erro.codigo)) {
    apagarToken();
    ouvintesDeSessaoEncerrada.forEach((ouvinte) => ouvinte());
  }
  throw erro;
}

function montarUrl(caminho: string, query: Record<string, ValorDeQuery> = {}) {
  const url = new URL(`${urlDaApi()}${caminho}`);
  for (const [nome, valor] of Object.entries(query)) {
    if (valor !== undefined) {
      url.searchParams.set(nome, String(valor));
    }
  }
  return url;
}

async function lerJson(resposta: Response): Promise<unknown> {
  try {
    return await resposta.json();
  } catch {
    throw respostaInvalida(resposta.status);
  }
}

async function erroDaResposta(resposta: Response) {
  let corpo: unknown;
  try {
    corpo = await resposta.json();
  } catch {
    return respostaInvalida(resposta.status);
  }
  if (!ehCorpoDeErro(corpo)) {
    return respostaInvalida(resposta.status);
  }
  const { codigo, mensagem, detalhes } = corpo.erro;
  return new ErroDaApi(resposta.status, codigo, mensagem, detalhes);
}

function ehCorpoDeErro(corpo: unknown): corpo is CorpoDeErro {
  if (typeof corpo !== 'object' || corpo === null || !('erro' in corpo)) {
    return false;
  }
  const { erro } = corpo;
  return (
    typeof erro === 'object' &&
    erro !== null &&
    'codigo' in erro &&
    typeof erro.codigo === 'string' &&
    'mensagem' in erro &&
    typeof erro.mensagem === 'string'
  );
}

/** Resposta fora do formato da API (ex.: página de erro de um proxy). */
function respostaInvalida(status: number) {
  return new ErroDaApi(
    status,
    RESPOSTA_INVALIDA,
    'Não foi possível completar a ação. Tente de novo em instantes.',
  );
}
