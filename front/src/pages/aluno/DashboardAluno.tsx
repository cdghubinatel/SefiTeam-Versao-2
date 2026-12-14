import { InfoIcon } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { chavesDeGrupos, minhasFisicas } from '../../api/grupos.js';
import { LinkBotao } from '../../components/Botao.js';
import { CardDeEstado } from '../../components/CardDeEstado.js';
import { Faixa } from '../../components/Faixa.js';
import { useUsuarioLogado } from '../../sessao/sessao.js';
import { Carregando, ErroDeConexao } from '../estados/Estados.js';
import { CardDaFisica } from './CardDaFisica.js';

/** Mensagem que o Montar Grupo deixa ao voltar (`navigate('/aluno', { state: { sucesso } })`). */
function mensagemDeSucesso(estado: unknown) {
  return typeof estado === 'object' &&
    estado !== null &&
    'sucesso' in estado &&
    typeof estado.sucesso === 'string'
    ? estado.sucesso
    : null;
}

/** Dashboard/Aluno: um card por Física da edição ativa, com o grupo do aluno ou o caminho para montar. */
export function DashboardAluno() {
  const usuario = useUsuarioLogado();
  const location = useLocation();
  const navigate = useNavigate();
  const [sucesso, setSucesso] = useState(() => mensagemDeSucesso(location.state));
  // A mensagem vale uma vez: sai do histórico, para não voltar ao recarregar a página.
  useEffect(() => {
    if (mensagemDeSucesso(location.state)) {
      void navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);
  const consulta = useQuery({
    queryKey: chavesDeGrupos.minhasFisicas,
    queryFn: ({ signal }) => minhasFisicas(signal),
  });

  if (consulta.isPending) return <Carregando />;
  if (consulta.isError) return <ErroDeConexao tentarDeNovo={() => void consulta.refetch()} />;

  const { edicao, fisicas } = consulta.data;
  const vazio = !edicao || fisicas.length === 0;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
      <header className="text-center">
        {/* Nome longo quebra a linha (decisão de 2026-12-14; o Figma corta com "..."). */}
        <h1 className="text-2xl font-bold break-words text-neutral-800">Olá, {usuario.nome}</h1>
        {!vazio && <p className="mt-1 text-sm text-neutral-600">Edição {edicao.semestre}</p>}
      </header>

      {sucesso && <Faixa variante="sucesso">{sucesso}</Faixa>}

      {vazio ? (
        <CardDeEstado
          nivelDoTitulo="h2"
          // Ícone neutro: a pasta com "+" do Figma passa a ideia de "criar" (ver pendencias-design.md).
          icone={<InfoIcon />}
          titulo="Nenhuma Física disponível no momento."
          acao={<LinkBotao to="/duvidas">Dúvidas Frequentes</LinkBotao>}
        />
      ) : (
        <>
          {fisicas.map((fisica) => (
            <CardDaFisica
              key={fisica.id}
              fisica={fisica}
              dataLimite={edicao.dataLimite}
              aoConcluir={setSucesso}
            />
          ))}
          <LinkBotao to="/duvidas" variante="secundario" className="w-full">
            Dúvidas Frequentes
          </LinkBotao>
        </>
      )}
    </div>
  );
}
