import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server.js';

// Requisição sem resposta registrada falha o teste, em vez de ir para a rede.
// (No MSW 3, a opção se chama onUnhandledFrame: vale para requisições e WebSocket.)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  // O token fica no localStorage: sem isso, um teste logado vazaria para o próximo.
  localStorage.clear();
});

afterAll(() => server.close());
