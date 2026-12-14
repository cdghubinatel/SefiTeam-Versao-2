import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { ErroDaApi } from '../../api/erros.js';
import type { LoginBody } from '../../api/tipos.js';
import logoSefitel from '../../assets/sefitel.png';
import { Botao } from '../../components/Botao.js';
import { CampoDeTexto } from '../../components/CampoDeTexto.js';
import { Faixa } from '../../components/Faixa.js';
import { RodapeInatel } from '../../components/RodapeInatel.js';
import { useSessao } from '../../sessao/sessao.js';

const CAMPOS_VAZIOS = 'Preencha o login e a senha.';
const ERRO_INESPERADO = 'Não foi possível entrar. Tente de novo em instantes.';

export function LoginPage() {
  const { entrar } = useSessao();
  const [dados, setDados] = useState<LoginBody>({ login: '', senha: '' });
  const [camposVazios, setCamposVazios] = useState(false);

  // Depois de entrar, quem redireciona é a guarda SoAnonimo (para a página pedida ou o início).
  const envio = useMutation({ mutationFn: entrar });

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const vazio = !dados.login.trim() || !dados.senha;
    setCamposVazios(vazio);
    if (!vazio) {
      envio.mutate(dados);
    }
  }

  // As mensagens da API (login inválido, muitas tentativas, sem conexão) já vêm prontas.
  const erro = camposVazios
    ? CAMPOS_VAZIOS
    : envio.error && (envio.error instanceof ErroDaApi ? envio.error.message : ERRO_INESPERADO);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-6 py-10">
      <form
        onSubmit={enviar}
        noValidate
        className="w-full max-w-100 rounded-2xl border border-neutral-200 bg-neutral-0 px-6 py-10 shadow-sm sm:px-10"
      >
        <img
          src={logoSefitel}
          alt="SEFITEL, Seminário de Física do Inatel"
          className="mx-auto h-22 w-auto"
        />
        <div className="mt-8 flex flex-col gap-4">
          <CampoDeTexto
            rotulo="Login"
            name="login"
            autoComplete="username"
            autoCapitalize="characters"
            value={dados.login}
            onChange={(e) => setDados({ ...dados, login: e.target.value })}
          />
          <CampoDeTexto
            rotulo="Senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            value={dados.senha}
            onChange={(e) => setDados({ ...dados, senha: e.target.value })}
          />
          {erro && <Faixa variante="erro">{erro}</Faixa>}
          <Botao type="submit" carregando={envio.isPending} className="w-full">
            {envio.isPending ? 'Entrando...' : 'Entrar'}
          </Botao>
        </div>
      </form>
      <RodapeInatel />
    </main>
  );
}
