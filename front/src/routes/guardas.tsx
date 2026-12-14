import { Navigate, Outlet, useLocation } from 'react-router';
import type { Papel } from '../api/tipos.js';
import { RodapeInatel } from '../components/RodapeInatel.js';
import { NaoEncontrada, SemAcesso } from '../pages/estados/Estados.js';
import { useSessao } from '../sessao/sessao.js';
import { LayoutLogado } from './LayoutLogado.js';

/** Página que o usuário tentou abrir antes de ser mandado para o login. */
type EstadoDoLogin = { de?: string } | null;

/** Início de cada papel. */
const INICIO: Record<Papel, string> = { ALUNO: '/aluno', ADMIN: '/admin' };

/**
 * Rotas de um papel, dentro do layout logado. Sem login: vai para o login, lembrando a
 * página pedida. Logado com outro papel: "sem acesso", sem deslogar (a mesma regra do 403).
 */
export function ExigePapel({ papel }: { papel: Papel }) {
  const sessao = useSessao();
  const location = useLocation();

  if (sessao.estado !== 'logado') {
    const estado: EstadoDoLogin = { de: `${location.pathname}${location.search}` };
    return <Navigate to="/login" replace state={estado} />;
  }
  return (
    <LayoutLogado usuario={sessao.usuario}>
      {sessao.usuario.papel === papel ? <Outlet /> : <SemAcesso />}
    </LayoutLogado>
  );
}

/**
 * O login é só para quem não entrou. Logado (inclusive logo depois de entrar), vai para a
 * página que tinha pedido antes do login, ou para o início do papel. É o único lugar que
 * redireciona depois do login: dois redirecionamentos disputariam o destino.
 */
export function SoAnonimo() {
  const sessao = useSessao();
  const location = useLocation();

  if (sessao.estado !== 'logado') {
    return <Outlet />;
  }
  const de = (location.state as EstadoDoLogin)?.de;
  return <Navigate to={de?.startsWith('/') ? de : '/'} replace />;
}

/** "/" leva ao início do papel, ou ao login. */
export function InicioPorPapel() {
  const sessao = useSessao();
  const destino = sessao.estado === 'logado' ? INICIO[sessao.usuario.papel] : '/login';
  return <Navigate to={destino} replace />;
}

/** Rota inexistente: dentro do layout para quem entrou; sozinha (com o rodapé) para quem não. */
export function RotaInexistente() {
  const sessao = useSessao();
  if (sessao.estado === 'logado') {
    return (
      <LayoutLogado usuario={sessao.usuario}>
        <NaoEncontrada />
      </LayoutLogado>
    );
  }
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 px-6">
      <NaoEncontrada />
      <RodapeInatel />
    </div>
  );
}
