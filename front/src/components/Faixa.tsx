import type { ReactNode } from 'react';

// Faixa do Figma: os pares de cor texto/fundo das variáveis success, warning, danger e info.
const VARIANTES = {
  info: 'bg-info-bg text-info-text',
  aviso: 'bg-warning-bg text-warning-text',
  erro: 'bg-danger-bg text-danger-text',
  sucesso: 'bg-success-bg text-success-text',
} as const;

type Props = {
  variante: keyof typeof VARIANTES;
  children: ReactNode;
};

/** Mensagem curta numa faixa colorida. A de erro é anunciada na hora pelo leitor de tela. */
export function Faixa({ variante, children }: Props) {
  return (
    <p
      role={variante === 'erro' ? 'alert' : 'status'}
      className={`rounded-lg px-4 py-2 text-center text-sm ${VARIANTES[variante]}`}
    >
      {children}
    </p>
  );
}
