import { requisicao } from './cliente.js';
import type { Duvida } from './tipos.js';

export const chavesDeDuvidas = {
  lista: ['duvidas'] as const,
};

/** Dúvidas na ordem de exibição definida pelo admin. */
export function listarDuvidas(sinal?: AbortSignal) {
  return requisicao<Duvida[]>('/duvidas', { sinal });
}
