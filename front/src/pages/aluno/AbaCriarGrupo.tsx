import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { mensagemDoErro } from '../../api/erros.js';
import { chavesDeGrupos, criarGrupo, gravarMeuGrupo } from '../../api/grupos.js';
import type { AlunoResumo, FisicaDoAluno } from '../../api/tipos.js';
import { Botao } from '../../components/Botao.js';
import { Card } from '../../components/Card.js';
import { Faixa } from '../../components/Faixa.js';
import { ConfirmarAcaoNoGrupo } from './ConfirmarAcaoNoGrupo.js';
import { SelecaoDeColegas } from './SelecaoDeColegas.js';

/**
 * Aba "Criar um grupo". O grupo já nasce formado: quem cria + colegas precisa chegar ao mínimo
 * da Física, e o botão só libera aí (a API confere de novo: `409 GRUPO_INCOMPLETO`).
 */
export function AbaCriarGrupo({
  fisica,
  aoConcluir,
}: {
  fisica: FisicaDoAluno;
  /** Depois de criar, com a mensagem de sucesso (o Montar Grupo leva ao dashboard). */
  aoConcluir: (mensagem: string) => void;
}) {
  const [colegas, setColegas] = useState<AlunoResumo[]>([]);
  const [confirmando, setConfirmando] = useState(false);
  // Quem cria conta como integrante.
  const integrantes = 1 + colegas.length;
  const faltam = fisica.minimoIntegrantes - integrantes;

  return (
    <Card className="flex flex-col gap-4">
      <SelecaoDeColegas
        fisicaId={fisica.id}
        codigoDaFisica={fisica.codigo}
        selecionados={colegas}
        aoMudar={setColegas}
        limite={fisica.maximoIntegrantes - 1}
        contador={`${integrantes}/${fisica.maximoIntegrantes} integrantes (com você)`}
      />
      {faltam > 0 && (
        <Faixa variante="info">
          Selecione mais {faltam} {faltam === 1 ? 'colega' : 'colegas'} para chegar ao mínimo de{' '}
          {fisica.minimoIntegrantes} integrantes.
        </Faixa>
      )}
      <Botao disabled={faltam > 0} onClick={() => setConfirmando(true)}>
        Criar grupo
      </Botao>
      {confirmando && (
        <ConfirmarCriacao
          fisica={fisica}
          colegas={colegas}
          aoFechar={() => setConfirmando(false)}
          aoConcluir={aoConcluir}
        />
      )}
    </Card>
  );
}

function ConfirmarCriacao({
  fisica,
  colegas,
  aoFechar,
  aoConcluir,
}: {
  fisica: FisicaDoAluno;
  colegas: AlunoResumo[];
  aoFechar: () => void;
  aoConcluir: (mensagem: string) => void;
}) {
  const queryClient = useQueryClient();
  const criacao = useMutation({
    mutationFn: () =>
      criarGrupo(
        fisica.id,
        colegas.map((colega) => colega.id),
      ),
    onSuccess: (grupo) => {
      aoConcluir(`Grupo ${grupo.numero} de ${fisica.nome} criado.`);
      gravarMeuGrupo(queryClient, fisica.id, grupo);
    },
    // Sucesso, ou um colega entrou em outro grupo no meio do caminho: as listas mudaram. Sem
    // `await`: o resultado aparece na hora, e as listas recarregam em seguida.
    onSettled: () => void queryClient.invalidateQueries({ queryKey: chavesDeGrupos.todas }),
  });

  return (
    <ConfirmarAcaoNoGrupo
      titulo="Confirmar criação do grupo?"
      aoConfirmar={() => criacao.mutate()}
      aoFechar={aoFechar}
      enviando={criacao.isPending}
      erro={criacao.isError ? mensagemDoErro(criacao.error) : undefined}
    />
  );
}
