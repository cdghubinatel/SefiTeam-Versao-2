import { CaretDownIcon } from '@phosphor-icons/react';
import { useId, type SelectHTMLAttributes } from 'react';

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> & {
  rotulo: string;
};

/**
 * Dropdown: rótulo + `<select>` nativo com a seta do Figma (decisão de 2026-12-14). Acessível por
 * padrão e, no celular, abre o seletor do sistema. As opções vêm como `<option>` nos children.
 */
export function CampoDeSelecao({ rotulo, className = '', children, ...props }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-neutral-600">
        {rotulo}
      </label>
      <div className="relative">
        <select
          id={id}
          className="h-10 w-full appearance-none rounded-lg border border-neutral-200 bg-neutral-0 pr-10 pl-3 text-neutral-800 focus:border-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-50 disabled:bg-neutral-50 disabled:text-neutral-400"
          {...props}
        >
          {children}
        </select>
        <CaretDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-600"
        />
      </div>
    </div>
  );
}
