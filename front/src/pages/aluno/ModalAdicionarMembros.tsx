import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { mensagemDoErro } from '../../api/erros.js';
import { adicionarIntegrantes, chavesDeGrupos } from '../../api/grupos.js';
import type { AlunoResumo, FisicaDoAluno, Grupo } from '../../api/tipos.js';
import { Botao } from '../../components/Botao.js';
import { Faixa } from '../../components/Faixa.js';
import { Modal } from '../../components/Modal.js';
import { SelecaoDeColegas } from './SelecaoDeColegas.js';

type Props = {
  grupo: Grupo;
  fisica: FisicaDoAluno;
  aoFechar: () => void;
  /** Depois de adicionar, com a mensagem de sucesso para o dashboard. */
  aoConcluir: (mensagem: string) => void;
};

/** Modal "Adicionar Aluno no Grupo" do Figma: o integrante inclui colegas até o máximo. */
export function ModalAdicionarMembros({ grupo, fisica, aoFechar, aoConcluir }: Props) {
  const queryClient = useQueryClient();
  const [colegas, setColegas] = useState<AlunoResumo[]>([]);
  const vagas = fisica.maximoIntegrantes - grupo.integrantes.length;
  const adicao = useMutation({
    mutationFn: () =>
      adicionarIntegrantes(
        grupo.id,
        colegas.map((colega) => colega.id),
      ),
    onSuccess: () => {
      const quantos =
        colegas.length === 1 ? '1 colega adicionado' : `${colegas.length} colegas adicionados`;
      aoConcluir(`${quantos} ao Grupo ${grupo.numero} de ${fisica.nome}.`);
    },
    // Sucesso ou erro (vaga ocupada, colega que entrou em outro grupo): as listas mudaram.
    // Sem `await`: o resultado aparece na hora, e as listas recarregam em seguida.
    onSettled: () => void queryClient.invalidateQueries({ queryKey: chavesDeGrupos.todas }),
  });

  const fechar = () => {
    if (!adicao.isPending) aoFechar();
  };

  return (
    <Modal
      aberto
      aoFechar={fechar}
      titulo={`Adicionar Aluno no Grupo ${grupo.numero} de ${fisica.nome}`}
      acoes={
        <>
          <Botao variante="secundario" onClick={fechar} disabled={adicao.isPending}>
            Cancelar
          </Botao>
          <Botao
            onClick={() => adicao.mutate()}
            disabled={colegas.length === 0}
            carregando={adicao.isPending}
          >
            Confirmar
          </Botao>
        </>
      }
    >
      <Faixa variante="aviso">Os alunos entram neste grupo.</Faixa>
      <SelecaoDeColegas
        fisicaId={fisica.id}
        codigoDaFisica={fisica.codigo}
        selecionados={colegas}
        aoMudar={setColegas}
        limite={vagas}
        contador={`${grupo.integrantes.length + colegas.length}/${fisica.maximoIntegrantes} Integrantes`}
      />
      {adicao.isError && <Faixa variante="erro">{mensagemDoErro(adicao.error)}</Faixa>}
    </Modal>
  );
}
