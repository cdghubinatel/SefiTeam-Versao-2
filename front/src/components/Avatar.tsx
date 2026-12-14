import { iniciais } from '../lib/formatos.js';

/** Círculo com as iniciais. Decorativo: o nome aparece ao lado. */
export function Avatar({ nome }: { nome: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-600"
    >
      {iniciais(nome)}
    </span>
  );
}
