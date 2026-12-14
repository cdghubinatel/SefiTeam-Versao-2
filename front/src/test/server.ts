import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { MinhasFisicas } from '../api/tipos.js';
import { rotaDaApi } from './api.js';

// API falsa dos testes. Cada teste registra as respostas de que precisa com server.use(...),
// que têm prioridade sobre as padrão abaixo.
export const server = setupServer(
  // Tela inicial do aluno: todo teste que loga como aluno passa por ela. Os testes do dashboard
  // trocam esta resposta; os outros (login, rotas, menu) não dependem das Físicas.
  http.get(rotaDaApi('/fisicas/minhas'), () =>
    HttpResponse.json<MinhasFisicas>({ edicao: null, fisicas: [] }),
  ),
);
