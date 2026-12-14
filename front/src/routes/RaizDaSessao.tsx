import { Outlet } from 'react-router';
import { Botao } from '../components/Botao.js';
import { useSessao } from '../sessao/sessao.js';

/**
 * Raiz de todas as rotas: só mostra as telas depois de saber quem está logado.
 * Provisório: a aparência de "carregando" e do erro entra na entrega de layout.
 */
export function RaizDaSessao() {
  const sessao = useSessao();

  if (sessao.estado === 'carregando') {
    return (
      <p role="status" className="p-8 text-center text-neutral-600">
        Carregando...
      </p>
    );
  }

  if (sessao.estado === 'erro') {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 p-8 text-center">
        <p className="text-neutral-800">Não foi possível falar com o servidor.</p>
        <Botao onClick={sessao.tentarDeNovo}>Tentar de novo</Botao>
      </div>
    );
  }

  return <Outlet />;
}
