import { Botao } from '../../components/Botao.js';
import { Faixa } from '../../components/Faixa.js';
import { Modal } from '../../components/Modal.js';

type Props = {
  titulo: string;
  aoConfirmar: () => void;
  aoFechar: () => void;
  /** Enquanto a API responde: o Confirmar fica desabilitado e o modal não fecha. */
  enviando: boolean;
  erro?: string;
};

/** "Confirmar entrada no grupo?" / "Confirmar criação do grupo?", como no Figma. */
export function ConfirmarAcaoNoGrupo({ titulo, aoConfirmar, aoFechar, enviando, erro }: Props) {
  const fechar = () => {
    if (!enviando) aoFechar();
  };
  return (
    <Modal
      aberto
      aoFechar={fechar}
      titulo={titulo}
      acoes={
        <>
          <Botao variante="secundario" onClick={fechar} disabled={enviando}>
            Cancelar
          </Botao>
          <Botao onClick={aoConfirmar} carregando={enviando}>
            Confirmar
          </Botao>
        </>
      }
    >
      <Faixa variante="aviso">Depois de confirmar, você não poderá sair desse grupo</Faixa>
      {erro && <Faixa variante="erro">{erro}</Faixa>}
    </Modal>
  );
}
