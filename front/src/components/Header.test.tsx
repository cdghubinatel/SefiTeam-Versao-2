import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { rotaDaApi } from '../test/api.js';
import { admin, alunaMaria, logarComo, renderizarApp } from '../test/app.js';
import { server } from '../test/server.js';

/** O menu do desktop (o do mobile só existe aberto). */
function menuDesktop() {
  return screen.getAllByRole('navigation', { name: 'Menu principal' })[0]!;
}

function nomesDosLinks(menu: HTMLElement) {
  return within(menu)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('Header', () => {
  it('admin vê Home, Alunos, Grupos e Dúvidas', async () => {
    logarComo(admin);
    renderizarApp('/admin');
    await screen.findByRole('heading', { name: 'Início do admin' });

    expect(nomesDosLinks(menuDesktop())).toEqual(['Home', 'Alunos', 'Grupos', 'Dúvidas']);
  });

  it('aluno vê Home e Dúvidas', async () => {
    logarComo(alunaMaria);
    renderizarApp('/aluno');
    await screen.findByRole('heading', { name: 'Olá, Maria Souza' });

    expect(nomesDosLinks(menuDesktop())).toEqual(['Home', 'Dúvidas']);
  });

  it('destaca só o item da tela atual (Home não fica ativo nas outras telas do admin)', async () => {
    logarComo(admin);
    renderizarApp('/admin/grupos');
    await screen.findByRole('heading', { name: 'Lista de grupos' });

    const menu = menuDesktop();
    expect(within(menu).getByRole('link', { name: 'Grupos' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(menu).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('os links levam às telas', async () => {
    logarComo(admin);
    const { router, usuario } = renderizarApp('/admin');
    await screen.findByRole('heading', { name: 'Início do admin' });

    await usuario.click(within(menuDesktop()).getByRole('link', { name: 'Alunos' }));

    await screen.findByRole('heading', { name: 'Lista de alunos' });
    expect(router.state.location.pathname).toBe('/admin/alunos');
  });

  it('o logo leva ao início', async () => {
    logarComo(alunaMaria);
    server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.json([])));
    const { router, usuario } = renderizarApp('/duvidas');
    await screen.findByRole('heading', { name: 'Dúvidas Frequentes' });

    await usuario.click(screen.getByRole('link', { name: 'Início' }));

    await screen.findByRole('heading', { name: 'Olá, Maria Souza' });
    expect(router.state.location.pathname).toBe('/aluno');
  });

  describe('menu mobile', () => {
    it('abre e fecha pelo botão', async () => {
      logarComo(admin);
      const { usuario } = renderizarApp('/admin');
      await screen.findByRole('heading', { name: 'Início do admin' });

      const botao = screen.getByRole('button', { name: 'Abrir menu' });
      expect(botao).toHaveAttribute('aria-expanded', 'false');

      await usuario.click(botao);
      expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(screen.getAllByRole('navigation', { name: 'Menu principal' })).toHaveLength(2);

      await usuario.click(screen.getByRole('button', { name: 'Fechar menu' }));
      expect(screen.getAllByRole('navigation', { name: 'Menu principal' })).toHaveLength(1);
    });

    it('escolher um item navega e fecha o menu', async () => {
      logarComo(admin);
      const { router, usuario } = renderizarApp('/admin');
      await screen.findByRole('heading', { name: 'Início do admin' });

      await usuario.click(screen.getByRole('button', { name: 'Abrir menu' }));
      const menuMobile = screen.getAllByRole('navigation', { name: 'Menu principal' })[1]!;
      await usuario.click(within(menuMobile).getByRole('link', { name: 'Dúvidas' }));

      await screen.findByRole('heading', { name: 'Dúvidas frequentes' });
      expect(router.state.location.pathname).toBe('/admin/duvidas');
      expect(screen.getByRole('button', { name: 'Abrir menu' })).toBeInTheDocument();
    });

    it('Esc fecha o menu', async () => {
      logarComo(alunaMaria);
      const { usuario } = renderizarApp('/aluno');
      await screen.findByRole('heading', { name: 'Olá, Maria Souza' });

      await usuario.click(screen.getByRole('button', { name: 'Abrir menu' }));
      await usuario.keyboard('{Escape}');

      expect(screen.getByRole('button', { name: 'Abrir menu' })).toBeInTheDocument();
    });

    it('outras teclas não fecham o menu', async () => {
      logarComo(alunaMaria);
      const { usuario } = renderizarApp('/aluno');
      await screen.findByRole('heading', { name: 'Olá, Maria Souza' });

      await usuario.click(screen.getByRole('button', { name: 'Abrir menu' }));
      await usuario.keyboard('a');

      expect(screen.getByRole('button', { name: 'Fechar menu' })).toBeInTheDocument();
    });

    it('clicar fora fecha o menu', async () => {
      logarComo(alunaMaria);
      const { usuario } = renderizarApp('/aluno');
      await screen.findByRole('heading', { name: 'Olá, Maria Souza' });

      await usuario.click(screen.getByRole('button', { name: 'Abrir menu' }));
      const fundo = document.querySelector('header div[aria-hidden="true"].fixed');
      await usuario.click(fundo!);

      expect(screen.getByRole('button', { name: 'Abrir menu' })).toBeInTheDocument();
    });

    it('"Sair" do menu mobile encerra a sessão', async () => {
      logarComo(alunaMaria);
      server.use(
        http.post(rotaDaApi('/auth/logout'), () => new HttpResponse(null, { status: 204 })),
      );
      const { router, usuario } = renderizarApp('/aluno');
      await screen.findByRole('heading', { name: 'Olá, Maria Souza' });

      await usuario.click(screen.getByRole('button', { name: 'Abrir menu' }));
      const menuMobile = screen.getAllByRole('navigation', { name: 'Menu principal' })[1]!;
      await usuario.click(within(menuMobile).getByRole('button', { name: 'Sair' }));

      await screen.findByRole('button', { name: 'Entrar' });
      expect(router.state.location.pathname).toBe('/login');
    });
  });
});
