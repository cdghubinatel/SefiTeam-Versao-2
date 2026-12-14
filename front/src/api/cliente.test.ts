import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { respostaDeErro, rotaDaApi } from '../test/api.js';
import { server } from '../test/server.js';
import { aoEncerrarSessao, requisicao } from './cliente.js';
import { ErroDaApi, RESPOSTA_INVALIDA, SEM_CONEXAO } from './erros.js';
import { lerToken, salvarToken } from './token.js';

/** Captura a requisição que chegou à API falsa. */
function capturarRequisicao(metodo: 'get' | 'post', caminho: string, status = 200) {
  const capturadas: Request[] = [];
  server.use(
    http[metodo](rotaDaApi(caminho), ({ request }) => {
      capturadas.push(request.clone());
      return status === 204 ? new HttpResponse(null, { status }) : HttpResponse.json({ ok: true });
    }),
  );
  return capturadas;
}

async function erroDe(promessa: Promise<unknown>) {
  try {
    await promessa;
  } catch (erro) {
    return erro;
  }
  throw new Error('A requisição deveria ter falhado.');
}

describe('requisicao', () => {
  describe('envio', () => {
    it('envia o token guardado no Authorization', async () => {
      salvarToken('meu.token');
      const capturadas = capturarRequisicao('get', '/auth/me');

      await requisicao('/auth/me');

      expect(capturadas[0]?.headers.get('Authorization')).toBe('Bearer meu.token');
    });

    it('sem token, não envia o Authorization', async () => {
      const capturadas = capturarRequisicao('get', '/auth/me');

      await requisicao('/auth/me');

      expect(capturadas[0]?.headers.has('Authorization')).toBe(false);
    });

    it('envia o corpo como JSON', async () => {
      const capturadas = capturarRequisicao('post', '/auth/login');

      await requisicao('/auth/login', {
        metodo: 'POST',
        corpo: { login: 'GES589', senha: 'maria' },
      });

      expect(capturadas[0]?.headers.get('Content-Type')).toBe('application/json');
      expect(await capturadas[0]?.json()).toEqual({ login: 'GES589', senha: 'maria' });
    });

    it('sem corpo, não envia Content-Type (a API recusa JSON vazio)', async () => {
      const capturadas = capturarRequisicao('post', '/auth/logout', 204);

      await requisicao('/auth/logout', { metodo: 'POST' });

      expect(capturadas[0]?.headers.has('Content-Type')).toBe(false);
    });

    it('monta a query, deixando de fora os valores undefined', async () => {
      const capturadas = capturarRequisicao('get', '/admin/alunos');

      await requisicao('/admin/alunos', {
        query: { busca: 'joão silva', fisicaId: 3, edicaoId: undefined, ativa: false },
      });

      const url = new URL(capturadas[0]?.url ?? '');
      expect(Object.fromEntries(url.searchParams)).toEqual({
        busca: 'joão silva',
        fisicaId: '3',
        ativa: 'false',
      });
    });
  });

  describe('resposta de sucesso', () => {
    it('devolve o JSON da resposta', async () => {
      server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.json([{ id: 1 }])));

      await expect(requisicao('/duvidas')).resolves.toEqual([{ id: 1 }]);
    });

    it('204 devolve undefined', async () => {
      capturarRequisicao('post', '/auth/logout', 204);

      await expect(requisicao('/auth/logout', { metodo: 'POST' })).resolves.toBeUndefined();
    });

    it('200 que não é JSON vira RESPOSTA_INVALIDA', async () => {
      server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.text('<html>')));

      const erro = await erroDe(requisicao('/duvidas'));

      expect(erro).toMatchObject({ status: 200, codigo: RESPOSTA_INVALIDA });
    });
  });

  describe('erros', () => {
    it('converte o erro da API em ErroDaApi, com os detalhes', async () => {
      const detalhes = [{ campo: 'login', mensagem: 'Obrigatório.' }];
      server.use(
        http.post(rotaDaApi('/auth/login'), () =>
          respostaDeErro(400, 'VALIDACAO', 'Dados inválidos.', detalhes),
        ),
      );

      const erro = await erroDe(requisicao('/auth/login', { metodo: 'POST', corpo: {} }));

      expect(erro).toBeInstanceOf(ErroDaApi);
      expect(erro).toMatchObject({
        status: 400,
        codigo: 'VALIDACAO',
        message: 'Dados inválidos.',
        detalhes,
      });
    });

    it('erro sem detalhes tem a lista vazia', async () => {
      server.use(http.get(rotaDaApi('/duvidas/9'), () => respostaDeErro(404, 'NAO_ENCONTRADO')));

      const erro = await erroDe(requisicao('/duvidas/9'));

      expect(erro).toMatchObject({ status: 404, codigo: 'NAO_ENCONTRADO', detalhes: [] });
    });

    it.each(['TOKEN_AUSENTE', 'TOKEN_INVALIDO'])(
      '401 %s apaga o token e avisa que a sessão acabou',
      async (codigo) => {
        salvarToken('token.velho');
        const ouvinte = vi.fn();
        const pararDeOuvir = aoEncerrarSessao(ouvinte);
        server.use(http.get(rotaDaApi('/auth/me'), () => respostaDeErro(401, codigo)));

        const erro = await erroDe(requisicao('/auth/me'));
        pararDeOuvir();

        expect(erro).toMatchObject({ status: 401, codigo });
        expect(lerToken()).toBeNull();
        expect(ouvinte).toHaveBeenCalledOnce();
      },
    );

    it('401 CREDENCIAIS_INVALIDAS (login errado) não mexe na sessão', async () => {
      salvarToken('token.atual');
      const ouvinte = vi.fn();
      const pararDeOuvir = aoEncerrarSessao(ouvinte);
      server.use(
        http.post(rotaDaApi('/auth/login'), () => respostaDeErro(401, 'CREDENCIAIS_INVALIDAS')),
      );

      const erro = await erroDe(requisicao('/auth/login', { metodo: 'POST', corpo: {} }));
      pararDeOuvir();

      expect(erro).toMatchObject({ status: 401, codigo: 'CREDENCIAIS_INVALIDAS' });
      expect(lerToken()).toBe('token.atual');
      expect(ouvinte).not.toHaveBeenCalled();
    });

    it('403 SEM_PERMISSAO não desloga', async () => {
      salvarToken('token.do.aluno');
      const ouvinte = vi.fn();
      const pararDeOuvir = aoEncerrarSessao(ouvinte);
      server.use(http.get(rotaDaApi('/admin/alunos'), () => respostaDeErro(403, 'SEM_PERMISSAO')));

      const erro = await erroDe(requisicao('/admin/alunos'));
      pararDeOuvir();

      expect(erro).toMatchObject({ status: 403, codigo: 'SEM_PERMISSAO' });
      expect(lerToken()).toBe('token.do.aluno');
      expect(ouvinte).not.toHaveBeenCalled();
    });

    it('quem parou de ouvir não é mais avisado', async () => {
      const ouvinte = vi.fn();
      aoEncerrarSessao(ouvinte)();
      server.use(http.get(rotaDaApi('/auth/me'), () => respostaDeErro(401, 'TOKEN_INVALIDO')));

      await erroDe(requisicao('/auth/me'));

      expect(ouvinte).not.toHaveBeenCalled();
    });

    it('erro que não é JSON (ex.: página de um proxy) vira RESPOSTA_INVALIDA', async () => {
      server.use(
        http.get(rotaDaApi('/duvidas'), () => HttpResponse.text('Bad Gateway', { status: 502 })),
      );

      const erro = await erroDe(requisicao('/duvidas'));

      expect(erro).toMatchObject({ status: 502, codigo: RESPOSTA_INVALIDA });
    });

    it('erro em JSON fora do formato da API vira RESPOSTA_INVALIDA', async () => {
      server.use(
        http.get(rotaDaApi('/duvidas'), () => HttpResponse.json({ message: 'x' }, { status: 500 })),
      );

      const erro = await erroDe(requisicao('/duvidas'));

      expect(erro).toMatchObject({ status: 500, codigo: RESPOSTA_INVALIDA });
    });

    it.each([
      ['erro null', { erro: null }],
      ['codigo que não é texto', { erro: { codigo: 1, mensagem: 'x' } }],
      ['sem mensagem', { erro: { codigo: 'X' } }],
    ])('corpo de erro com %s vira RESPOSTA_INVALIDA', async (_caso, corpo) => {
      server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.json(corpo, { status: 400 })));

      const erro = await erroDe(requisicao('/duvidas'));

      expect(erro).toMatchObject({ status: 400, codigo: RESPOSTA_INVALIDA });
    });

    it('sem conexão com a API vira SEM_CONEXAO (status 0)', async () => {
      server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.error()));

      const erro = await erroDe(requisicao('/duvidas'));

      expect(erro).toMatchObject({ status: 0, codigo: SEM_CONEXAO });
    });

    it('cancelamento repassa o AbortError, sem virar erro da API', async () => {
      server.use(http.get(rotaDaApi('/duvidas'), () => HttpResponse.json([])));
      const controle = new AbortController();
      controle.abort();

      const erro = await erroDe(requisicao('/duvidas', { sinal: controle.signal }));

      // Pelo nome: nos testes, o DOMException do fetch (Node) não é o do jsdom.
      expect(erro).not.toBeInstanceOf(ErroDaApi);
      expect(erro).toMatchObject({ name: 'AbortError' });
    });
  });
});
