// O token fica no localStorage (decisão em docs/autenticacao.md). Por isso o front nunca
// renderiza HTML vindo do usuário (dangerouslySetInnerHTML): um script injetado leria o token.
const CHAVE = 'sefiteam.token';

export function lerToken() {
  return localStorage.getItem(CHAVE);
}

export function salvarToken(token: string) {
  localStorage.setItem(CHAVE, token);
}

export function apagarToken() {
  localStorage.removeItem(CHAVE);
}
