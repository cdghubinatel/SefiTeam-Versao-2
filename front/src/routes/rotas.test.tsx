import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { lerToken, salvarToken } from '../api/token.js';
import { respostaDeErro, rotaDaApi } from '../test/api.js';
import { admin, alunaMaria, logarComo, renderizarApp } from '../test/app.js';
import { server } from '../test/server.js';

describe('rotas', () => {
  describe('sem login', () => {
    it('"/" leva ao login', async () => {
      const { router } = renderizarApp('/');

      expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe('/login');
    });

    it('página protegida leva ao login, lembrando a página pedida', async () => {
      const { router } = renderizarApp('/admin?edicaoId=2');

      await screen.findByRole('button', { name: 'Entrar' });
      expect(router.state.location.pathname).toBe('/login');
      expect(router.state.location.state).toEqual({ de: '/admin?edicaoId=2' });
    });

    it('não chama /auth/me sem token', async () => {
      // Sem handler de /auth/me: se o app chamasse, o MSW falharia o teste.
      renderizarApp('/');

      expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    });
  });

  describe('logado', () => {
    it('"/" leva o aluno ao início do aluno', async () => {
      logarComo(alunaMaria);
      const { router } = renderizarApp('/');

      expect(await screen.findByRole('heading', { name: 'Olá, Maria Souza' })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe('/aluno');
    });

    it('"/" leva o admin ao início do admin', async () => {
      logarComo(admin);
      const { router } = renderizarApp('/');

      expect(await screen.findByRole('heading', { name: 'Início do admin' })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe('/admin');
    });

    it('quem já entrou e abre /login volta ao início', async () => {
      logarComo(admin);
      const { router } = renderizarApp('/login');

      await screen.findByRole('heading', { name: 'Início do admin' });
      expect(router.state.location.pathname).toBe('/admin');
    });

    it('rota de outro papel mostra "sem acesso", sem deslogar', async () => {
      logarComo(alunaMaria);
      const { router } = renderizarApp('/admin');

      expect(await screen.findByRole('heading', { name: 'Sem acesso' })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe('/admin');
      expect(lerToken()).toBe('token.de.teste');
      // Continua com o menu do próprio papel.
      expect(screen.queryByRole('link', { name: 'Alunos' })).not.toBeInTheDocument();
    });

    it('"Voltar ao início" do "sem acesso" leva ao início do papel', async () => {
      logarComo(alunaMaria);
      const { router, usuario } = renderizarApp('/admin');

      await usuario.click(await screen.findByRole('link', { name: 'Voltar ao início' }));

      await screen.findByRole('heading', { name: 'Olá, Maria Souza' });
      expect(router.state.location.pathname).toBe('/aluno');
    });

    it('rota inexistente mostra "página não encontrada" dentro do layout', async () => {
      logarComo(alunaMaria);
      renderizarApp('/nao-existe');

      expect(
        await screen.findByRole('heading', { name: 'Página não encontrada' }),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    });
  });

  describe('rota inexistente sem login', () => {
    it('mostra "página não encontrada" sem o header, e o início leva ao login', async () => {
      const { router, usuario } = renderizarApp('/nao-existe');

      expect(
        await screen.findByRole('heading', { name: 'Página não encontrada' }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();

      await usuario.click(screen.getByRole('link', { name: 'Voltar ao início' }));
      await screen.findByRole('button', { name: 'Entrar' });
      expect(router.state.location.pathname).toBe('/login');
    });
  });

  describe('carregando a sessão', () => {
    it('mostra "Carregando..." enquanto busca o usuário', async () => {
      logarComo(alunaMaria);
      renderizarApp('/aluno');

      expect(screen.getByRole('status')).toHaveTextContent('Carregando...');
      expect(await screen.findByRole('heading', { name: 'Olá, Maria Souza' })).toBeInTheDocument();
    });

    it('token recusado pela API (expirado ou revogado) vai para o login', async () => {
      salvarToken('token.velho');
      server.use(http.get(rotaDaApi('/auth/me'), () => respostaDeErro(401, 'TOKEN_INVALIDO')));
      const { router } = renderizarApp('/aluno');

      await screen.findByRole('button', { name: 'Entrar' });
      expect(router.state.location.pathname).toBe('/login');
      expect(lerToken()).toBeNull();
    });

    it('API fora do ar: mostra o erro e tenta de novo', async () => {
      salvarToken('token.de.teste');
      server.use(http.get(rotaDaApi('/auth/me'), () => HttpResponse.error(), { once: true }));
      const { usuario } = renderizarApp('/aluno');

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível falar com o servidor',
      );
      expect(lerToken()).toBe('token.de.teste'); // não desloga por falta de conexão

      server.use(http.get(rotaDaApi('/auth/me'), () => HttpResponse.json(alunaMaria)));
      await usuario.click(screen.getByRole('button', { name: 'Tentar de novo' }));

      expect(await screen.findByRole('heading', { name: 'Olá, Maria Souza' })).toBeInTheDocument();
    });
  });

  describe('saindo', () => {
    it('"Sair" encerra a sessão e volta ao login', async () => {
      logarComo(admin);
      server.use(
        http.post(rotaDaApi('/auth/logout'), () => new HttpResponse(null, { status: 204 })),
      );
      const { router, usuario } = renderizarApp('/admin');

      await usuario.click(await screen.findByRole('button', { name: 'Sair' }));

      await screen.findByRole('button', { name: 'Entrar' });
      expect(router.state.location.pathname).toBe('/login');
      expect(lerToken()).toBeNull();
    });

    it('"Sair" funciona mesmo com a API fora do ar', async () => {
      logarComo(admin);
      server.use(http.post(rotaDaApi('/auth/logout'), () => HttpResponse.error()));
      const { router, usuario } = renderizarApp('/admin');

      await usuario.click(await screen.findByRole('button', { name: 'Sair' }));

      await screen.findByRole('button', { name: 'Entrar' });
      expect(router.state.location.pathname).toBe('/login');
      expect(lerToken()).toBeNull();
    });
  });
});
