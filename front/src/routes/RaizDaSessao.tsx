import { Outlet } from 'react-router';
import { Carregando, ErroDeConexao } from '../pages/estados/Estados.js';
import { useSessao } from '../sessao/sessao.js';

/** Raiz de todas as rotas: só mostra as telas depois de saber quem está logado. */
export function RaizDaSessao() {
  const sessao = useSessao();

  if (sessao.estado === 'carregando' || sessao.estado === 'erro') {
    return (
      <div className="flex min-h-svh items-center justify-center px-6">
        {sessao.estado === 'carregando' ? (
          <Carregando />
        ) : (
          <ErroDeConexao tentarDeNovo={sessao.tentarDeNovo} />
        )}
      </div>
    );
  }

  return <Outlet />;
}
