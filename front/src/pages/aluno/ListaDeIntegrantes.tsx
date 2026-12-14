import { TrashIcon } from '@phosphor-icons/react';
import type { AlunoResumo } from '../../api/tipos.js';
import { Avatar } from '../../components/Avatar.js';

type Props = {
  alunos: AlunoResumo[];
  /** Código da Física, para a turma "Fis1-A". */
  codigoDaFisica: string;
  /** Nome da lista para o leitor de tela (ex.: "Integrantes do grupo 2"). */
  rotulo: string;
  /** Com ele, cada aluno ganha a lixeira (lista de colegas selecionados). */
  aoRemover?: (aluno: AlunoResumo) => void;
};

/** "João Victor Godoy da Silva / GES 589 · Turma Fis1-A", com o avatar, como no Figma. */
export function ListaDeIntegrantes({ alunos, codigoDaFisica, rotulo, aoRemover }: Props) {
  return (
    <ul aria-label={rotulo} className="flex flex-col gap-3">
      {alunos.map((aluno) => (
        <li key={aluno.id} className="flex items-center gap-3 text-left">
          <Avatar nome={aluno.nome} />
          <div className="min-w-0 flex-1 text-sm">
            <p className="break-words text-neutral-800">{aluno.nome}</p>
            <p className="text-neutral-600">
              {[aluno.curso, aluno.matricula].filter(Boolean).join(' ')} · Turma {codigoDaFisica}-
              {aluno.turma}
            </p>
          </div>
          {aoRemover && (
            <button
              type="button"
              onClick={() => aoRemover(aluno)}
              aria-label={`Tirar ${aluno.nome} da seleção`}
              className="rounded-lg p-2 text-2xl text-danger-text hover:bg-danger-bg focus-visible:outline-2 focus-visible:outline-primary-500"
            >
              <TrashIcon aria-hidden="true" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
