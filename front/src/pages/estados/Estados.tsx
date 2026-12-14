import {
  CircleNotchIcon,
  CompassIcon,
  LockSimpleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { Botao, LinkBotao } from '../../components/Botao.js';
import { CardDeEstado } from '../../components/CardDeEstado.js';

/** Logado com outro papel (ex.: aluno abrindo /admin): a mesma regra do 403 da API. */
export function SemAcesso() {
  return (
    <CardDeEstado
      icone={<LockSimpleIcon />}
      titulo="Sem acesso"
      descricao="Você não tem permissão para ver esta página."
      acao={<LinkBotao to="/">Voltar ao início</LinkBotao>}
    />
  );
}

export function NaoEncontrada() {
  return (
    <CardDeEstado
      icone={<CompassIcon />}
      titulo="Página não encontrada"
      descricao="O endereço não existe ou mudou."
      acao={<LinkBotao to="/">Voltar ao início</LinkBotao>}
    />
  );
}

/** `nivelDoTitulo="h2"` quando aparece dentro de uma tela que já tem o próprio `h1`. */
type NivelDoTitulo = { nivelDoTitulo?: 'h1' | 'h2' };

export function Carregando({ nivelDoTitulo }: NivelDoTitulo = {}) {
  return (
    <CardDeEstado
      nivelDoTitulo={nivelDoTitulo}
      role="status"
      icone={<CircleNotchIcon className="animate-spin" />}
      titulo="Carregando..."
    />
  );
}

export function ErroDeConexao({
  tentarDeNovo,
  nivelDoTitulo,
}: { tentarDeNovo: () => void } & NivelDoTitulo) {
  return (
    <CardDeEstado
      nivelDoTitulo={nivelDoTitulo}
      role="alert"
      icone={<WarningCircleIcon />}
      titulo="Não foi possível falar com o servidor"
      descricao="Verifique sua conexão e tente de novo."
      acao={<Botao onClick={tentarDeNovo}>Tentar de novo</Botao>}
    />
  );
}
