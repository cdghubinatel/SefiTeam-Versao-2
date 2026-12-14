/** Endereço da API em desenvolvimento e nos testes, quando VITE_API_URL não foi definida. */
export const API_URL_DE_DESENVOLVIMENTO = 'http://127.0.0.1:3333';

/**
 * Endereço da API. Em produção, VITE_API_URL é obrigatória: sem ela, o app chamaria a API
 * de desenvolvimento, e é melhor falhar logo do que publicar um build quebrado.
 */
export function urlDaApi(env: Pick<ImportMetaEnv, 'VITE_API_URL' | 'PROD'> = import.meta.env) {
  if (env.VITE_API_URL) {
    return env.VITE_API_URL.replace(/\/+$/, '');
  }
  if (env.PROD) {
    throw new Error('VITE_API_URL não definida: configure o endereço da API no build.');
  }
  return API_URL_DE_DESENVOLVIMENTO;
}
