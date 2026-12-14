import { ListIcon, XIcon } from '@phosphor-icons/react';
import { useEffect, useId, useState } from 'react';
import { Link, NavLink } from 'react-router';
import type { Papel } from '../api/tipos.js';
import logoSefitel from '../assets/sefitel.png';

type ItemDoMenu = { rotulo: string; para: string; /** Ativo só na rota exata. */ exato?: boolean };

// Menu fixo de cada papel (docs/pendencias-design.md, "Menu do admin" e "Menu do aluno").
const MENU: Record<Papel, ItemDoMenu[]> = {
  ADMIN: [
    // "/admin" é o começo de todas as rotas do admin: sem `exato`, ficaria sempre ativo.
    { rotulo: 'Home', para: '/admin', exato: true },
    { rotulo: 'Alunos', para: '/admin/alunos' },
    { rotulo: 'Grupos', para: '/admin/grupos' },
    { rotulo: 'Dúvidas', para: '/admin/duvidas' },
  ],
  ALUNO: [
    // As telas de grupo do aluno (/aluno/...) contam como Home.
    { rotulo: 'Home', para: '/aluno' },
    { rotulo: 'Dúvidas', para: '/duvidas' },
  ],
};

type Props = { papel: Papel; aoSair: () => void };

/** Header do Figma (variantes Admin e Aluno), com o "Menu mobile" em telas pequenas. */
export function Header({ papel, aoSair }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const idDoMenu = useId();
  const itens = MENU[papel];

  // Esc fecha o menu mobile.
  useEffect(() => {
    if (!menuAberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAberto(false);
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [menuAberto]);

  const fecharMenu = () => setMenuAberto(false);

  return (
    <header className="relative z-20 border-b border-neutral-200 bg-neutral-0">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6">
        <Link to="/" aria-label="Início" onClick={fecharMenu}>
          <img src={logoSefitel} alt="SEFITEL" className="h-10 w-auto" />
        </Link>

        {/* Desktop */}
        <nav aria-label="Menu principal" className="hidden items-center gap-8 md:flex">
          {itens.map((item) => (
            <NavLink
              key={item.para}
              to={item.para}
              end={item.exato}
              className={({ isActive }) =>
                `text-sm font-medium underline-offset-8 hover:text-primary-600 ${
                  isActive ? 'text-primary-600 underline decoration-2' : 'text-neutral-800'
                }`
              }
            >
              {item.rotulo}
            </NavLink>
          ))}
          <span aria-hidden="true" className="h-6 w-px bg-neutral-200" />
          <button
            type="button"
            onClick={aoSair}
            className="text-sm font-medium text-neutral-400 hover:text-neutral-600"
          >
            Sair
          </button>
        </nav>

        {/* Mobile */}
        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-lg text-2xl text-neutral-800 hover:bg-neutral-50 md:hidden"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls={idDoMenu}
          onClick={() => setMenuAberto(!menuAberto)}
        >
          {menuAberto ? <XIcon /> : <ListIcon />}
        </button>
      </div>

      {menuAberto && (
        <>
          {/* Clicar fora fecha o menu. */}
          <div aria-hidden="true" className="fixed inset-0 top-18 md:hidden" onClick={fecharMenu} />
          <nav
            id={idDoMenu}
            aria-label="Menu principal"
            className="absolute inset-x-0 top-full border-b border-neutral-200 bg-neutral-0 shadow-md md:hidden"
          >
            {itens.map((item) => (
              <NavLink
                key={item.para}
                to={item.para}
                end={item.exato}
                onClick={fecharMenu}
                className={({ isActive }) =>
                  `block border-b border-neutral-200 px-6 py-4 text-left font-medium ${
                    isActive ? 'bg-primary-50 text-primary-600' : 'text-neutral-800'
                  }`
                }
              >
                {item.rotulo}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                fecharMenu();
                aoSair();
              }}
              className="block w-full px-6 py-4 text-left font-medium text-neutral-400"
            >
              Sair
            </button>
          </nav>
        </>
      )}
    </header>
  );
}
