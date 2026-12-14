import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { chavesDeGrupos, minhasFisicas } from '../../api/grupos.js';
import { formatarData, prazoEncerrado } from '../../lib/formatos.js';
import { Carregando, ErroDeConexao, NaoEncontrada } from '../estados/Estados.js';
import { AbaCriarGrupo } from './AbaCriarGrupo.js';
import { AbaEntrarEmGrupo } from './AbaEntrarEmGrupo.js';

const ABA_CRIAR = 1;

/**
 * Aluno/EntrarEmUmGrupo e Aluno/CriarUmGrupo: as duas abas do "Montar Grupo" de uma Física.
 * Os dados da Física vêm do mesmo `GET /fisicas/minhas` do dashboard (já em cache).
 */
export function MontarGrupo() {
  const fisicaId = Number(useParams().fisicaId);
  const [aba, setAba] = useState(0);
  /** Mensagem da ação concluída, levada ao dashboard pelo redirecionamento abaixo. */
  const [sucesso, setSucesso] = useState<string | null>(null);
  const consulta = useQuery({
    queryKey: chavesDeGrupos.minhasFisicas,
    queryFn: ({ signal }) => minhasFisicas(signal),
  });

  if (consulta.isPending) return <Carregando />;
  if (consulta.isError) return <ErroDeConexao tentarDeNovo={() => void consulta.refetch()} />;

  const { edicao, fisicas } = consulta.data;
  const fisica = fisicas.find((f) => f.id === fisicaId);
  if (!edicao || !fisica) return <NaoEncontrada />;
  // Quem já tem grupo, ou chegou depois do prazo, não monta grupo: o dashboard mostra o caso dele.
  // É também o único redirecionamento depois de criar ou entrar (a ação grava o grupo no cache):
  // um segundo `navigate` na ação disputaria o destino com este e perderia a mensagem.
  if (fisica.grupo || prazoEncerrado(edicao.dataLimite)) {
    return <Navigate to="/aluno" replace state={sucesso ? { sucesso } : undefined} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold text-neutral-800">Montar Grupo — {fisica.nome}</h1>
        <p className="mt-1 text-sm text-neutral-600">Edição {edicao.semestre}</p>
        <p className="mt-1 text-sm text-neutral-600">
          Mínimo {fisica.minimoIntegrantes}, máximo {fisica.maximoIntegrantes} integrantes · Prazo:{' '}
          {formatarData(edicao.dataLimite)}
        </p>
      </header>

      <TabGroup selectedIndex={aba} onChange={setAba} className="flex flex-col gap-4">
        <TabList className="grid grid-cols-2 gap-2">
          {['Entrar em um grupo', 'Criar um grupo'].map((rotulo) => (
            <Tab
              key={rotulo}
              className="rounded-lg border border-neutral-400 bg-neutral-200 px-3 py-2 font-semibold text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 data-selected:border-primary-500 data-selected:bg-primary-50 data-selected:text-primary-500 sm:text-lg"
            >
              {rotulo}
            </Tab>
          ))}
        </TabList>
        <TabPanels>
          <TabPanel>
            <AbaEntrarEmGrupo
              fisica={fisica}
              aoQuererCriar={() => setAba(ABA_CRIAR)}
              aoConcluir={setSucesso}
            />
          </TabPanel>
          <TabPanel>
            <AbaCriarGrupo fisica={fisica} aoConcluir={setSucesso} />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
}
