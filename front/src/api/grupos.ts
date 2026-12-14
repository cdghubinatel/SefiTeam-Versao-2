import type { QueryClient } from '@tanstack/react-query';
import { requisicao } from './cliente.js';
import type { AlunoResumo, Grupo, MinhasFisicas } from './tipos.js';

/** Chaves do cache do TanStack Query (as ações de grupo invalidam estas leituras). */
export const chavesDeGrupos = {
  /** Prefixo de tudo o que muda quando um grupo muda. */
  todas: ['fisicas'] as const,
  minhasFisicas: ['fisicas', 'minhas'] as const,
  gruposParaEntrar: (fisicaId: number) => ['fisicas', fisicaId, 'grupos'] as const,
  colegas: (fisicaId: number, busca: string) =>
    ['fisicas', fisicaId, 'colegas-disponiveis', busca] as const,
};

/** Físicas do aluno na edição ativa, cada uma com o grupo dele (ou `null`). */
export function minhasFisicas(sinal?: AbortSignal) {
  return requisicao<MinhasFisicas>('/fisicas/minhas', { sinal });
}

/**
 * Grava no cache o grupo que o aluno acabou de criar ou em que entrou, sem esperar a API
 * (a recarga vem em seguida). A tela muda na hora, e o Montar Grupo redireciona sozinho.
 */
export function gravarMeuGrupo(queryClient: QueryClient, fisicaId: number, grupo: Grupo) {
  queryClient.setQueryData<MinhasFisicas>(chavesDeGrupos.minhasFisicas, (dados) =>
    dados
      ? {
          ...dados,
          fisicas: dados.fisicas.map((f) => (f.id === fisicaId ? { ...f, grupo } : f)),
        }
      : dados,
  );
}

/** Grupos em que o aluno pode entrar agora: com vaga e, sem multiturma, da turma dele. */
export function gruposParaEntrar(fisicaId: number, sinal?: AbortSignal) {
  return requisicao<Grupo[]>(`/fisicas/${fisicaId}/grupos`, { sinal });
}

/** Colegas sem grupo que o aluno pode incluir. A busca ignora acentos e maiúsculas (no back). */
export function colegasDisponiveis(fisicaId: number, busca: string, sinal?: AbortSignal) {
  return requisicao<AlunoResumo[]>(`/fisicas/${fisicaId}/colegas-disponiveis`, {
    query: { busca: busca || undefined },
    sinal,
  });
}

/** Cria o grupo com quem cria + `colegas` (ids de aluno). */
export function criarGrupo(fisicaId: number, colegas: number[]) {
  return requisicao<Grupo>(`/fisicas/${fisicaId}/grupos`, { metodo: 'POST', corpo: { colegas } });
}

export function entrarNoGrupo(grupoId: number) {
  return requisicao<Grupo>(`/grupos/${grupoId}/entrar`, { metodo: 'POST' });
}

/** Inclui colegas num grupo (tudo ou nada). */
export function adicionarIntegrantes(grupoId: number, alunos: number[]) {
  return requisicao<Grupo>(`/grupos/${grupoId}/integrantes`, {
    metodo: 'POST',
    corpo: { alunos },
  });
}
