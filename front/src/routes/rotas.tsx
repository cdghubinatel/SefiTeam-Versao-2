import type { RouteObject } from 'react-router';
import { DashboardAluno } from '../pages/aluno/DashboardAluno.js';
import { MontarGrupo } from '../pages/aluno/MontarGrupo.js';
import { DuvidasAluno } from '../pages/duvidas/DuvidasAluno.js';
import { LoginPage } from '../pages/login/LoginPage.js';
import { ExigePapel, InicioPorPapel, RotaInexistente, SoAnonimo } from './guardas.js';
import { PaginaProvisoria } from './provisorias.js';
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
        children: [
          { path: '/aluno', element: <DashboardAluno /> },
          { path: '/aluno/fisicas/:fisicaId/grupo', element: <MontarGrupo /> },
          { path: '/duvidas', element: <DuvidasAluno /> },
        ],
      },
      {
        element: <ExigePapel papel="ADMIN" />,
        children: [
          { path: '/admin', element: <PaginaProvisoria titulo="Início do admin" /> },
          { path: '/admin/alunos', element: <PaginaProvisoria titulo="Lista de alunos" /> },
          { path: '/admin/grupos', element: <PaginaProvisoria titulo="Lista de grupos" /> },
          { path: '/admin/duvidas', element: <PaginaProvisoria titulo="Dúvidas frequentes" /> },
        ],
      },
      { path: '*', element: <RotaInexistente /> },
    ],
  },
];
