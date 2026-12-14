import { requisicao } from './cliente.js';
import type { LoginBody, LoginResposta, Usuario } from './tipos.js';
import { apagarToken, salvarToken } from './token.js';

/** Entra e guarda o token. Login errado: `ErroDaApi` com `CREDENCIAIS_INVALIDAS` (não desloga nada). */
export async function login(dados: LoginBody) {
  const resposta = await requisicao<LoginResposta>('/auth/login', { metodo: 'POST', corpo: dados });
  salvarToken(resposta.token);
  return resposta.usuario;
}

/** Usuário do token guardado (ao recarregar a página). */
export function usuarioLogado(sinal?: AbortSignal) {
  return requisicao<Usuario>('/auth/me', { sinal });
}

/**
 * Sai em todos os dispositivos (a API revoga os tokens). O token local é apagado mesmo se
 * a API falhar: o usuário pediu para sair, e um token apagado não volta a valer aqui.
 */
export async function logout() {
  try {
    await requisicao<void>('/auth/logout', { metodo: 'POST' });
  } finally {
    apagarToken();
  }
}
