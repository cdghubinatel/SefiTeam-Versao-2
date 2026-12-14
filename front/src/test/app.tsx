import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter } from 'react-router';
import { criarQueryClient } from '../api/query-client.js';
import type { Usuario } from '../api/tipos.js';
import { salvarToken } from '../api/token.js';
import { App } from '../App.js';
import { rotas } from '../routes/rotas.js';
import { rotaDaApi } from './api.js';
import { server } from './server.js';

export const alunaMaria: Usuario = {
  id: 7,
  login: 'GES589',
  nome: 'Maria Souza',
  papel: 'ALUNO',
};
export const admin: Usuario = { id: 1, login: 'ADMIN', nome: 'Administrador', papel: 'ADMIN' };

/** Deixa um usuário logado: token guardado e `GET /auth/me` respondendo com ele. */
export function logarComo(usuario: Usuario) {
  salvarToken('token.de.teste');
  server.use(http.get(rotaDaApi('/auth/me'), () => HttpResponse.json(usuario)));
}

/** Renderiza o app inteiro (sessão + rotas) a partir de uma URL. */
export function renderizarApp(caminho = '/') {
  const queryClient = criarQueryClient();
  // Nos testes, erro de rede não repete (a repetição espera ~1 s).
  queryClient.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } });
  const router = createMemoryRouter(rotas, { initialEntries: [caminho] });
  const usuario = userEvent.setup();
  render(<App router={router} queryClient={queryClient} />);
  return { router, queryClient, usuario };
}
