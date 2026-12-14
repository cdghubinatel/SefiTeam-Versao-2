// Telas provisórias: só para as rotas funcionarem. Cada uma é trocada pela tela de verdade
// na entrega correspondente (ver docs/roadmap.md, seção Front-end).
import { Link } from 'react-router';
import { Botao } from '../components/Botao.js';
import { useSessao } from '../sessao/sessao.js';

export function PaginaProvisoria({ titulo }: { titulo: string }) {
  const sessao = useSessao();
  return (
    <main className="flex flex-col items-center gap-4 p-8">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      {sessao.estado === 'logado' && <p>Olá, {sessao.usuario.nome}</p>}
      <Botao variante="secundario" onClick={() => void sessao.sair()}>
        Sair
      </Botao>
    </main>
  );
}

export function SemAcesso() {
  return (
    <main className="flex flex-col items-center gap-4 p-8">
      <h1 className="text-2xl font-bold">Sem acesso</h1>
      <p>Você não tem permissão para acessar esta página.</p>
      <Link to="/" className="text-primary-600 underline">
        Voltar ao início
      </Link>
    </main>
  );
}

export function NaoEncontrada() {
  return (
    <main className="flex flex-col items-center gap-4 p-8">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <Link to="/" className="text-primary-600 underline">
        Voltar ao início
      </Link>
    </main>
  );
}
