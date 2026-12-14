import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { chavesDeGrupos, colegasDisponiveis } from '../../api/grupos.js';
import type { AlunoResumo } from '../../api/tipos.js';
import { Avatar } from '../../components/Avatar.js';
import { CampoDeBusca } from '../../components/CampoDeBusca.js';
import { Faixa } from '../../components/Faixa.js';
import { useValorAtrasado } from '../../lib/useValorAtrasado.js';
import { ListaDeIntegrantes } from './ListaDeIntegrantes.js';

type Props = {
  fisicaId: number;
  codigoDaFisica: string;
  selecionados: AlunoResumo[];
  aoMudar: (selecionados: AlunoResumo[]) => void;
  /** Quantos colegas cabem (vagas). Cheio, os não marcados ficam desabilitados. */
  limite: number;
  /** Ex.: "3/10 integrantes", entre a lista da busca e a dos selecionados. */
  contador: ReactNode;
};

/**
 * Busca de colegas sem grupo (aba "Criar um grupo" e "Adicionar membros"). A busca é feita
 * pela API, que ignora acentos e maiúsculas, depois que o aluno para de digitar.
 */
export function SelecaoDeColegas({
  fisicaId,
  codigoDaFisica,
  selecionados,
  aoMudar,
  limite,
  contador,
}: Props) {
  const [busca, setBusca] = useState('');
  const buscaAtrasada = useValorAtrasado(busca.trim());
  const consulta = useQuery({
    queryKey: chavesDeGrupos.colegas(fisicaId, buscaAtrasada),
    queryFn: ({ signal }) => colegasDisponiveis(fisicaId, buscaAtrasada, signal),
    // Mantém a lista anterior enquanto a nova busca chega (sem piscar).
    placeholderData: keepPreviousData,
  });

  const idsSelecionados = new Set(selecionados.map((aluno) => aluno.id));
  const cheio = selecionados.length >= limite;

  function alternar(colega: AlunoResumo) {
    aoMudar(
      idsSelecionados.has(colega.id)
        ? selecionados.filter((aluno) => aluno.id !== colega.id)
        : [...selecionados, colega],
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <CampoDeBusca
        rotulo="Buscar por nome ou matrícula"
        placeholder="Ex.: joao encontra João"
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
      />

      {consulta.isPending ? (
        <p role="status" className="text-center text-sm text-neutral-600">
          Buscando colegas...
        </p>
      ) : consulta.isError ? (
        <Faixa variante="erro">Não foi possível buscar os colegas. Tente de novo.</Faixa>
      ) : consulta.data.length === 0 ? (
        <p className="text-center text-sm text-neutral-600">
          {buscaAtrasada ? 'Nenhum colega encontrado.' : 'Nenhum colega sem grupo nesta Física.'}
        </p>
      ) : (
        <ul
          aria-label="Colegas sem grupo"
          className="max-h-72 divide-y divide-neutral-200 overflow-y-auto rounded-lg border border-neutral-200"
        >
          {consulta.data.map((colega) => {
            const marcado = idsSelecionados.has(colega.id);
            return (
              <li key={colega.id}>
                <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm has-disabled:cursor-not-allowed has-disabled:opacity-60">
                  <input
                    type="checkbox"
                    checked={marcado}
                    disabled={!marcado && cheio}
                    onChange={() => alternar(colega)}
                    className="size-4 accent-primary-500"
                  />
                  <Avatar nome={colega.nome} />
                  <span className="min-w-0 flex-1 truncate text-neutral-800">{colega.nome}</span>
                  <span className="text-neutral-600">
                    {[colega.curso, colega.matricula].filter(Boolean).join(' ')}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-center text-sm font-medium text-primary-600">{contador}</p>

      {selecionados.length > 0 && (
        <div className="rounded-2xl border border-primary-500 p-3">
          <ListaDeIntegrantes
            alunos={selecionados}
            codigoDaFisica={codigoDaFisica}
            rotulo="Colegas selecionados"
            aoRemover={alternar}
          />
        </div>
      )}
    </div>
  );
}
