import { requisicao } from './cliente.js';
import type { MinhasFisicas } from './tipos.js';

/** Chaves do cache do TanStack Query (as ações de grupo invalidam estas leituras). */
export const chavesDeGrupos = {
  minhasFisicas: ['fisicas', 'minhas'] as const,
};

/** Físicas do aluno na edição ativa, cada uma com o grupo dele (ou `null`). */
export function minhasFisicas(sinal?: AbortSignal) {
  return requisicao<MinhasFisicas>('/fisicas/minhas', { sinal });
}
