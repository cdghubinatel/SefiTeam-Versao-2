import type { RouteObject } from 'react-router';
import { LoginPage } from '../pages/login/LoginPage.js';
import { ExigePapel, InicioPorPapel, SoAnonimo } from './guardas.js';
import { NaoEncontrada, PaginaProvisoria } from './provisorias.js';
import { RaizDaSessao } from './RaizDaSessao.js';

/** Todas as rotas do app (tabela em front/README.md). */
export const rotas: RouteObject[] = [
  {
    element: <RaizDaSessao />,
    children: [
      { path: '/', element: <InicioPorPapel /> },
      { element: <SoAnonimo />, children: [{ path: '/login', element: <LoginPage /> }] },
      {
        element: <ExigePapel papel="ALUNO" />,
        children: [{ path: '/aluno', element: <PaginaProvisoria titulo="Início do aluno" /> }],
      },
      {
        element: <ExigePapel papel="ADMIN" />,
        children: [{ path: '/admin', element: <PaginaProvisoria titulo="Início do admin" /> }],
      },
      { path: '*', element: <NaoEncontrada /> },
    ],
  },
];
