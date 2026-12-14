import type { ReactNode } from 'react';
import { Header } from '../components/Header.js';
import { RodapeInatel } from '../components/RodapeInatel.js';
import type { Usuario } from '../api/tipos.js';
import { useSessao } from '../sessao/sessao.js';

/** Moldura das telas de quem entrou: header do papel, conteúdo e o rodapé do Inatel. */
export function LayoutLogado({ usuario, children }: { usuario: Usuario; children: ReactNode }) {
  const { sair } = useSessao();
  return (
    <div className="flex min-h-svh flex-col">
      <Header papel={usuario.papel} aoSair={() => void sair()} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>
      <div className="pb-8">
        <RodapeInatel />
      </div>
    </div>
  );
}
