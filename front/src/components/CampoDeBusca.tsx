import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { useId, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
  rotulo: string;
};

/** Campo de busca do Figma: rótulo + campo com a lupa à direita. */
export function CampoDeBusca({ rotulo, className = '', ...props }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-neutral-600">
        {rotulo}
      </label>
      <div className="relative">
        <input
          id={id}
          type="search"
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-neutral-200 bg-neutral-0 pr-10 pl-3 text-neutral-800 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-50"
          {...props}
        />
        <MagnifyingGlassIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-lg text-neutral-800"
        />
      </div>
    </div>
  );
}
