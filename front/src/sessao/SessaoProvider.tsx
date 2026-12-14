import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { login, logout, usuarioLogado } from '../api/auth.js';
import { aoEncerrarSessao } from '../api/cliente.js';
import { ErroDaApi } from '../api/erros.js';
import type { LoginBody, Usuario } from '../api/tipos.js';
import { lerToken } from '../api/token.js';
import { CHAVE_DA_SESSAO, SessaoContext, type EstadoDaSessao, type Sessao } from './sessao.js';

/** Usuário do token guardado; sem token, ou com token recusado (401), ninguém está logado. */
async function buscarSessao(sinal: AbortSignal): Promise<Usuario | null> {
  if (!lerToken()) {
    return null;
  }
  try {
    return await usuarioLogado(sinal);
  } catch (erro) {
    if (erro instanceof ErroDaApi && erro.status === 401) {
      return null;
    }
    throw erro;
  }
}

/**
 * Esquece o usuário e tudo o que estava em cache: os dados de um usuário não podem
 * aparecer para o próximo que entrar no mesmo navegador.
 */
function encerrar(queryClient: QueryClient) {
  // A sessão fica de fora: a tela observa essa consulta, e se ela fosse removida o
  // setQueryData abaixo criaria outra, que ninguém observa (a tela não mudaria).
  queryClient.removeQueries({
    predicate: (consulta) => consulta.queryKey[0] !== CHAVE_DA_SESSAO[0],
  });
  queryClient.setQueryData(CHAVE_DA_SESSAO, null);
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const consulta = useQuery({
    queryKey: CHAVE_DA_SESSAO,
    queryFn: ({ signal }) => buscarSessao(signal),
    // O usuário só muda por entrar/sair (e esses atualizam o cache direto).
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
  const { refetch } = consulta;

  // A API encerrou a sessão no meio do uso (token expirado ou revogado): as rotas
  // protegidas veem `anonimo` e levam para o login. Durante a primeira busca não há
  // usuário em cache, e o próprio buscarSessao já resolve o 401.
  useEffect(
    () =>
      aoEncerrarSessao(() => {
        if (queryClient.getQueryData(CHAVE_DA_SESSAO)) {
          encerrar(queryClient);
        }
      }),
    [queryClient],
  );

  const entrar = useCallback(
    async (dados: LoginBody) => {
      const usuario = await login(dados);
      encerrar(queryClient);
      queryClient.setQueryData(CHAVE_DA_SESSAO, usuario);
      return usuario;
    },
    [queryClient],
  );

  const sair = useCallback(async () => {
    try {
      await logout();
    } catch {
      // O token local já foi apagado (ver logout): para este navegador, a pessoa saiu.
      // Se a API não recebeu o aviso, o token antigo só vale até expirar.
    } finally {
      encerrar(queryClient);
    }
  }, [queryClient]);

  const estado = useMemo((): EstadoDaSessao => {
    if (consulta.isPending) {
      return { estado: 'carregando' };
    }
    if (consulta.isError) {
      return { estado: 'erro', tentarDeNovo: () => void refetch() };
    }
    return consulta.data ? { estado: 'logado', usuario: consulta.data } : { estado: 'anonimo' };
  }, [consulta.isPending, consulta.isError, consulta.data, refetch]);

  const sessao = useMemo((): Sessao => ({ ...estado, entrar, sair }), [estado, entrar, sair]);

  return <SessaoContext.Provider value={sessao}>{children}</SessaoContext.Provider>;
}
