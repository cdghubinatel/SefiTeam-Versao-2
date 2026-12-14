import { useState } from 'react';
import type { FisicaDoAluno, Grupo } from '../../api/tipos.js';
import { Botao, LinkBotao } from '../../components/Botao.js';
import { Card } from '../../components/Card.js';
import { Status } from '../../components/Status.js';
import { formatarData, prazoEncerrado } from '../../lib/formatos.js';
import { ListaDeIntegrantes } from './ListaDeIntegrantes.js';
import { ModalAdicionarMembros } from './ModalAdicionarMembros.js';

type Props = {
  fisica: FisicaDoAluno;
  dataLimite: string;
  /** Mensagem de sucesso depois de adicionar colegas ao grupo. */
  aoConcluir: (mensagem: string) => void;
};

/** Card de uma Física no dashboard do aluno: o grupo dele, ou o caminho para montar um. */
export function CardDaFisica({ fisica, dataLimite, aoConcluir }: Props) {
  const { grupo } = fisica;
  const encerrado = prazoEncerrado(dataLimite);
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
        <DadosDoGrupo grupo={grupo} fisica={fisica} encerrado={encerrado} aoConcluir={aoConcluir} />
      ) : encerrado ? (
        <p className="text-sm text-neutral-600">
          Prazo encerrado. Procure o professor para entrar num grupo.
        </p>
      ) : (
        <>
          <p className="text-sm text-neutral-600">Prazo: {formatarData(dataLimite)}</p>
          <LinkBotao to={`/aluno/fisicas/${fisica.id}/grupo`} className="w-full">
            Montar meu grupo
          </LinkBotao>
        </>
      )}
    </Card>
  );
}

function DadosDoGrupo({
  grupo,
  fisica,
  encerrado,
  aoConcluir,
}: {
  grupo: Grupo;
  fisica: FisicaDoAluno;
  encerrado: boolean;
  aoConcluir: (mensagem: string) => void;
}) {
  const [adicionando, setAdicionando] = useState(false);
  // O botão some com o grupo cheio ou depois do prazo (pendencias-design.md).
  const podeAdicionar = !encerrado && grupo.integrantes.length < fisica.maximoIntegrantes;
  return (
    <>
      <div className="text-neutral-800">
        <p>Grupo {grupo.numero}</p>
        {/* O total é o máximo da Física (pendencias-design.md, "Contador de integrantes"). */}
        <p>
          Número de Integrantes: {grupo.integrantes.length}/{fisica.maximoIntegrantes}
        </p>
      </div>
      <ListaDeIntegrantes
        alunos={grupo.integrantes}
        codigoDaFisica={fisica.codigo}
        rotulo={`Integrantes do grupo ${grupo.numero}`}
      />
      {podeAdicionar && (
        <Botao className="w-full" onClick={() => setAdicionando(true)}>
          Adicionar membros
        </Botao>
      )}
      {adicionando && (
        <ModalAdicionarMembros
          grupo={grupo}
          fisica={fisica}
          aoFechar={() => setAdicionando(false)}
          aoConcluir={(mensagem) => {
            setAdicionando(false);
            aoConcluir(mensagem);
          }}
        />
      )}
    </>
  );
}
