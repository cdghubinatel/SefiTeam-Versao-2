import { act, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { requisicao } from '../api/cliente.js';
import { lerToken } from '../api/token.js';
import { respostaDeErro, rotaDaApi } from '../test/api.js';
import { admin, logarComo, renderizarApp } from '../test/app.js';
import { server } from '../test/server.js';
import { SessaoContext, useSessao, useUsuarioLogado, type Sessao } from './sessao.js';

describe('SessaoProvider', () => {
  it('useSessao fora do provider avisa o erro de uso', () => {
    function Componente() {
      useSessao();
      return null;
    }
    // O React registra o erro no console antes de repassar; aqui ele é o esperado.
    const erroOriginal = console.error;
    console.error = () => undefined;
    try {
      expect(() => render(<Componente />)).toThrow('useSessao precisa estar dentro de');
    } finally {
      console.error = erroOriginal;
    }
  });

  it('useUsuarioLogado sem ninguém logado avisa o erro de uso', () => {
    function Componente() {
      useUsuarioLogado();
      return null;
    }
    const sessaoAnonima: Sessao = {
      estado: 'anonimo',
      entrar: () => Promise.reject(new Error('não usado')),
      sair: () => Promise.resolve(),
    };
    const erroOriginal = console.error;
    console.error = () => undefined;
    try {
      expect(() =>
        render(
          <SessaoContext.Provider value={sessaoAnonima}>
            <Componente />
          </SessaoContext.Provider>,
        ),
      ).toThrow('useUsuarioLogado só funciona em rotas protegidas');
    } finally {
      console.error = erroOriginal;
    }
  });

  it('sessão encerrada pela API no meio do uso leva ao login', async () => {
    logarComo(admin);
    server.use(http.get(rotaDaApi('/admin/alunos'), () => respostaDeErro(401, 'TOKEN_INVALIDO')));
    const { router } = renderizarApp('/admin');
    await screen.findByRole('heading', { name: 'Início do admin' });

    // Qualquer chamada da tela que receba o 401 de sessão.
    await act(async () => {
      await requisicao('/admin/alunos').catch(() => undefined);
    });

    await screen.findByRole('button', { name: 'Entrar' });
    expect(router.state.location.pathname).toBe('/login');
    expect(lerToken()).toBeNull();
  });

  it('ao sair, limpa os dados em cache (não aparecem para o próximo usuário)', async () => {
    logarComo(admin);
    server.use(http.post(rotaDaApi('/auth/logout'), () => new HttpResponse(null, { status: 204 })));
    const { queryClient, usuario } = renderizarApp('/admin');
    await screen.findByRole('heading', { name: 'Início do admin' });
    queryClient.setQueryData(['alunos'], ['dado do admin']);

    await usuario.click(screen.getByRole('button', { name: 'Sair' }));
    await screen.findByRole('button', { name: 'Entrar' });

    expect(queryClient.getQueryData(['alunos'])).toBeUndefined();
  });
});
