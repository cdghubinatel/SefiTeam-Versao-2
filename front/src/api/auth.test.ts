import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { respostaDeErro, rotaDaApi } from '../test/api.js';
import { server } from '../test/server.js';
import { login, logout, usuarioLogado } from './auth.js';
import type { LoginResposta, Usuario } from './tipos.js';
import { lerToken, salvarToken } from './token.js';

const maria: Usuario = { id: 7, login: 'GES589', nome: 'Maria Souza', papel: 'ALUNO' };

describe('login', () => {
  it('guarda o token e devolve o usuário', async () => {
    server.use(
      http.post(rotaDaApi('/auth/login'), () =>
        HttpResponse.json<LoginResposta>({ token: 'token.novo', usuario: maria }),
      ),
    );

    await expect(login({ login: 'GES589', senha: 'maria' })).resolves.toEqual(maria);
    expect(lerToken()).toBe('token.novo');
  });

  it('login errado não guarda nada', async () => {
    server.use(
      http.post(rotaDaApi('/auth/login'), () =>
        respostaDeErro(401, 'CREDENCIAIS_INVALIDAS', 'Login ou senha inválidos.'),
      ),
    );

    await expect(login({ login: 'GES589', senha: 'errada' })).rejects.toMatchObject({
      codigo: 'CREDENCIAIS_INVALIDAS',
      message: 'Login ou senha inválidos.',
    });
    expect(lerToken()).toBeNull();
  });
});

describe('usuarioLogado', () => {
  it('devolve o usuário do token', async () => {
    salvarToken('token.valido');
    server.use(http.get(rotaDaApi('/auth/me'), () => HttpResponse.json(maria)));

    await expect(usuarioLogado()).resolves.toEqual(maria);
  });
});

describe('logout', () => {
  it('avisa a API e apaga o token', async () => {
    salvarToken('token.valido');
    let chamou = false;
    server.use(
      http.post(rotaDaApi('/auth/logout'), () => {
        chamou = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await logout();

    expect(chamou).toBe(true);
    expect(lerToken()).toBeNull();
  });

  it('apaga o token mesmo se a API falhar', async () => {
    salvarToken('token.valido');
    server.use(http.post(rotaDaApi('/auth/logout'), () => HttpResponse.error()));

    await expect(logout()).rejects.toMatchObject({ codigo: 'SEM_CONEXAO' });
    expect(lerToken()).toBeNull();
  });
});
