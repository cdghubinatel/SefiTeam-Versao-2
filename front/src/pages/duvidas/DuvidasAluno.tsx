import { ChatCircleDotsIcon } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { chavesDeDuvidas, listarDuvidas } from '../../api/duvidas.js';
import { CardDeEstado } from '../../components/CardDeEstado.js';
import { Carregando, ErroDeConexao } from '../estados/Estados.js';

/**
 * Aluno/DuvidasFrequentes: perguntas e respostas na ordem do admin. Sem subtítulo de edição:
 * as dúvidas são globais (ver pendencias-design.md).
 */
export function DuvidasAluno() {
  const consulta = useQuery({
    queryKey: chavesDeDuvidas.lista,
    queryFn: ({ signal }) => listarDuvidas(signal),
  });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-center text-2xl font-bold text-neutral-800">Dúvidas Frequentes</h1>
      {consulta.isPending ? (
        <Carregando nivelDoTitulo="h2" />
      ) : consulta.isError ? (
        <ErroDeConexao nivelDoTitulo="h2" tentarDeNovo={() => void consulta.refetch()} />
      ) : consulta.data.length === 0 ? (
        <CardDeEstado
          nivelDoTitulo="h2"
          icone={<ChatCircleDotsIcon />}
          titulo="Nenhuma dúvida cadastrada ainda."
        />
      ) : (
        <ul className="flex flex-col gap-8 text-center">
          {consulta.data.map((duvida) => (
            <li key={duvida.id}>
              <h2 className="font-semibold break-words text-neutral-800">{duvida.pergunta}</h2>
              {/* As quebras de linha da resposta valem; o texto nunca é lido como HTML. */}
              <p className="mt-2 text-sm break-words whitespace-pre-line text-neutral-600">
                {duvida.resposta}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
