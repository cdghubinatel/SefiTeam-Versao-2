import { screen } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { LoginResposta } from '../../api/tipos.js';
import { lerToken } from '../../api/token.js';
import { respostaDeErro, rotaDaApi } from '../../test/api.js';
import { admin, alunaMaria, renderizarApp } from '../../test/app.js';
import { server } from '../../test/server.js';

function responderLogin(resposta: LoginResposta) {
  const corpos: unknown[] = [];
  server.use(
    http.post(rotaDaApi('/auth/login'), async ({ request }) => {
      corpos.push(await request.json());
      return HttpResponse.json(resposta);
    }),
  );
  return corpos;
}

async function preencherEEntrar(
  usuario: ReturnType<typeof renderizarApp>['usuario'],
  login: string,
  senha: string,
) {
  // Espera a tela de login aparecer (antes, a sessão ainda está carregando).
  const campoLogin = await screen.findByLabelText('Login');
  if (login) await usuario.type(campoLogin, login);
  if (senha) await usuario.type(screen.getByLabelText('Senha'), senha);
  await usuario.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('LoginPage', () => {
  it('mostra os logos e os campos', async () => {
    renderizarApp('/login');

    expect(
      await screen.findByRole('img', { name: 'SEFITEL, Seminário de Física do Inatel' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Inatel' })).toBeInTheDocument();
    expect(screen.getByLabelText('Login')).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
  });

  it('aluno entra, o token é guardado e vai para o início do aluno', async () => {
    const corpos = responderLogin({ token: 'token.novo', usuario: alunaMaria });
    const { router, usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', 'maria');

    expect(await screen.findByRole('heading', { name: 'Olá, Maria Souza' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/aluno');
    expect(corpos).toEqual([{ login: 'GES589', senha: 'maria' }]);
    expect(lerToken()).toBe('token.novo');
  });

  it('admin entra e vai para o início do admin', async () => {
    responderLogin({ token: 'token.admin', usuario: admin });
    const { router, usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'admin', 'senha-do-admin');

    await screen.findByRole('heading', { name: 'Início do admin' });
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('depois de entrar, volta para a página que tinha pedido', async () => {
    responderLogin({ token: 'token.admin', usuario: admin });
    const { router, usuario } = renderizarApp('/admin?edicaoId=2');

    await preencherEEntrar(usuario, 'admin', 'senha-do-admin');

    await screen.findByRole('heading', { name: 'Início do admin' });
    expect(router.state.location.pathname + router.state.location.search).toBe('/admin?edicaoId=2');
  });

  it('login errado mostra a mensagem da API e continua no login', async () => {
    server.use(
      http.post(rotaDaApi('/auth/login'), () =>
        respostaDeErro(401, 'CREDENCIAIS_INVALIDAS', 'Login ou senha inválidos.'),
      ),
    );
    const { router, usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', 'errada');

    expect(await screen.findByRole('alert')).toHaveTextContent('Login ou senha inválidos.');
    expect(router.state.location.pathname).toBe('/login');
    expect(lerToken()).toBeNull();
  });

  it('muitas tentativas (429) mostra a mensagem da API', async () => {
    server.use(
      http.post(rotaDaApi('/auth/login'), () =>
        respostaDeErro(429, 'MUITAS_TENTATIVAS', 'Muitas tentativas. Aguarde um pouco.'),
      ),
    );
    const { usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', 'maria');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Muitas tentativas. Aguarde um pouco.',
    );
  });

  it('sem conexão mostra a mensagem de conexão', async () => {
    server.use(http.post(rotaDaApi('/auth/login'), () => HttpResponse.error()));
    const { usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', 'maria');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível falar com o servidor',
    );
  });

  it('erro fora da API (ex.: navegador bloqueia o localStorage) mostra a mensagem genérica', async () => {
    responderLogin({ token: 'token.novo', usuario: alunaMaria });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Armazenamento cheio.', 'QuotaExceededError');
    });
    const { router, usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', 'maria');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível entrar. Tente de novo em instantes.',
    );
    expect(router.state.location.pathname).toBe('/login');
  });

  it.each([
    ['sem login', '', 'maria'],
    ['sem senha', 'GES589', ''],
    ['login só com espaços', '   ', 'maria'],
  ])('%s: avisa sem chamar a API', async (_caso, login, senha) => {
    // Sem handler de /auth/login: se o app chamasse, o MSW falharia o teste.
    const { usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, login, senha);

    expect(await screen.findByRole('alert')).toHaveTextContent('Preencha o login e a senha.');
  });

  it('o aviso de campos vazios some ao tentar de novo preenchido', async () => {
    responderLogin({ token: 'token.novo', usuario: alunaMaria });
    const { usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', '');
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await usuario.type(screen.getByLabelText('Senha'), 'maria');
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Olá, Maria Souza' })).toBeInTheDocument();
  });

  it('desabilita o botão enquanto envia (evita clique duplo)', async () => {
    server.use(
      http.post(rotaDaApi('/auth/login'), async () => {
        await delay(50);
        return HttpResponse.json<LoginResposta>({ token: 't', usuario: alunaMaria });
      }),
    );
    const { usuario } = renderizarApp('/login');

    await preencherEEntrar(usuario, 'GES589', 'maria');

    const botao = screen.getByRole('button', { name: 'Entrando...' });
    expect(botao).toBeDisabled();
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await screen.findByRole('heading', { name: 'Olá, Maria Souza' });
  });

  it('entra com Enter no campo de senha', async () => {
    responderLogin({ token: 'token.novo', usuario: alunaMaria });
    const { usuario } = renderizarApp('/login');

    await usuario.type(await screen.findByLabelText('Login'), 'GES589');
    await usuario.type(screen.getByLabelText('Senha'), 'maria{Enter}');

    expect(await screen.findByRole('heading', { name: 'Olá, Maria Souza' })).toBeInTheDocument();
  });
});
