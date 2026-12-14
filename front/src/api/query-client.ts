import { QueryClient } from '@tanstack/react-query';
import { ErroDaApi } from './erros.js';

/**
 * Repete uma leitura só quando pode dar certo na segunda vez: sem conexão (status 0) ou
 * erro do servidor (5xx). Um 4xx (sem permissão, não encontrado...) daria o mesmo erro.
 */
export function deveRepetir(tentativasQueFalharam: number, erro: unknown) {
  if (tentativasQueFalharam >= 1 || !(erro instanceof ErroDaApi)) {
    return false;
  }
  return erro.status === 0 || erro.status >= 500;
}

export function criarQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: deveRepetir },
      // Ações (criar grupo, adicionar aluno...) nunca repetem sozinhas: poderiam rodar duas vezes.
      mutations: { retry: false },
    },
  });
}
