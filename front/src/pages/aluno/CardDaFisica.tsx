import type { FisicaDoAluno, Grupo } from '../../api/tipos.js';
import { Avatar } from '../../components/Avatar.js';
import { LinkBotao } from '../../components/Botao.js';
import { Card } from '../../components/Card.js';
import { Status } from '../../components/Status.js';
import { formatarData, prazoEncerrado } from '../../lib/formatos.js';

type Props = { fisica: FisicaDoAluno; dataLimite: string };

/** Card de uma Física no dashboard do aluno: o grupo dele, ou o caminho para montar um. */
export function CardDaFisica({ fisica, dataLimite }: Props) {
  const { grupo } = fisica;
  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <h2 className="font-semibold text-neutral-800">{fisica.nome}</h2>
        {!grupo ? (
          <Status variante="semGrupo">Sem grupo</Status>
        ) : grupo.formado ? (
          <Status variante="formado">Grupo formado</Status>
        ) : (
          // Abaixo do mínimo: acontece quando o admin remove alguém ou cria um grupo menor.
          <Status variante="naoFormado">Grupo não formado</Status>
        )}
      </div>

      {grupo ? (
        <DadosDoGrupo grupo={grupo} fisica={fisica} />
      ) : (
        <SemGrupo fisicaId={fisica.id} dataLimite={dataLimite} />
      )}
    </Card>
  );
}

function SemGrupo({ fisicaId, dataLimite }: { fisicaId: number; dataLimite: string }) {
  if (prazoEncerrado(dataLimite)) {
    return (
      <p className="text-sm text-neutral-600">
        Prazo encerrado. Procure o professor para entrar num grupo.
      </p>
    );
  }
  return (
    <>
      <p className="text-sm text-neutral-600">Prazo: {formatarData(dataLimite)}</p>
      <LinkBotao to={`/aluno/fisicas/${fisicaId}/grupo`} className="w-full">
        Montar meu grupo
      </LinkBotao>
    </>
  );
}

function DadosDoGrupo({ grupo, fisica }: { grupo: Grupo; fisica: FisicaDoAluno }) {
  return (
    <>
      <div className="text-neutral-800">
        <p>Grupo {grupo.numero}</p>
        {/* O total é o máximo da Física (pendencias-design.md, "Contador de integrantes"). */}
        <p>
          Número de Integrantes: {grupo.integrantes.length}/{fisica.maximoIntegrantes}
        </p>
      </div>
      <ul aria-label={`Integrantes do grupo ${grupo.numero}`} className="flex flex-col gap-3">
        {grupo.integrantes.map((integrante) => (
          <li key={integrante.id} className="flex items-center gap-3 text-left">
            <Avatar nome={integrante.nome} />
            <div className="text-sm">
              <p className="text-neutral-800">{integrante.nome}</p>
              <p className="text-neutral-600">
                {[integrante.curso, integrante.matricula].filter(Boolean).join(' ')} · Turma{' '}
                {fisica.codigo}-{integrante.turma}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
