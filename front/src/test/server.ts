import { setupServer } from 'msw/node';

// API falsa dos testes. Cada teste registra as respostas de que precisa com server.use(...).
export const server = setupServer();
