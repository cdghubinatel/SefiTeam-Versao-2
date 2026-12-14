import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { criarQueryClient } from './api/query-client.js';
import { App } from './App.js';
import { rotas } from './routes/rotas.js';
import './styles/index.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('Elemento #root não encontrado no index.html.');
}

createRoot(raiz).render(
  <StrictMode>
    <App router={createBrowserRouter(rotas)} queryClient={criarQueryClient()} />
  </StrictMode>,
);
