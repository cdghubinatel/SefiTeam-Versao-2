import type { ReactNode } from 'react';

// Pill de Status do Figma, com os pares de cor texto/fundo das variáveis (decisão de 2026-12-14).
// "Sem grupo" é cinza, como no Dashboard/Aluno do Figma.
const VARIANTES = {
  formado: 'bg-success-bg text-success-text',
  naoFormado: 'bg-warning-bg text-warning-text',
  semGrupo: 'bg-neutral-200 text-neutral-600',
  ativa: 'bg-info-bg text-info-text',
  finalizada: 'bg-neutral-200 text-neutral-600',
} as const;

export type VarianteDoStatus = keyof typeof VARIANTES;

type Props = {
  /** O significado define a cor; o texto vem da tela ("Grupo formado", "Formado"...). */
  variante: VarianteDoStatus;
  children: ReactNode;
};

export function Status({ variante, children }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${VARIANTES[variante]}`}
    >
      {children}
    </span>
  );
}
