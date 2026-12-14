import { QuestionIcon } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { ErroDaApi, mensagemDoErro } from '../../api/erros.js';
import {
  chavesDeGrupos,
  entrarNoGrupo,
  gravarMeuGrupo,
  gruposParaEntrar,
} from '../../api/grupos.js';
import type { FisicaDoAluno, Grupo } from '../../api/tipos.js';
import { Botao } from '../../components/Botao.js';
import { Card } from '../../components/Card.js';
import { CardDeEstado } from '../../components/CardDeEstado.js';
import { Carregando, ErroDeConexao } from '../estados/Estados.js';
import { ConfirmarAcaoNoGrupo } from './ConfirmarAcaoNoGrupo.js';
import { ListaDeIntegrantes } from './ListaDeIntegrantes.js';

type Props = {
  fisica: FisicaDoAluno;
  aoQuererCriar: () => void;
  /** Depois de entrar, com a mensagem de sucesso (o Montar Grupo leva ao dashboard). */
  aoConcluir: (mensagem: string) => void;
};

/** Aba "Entrar em um grupo": os grupos com vaga (e, sem multiturma, da turma do aluno). */
export function AbaEntrarEmGrupo({ fisica, aoQuererCriar, aoConcluir }: Props) {
  const [escolhido, setEscolhido] = useState<Grupo | null>(null);
  return (
    <>
      <ListaDeGrupos fisica={fisica} aoQuererCriar={aoQuererCriar} aoEscolher={setEscolhido} />
      {/* Fora da lista: se a vaga acabar, a lista recarrega (até vazia) e o erro continua à vista. */}
      {escolhido && (
        <ConfirmarEntrada
          grupo={escolhido}
          fisica={fisica}
          aoFechar={() => setEscolhido(null)}
          aoConcluir={aoConcluir}
        />
      )}
    </>
  );
}

function ListaDeGrupos({
  fisica,
  aoQuererCriar,
  aoEscolher,
}: Omit<Props, 'aoConcluir'> & { aoEscolher: (grupo: Grupo) => void }) {
  const consulta = useQuery({
    queryKey: chavesDeGrupos.gruposParaEntrar(fisica.id),
    queryFn: ({ signal }) => gruposParaEntrar(fisica.id, signal),
  });

  if (consulta.isPending) return <Carregando nivelDoTitulo="h2" />;
  if (consulta.isError) {
    // Ganhou um grupo enquanto a tela estava aberta (um colega o incluiu): o dashboard mostra.
    if (consulta.error instanceof ErroDaApi && consulta.error.codigo === 'JA_EM_GRUPO') {
      return <Navigate to="/aluno" replace />;
    }
    return <ErroDeConexao nivelDoTitulo="h2" tentarDeNovo={() => void consulta.refetch()} />;
  }

  if (consulta.data.length === 0) {
    return (
      <CardDeEstado
        nivelDoTitulo="h2"
        icone={<QuestionIcon />}
        titulo="Nenhum grupo com vaga no momento"
        descricao="Crie um grupo ao invés disso"
        acao={<Botao onClick={aoQuererCriar}>Criar um grupo</Botao>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {consulta.data.map((grupo) => (
        <Card key={grupo.id} className="flex flex-col items-center gap-4 text-center">
          <div>
            <h2 className="font-semibold text-neutral-800">Grupo {grupo.numero}</h2>
            <p className="text-sm text-neutral-600">
              {grupo.integrantes.length}/{fisica.maximoIntegrantes} integrantes
            </p>
          </div>
          <ListaDeIntegrantes
            alunos={grupo.integrantes}
            codigoDaFisica={fisica.codigo}
            rotulo={`Integrantes do grupo ${grupo.numero}`}
          />
          <Botao
            className="w-full"
            onClick={() => aoEscolher(grupo)}
            aria-label={`Entrar no grupo ${grupo.numero}`}
          >
            Entrar
          </Botao>
        </Card>
      ))}
    </div>
  );
}

function ConfirmarEntrada({
  grupo,
  fisica,
  aoFechar,
  aoConcluir,
}: {
  grupo: Grupo;
  fisica: FisicaDoAluno;
  aoFechar: () => void;
  aoConcluir: (mensagem: string) => void;
}) {
  const queryClient = useQueryClient();
  const entrada = useMutation({
    mutationFn: () => entrarNoGrupo(grupo.id),
    onSuccess: (atualizado) => {
      aoConcluir(`Você entrou no Grupo ${atualizado.numero} de ${fisica.nome}.`);
      gravarMeuGrupo(queryClient, fisica.id, atualizado);
    },
    // Sucesso, ou a vaga acabou (outro aluno entrou antes): as listas mudaram. Sem `await`: o
    // resultado aparece na hora, e as listas recarregam em seguida.
    onSettled: () => void queryClient.invalidateQueries({ queryKey: chavesDeGrupos.todas }),
  });

  return (
    <ConfirmarAcaoNoGrupo
      titulo="Confirmar entrada no grupo?"
      aoConfirmar={() => entrada.mutate()}
      aoFechar={aoFechar}
      enviando={entrada.isPending}
      erro={entrada.isError ? mensagemDoErro(entrada.error) : undefined}
    />
  );
}
