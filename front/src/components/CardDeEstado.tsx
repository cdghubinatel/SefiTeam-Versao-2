import type { ReactNode } from 'react';

type Props = {
  /** Ícone da Phosphor (ex.: <LockSimpleIcon />), mostrado no círculo azul claro. */
  icone: ReactNode;
  titulo: string;
  descricao?: string;
  /** Botão ou link de ação (ex.: "Voltar ao início"). */
  acao?: ReactNode;
  /** `alert` para erros (lido na hora pelo leitor de tela), `status` para "carregando". */
  role?: 'alert' | 'status';
  /** `h2` quando a tela já tem o próprio `h1` (ex.: "Olá, Maria" no dashboard vazio). */
  nivelDoTitulo?: 'h1' | 'h2';
};

/** Card de estado do Figma: vazio, sem acesso, não encontrado, erro e carregando. */
export function CardDeEstado({
  icone,
  titulo,
  descricao,
  acao,
  role,
  nivelDoTitulo: Titulo = 'h1',
}: Props) {
  return (
    <section
      role={role}
      className="mx-auto flex w-full max-w-120 flex-col items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-0 px-6 py-10 text-center shadow-sm sm:px-12"
    >
      <span
        aria-hidden="true"
        className="flex size-16 items-center justify-center rounded-full bg-primary-50 text-3xl text-primary-500"
      >
        {icone}
      </span>
      <Titulo className="text-lg font-semibold text-neutral-800">{titulo}</Titulo>
      {descricao && <p className="text-sm text-neutral-600">{descricao}</p>}
      {acao && <div className="mt-2 flex w-full flex-col">{acao}</div>}
    </section>
  );
}
