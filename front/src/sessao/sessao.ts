import { createContext, useContext } from 'react';
import type { LoginBody, Usuario } from '../api/tipos.js';

export type EstadoDaSessao =
  | { estado: 'carregando' }
  /** Não deu para saber quem está logado (ex.: API fora do ar). */
  | { estado: 'erro'; tentarDeNovo: () => void }
  | { estado: 'anonimo' }
  | { estado: 'logado'; usuario: Usuario };

export type Sessao = EstadoDaSessao & {
  /** Entra e devolve o usuário. Login errado: rejeita com `ErroDaApi`. */
  entrar: (dados: LoginBody) => Promise<Usuario>;
  /** Sai (a API revoga o token) e limpa os dados em cache. Nunca falha para quem chama. */
  sair: () => Promise<void>;
};

export const SessaoContext = createContext<Sessao | null>(null);

/** Chave do usuário logado no cache do TanStack Query (`null` = ninguém logado). */
export const CHAVE_DA_SESSAO = ['sessao'] as const;

export function useSessao() {
  const sessao = useContext(SessaoContext);
  if (!sessao) {
    throw new Error('useSessao precisa estar dentro de <SessaoProvider>.');
  }
  return sessao;
}

/** Usuário logado, para telas que só existem atrás do `<ExigePapel>`. */
export function useUsuarioLogado() {
  const sessao = useSessao();
  if (sessao.estado !== 'logado') {
    throw new Error('useUsuarioLogado só funciona em rotas protegidas por <ExigePapel>.');
  }
  return sessao.usuario;
}
