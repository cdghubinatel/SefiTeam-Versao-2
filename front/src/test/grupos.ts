import { http, HttpResponse } from 'msw';
import type { AlunoResumo, FisicaDoAluno, Grupo, MinhasFisicas } from '../api/tipos.js';
import { rotaDaApi } from './api.js';
import { server } from './server.js';

// 16/06/2099 23:59:59 em Brasília, como a API manda.
export const PRAZO_FUTURO = '2099-06-17T02:59:59.999Z';
export const PRAZO_PASSADO = '2020-06-17T02:59:59.999Z';

export function aluno(dados: Partial<AlunoResumo> = {}): AlunoResumo {
  return { id: 20, nome: 'Ana Souza', curso: 'GES', matricula: '9001', turma: 'A', ...dados };
}

export function fisica(dados: Partial<FisicaDoAluno> = {}): FisicaDoAluno {
  return {
    id: 1,
    codigo: 'Fis1',
    nome: 'Física 1',
    minimoIntegrantes: 2,
    maximoIntegrantes: 4,
    multiturma: false,
    turma: 'A',
    grupo: null,
    ...dados,
  };
}

export function grupo(dados: Partial<Grupo> = {}): Grupo {
  return {
    id: 10,
    numero: 2,
    fisicaId: 3,
    formado: true,
    integrantes: [
      aluno({ id: 7, nome: 'Maria Souza', curso: 'GES', matricula: '589' }),
      aluno({ id: 8, nome: 'João Victor Godoy da Silva', curso: 'GEC', matricula: '1020' }),
    ],
    ...dados,
  };
}

/** `GET /fisicas/minhas` respondendo com estes dados. */
export function responderMinhasFisicas(dados: MinhasFisicas) {
  server.use(http.get(rotaDaApi('/fisicas/minhas'), () => HttpResponse.json(dados)));
}

/** Edição ativa, com prazo no futuro, só com estas Físicas. */
export function edicaoCom(...fisicas: FisicaDoAluno[]): MinhasFisicas {
  return { edicao: { semestre: '2026/1', dataLimite: PRAZO_FUTURO }, fisicas };
}
