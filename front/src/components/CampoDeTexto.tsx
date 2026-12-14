import { useId, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  rotulo: string;
};

/** Rótulo + campo, ligados pelo `id` (o leitor de tela lê o rótulo ao focar o campo). */
export function CampoDeTexto({ rotulo, className = '', ...props }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-neutral-600">
        {rotulo}
      </label>
      <input
        id={id}
        className="h-10 w-full rounded-lg border border-neutral-200 bg-neutral-0 px-3 text-neutral-800 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-50"
        {...props}
      />
    </div>
  );
}
