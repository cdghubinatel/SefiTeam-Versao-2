import logoInatel from '../assets/inatel.png';

/** Rodapé de todas as telas: logo do Inatel com o nome por extenso. */
export function RodapeInatel() {
  return (
    <footer className="flex flex-col items-center gap-2">
      <img src={logoInatel} alt="Inatel" className="h-14 w-auto" />
      <p className="text-xs text-neutral-400">Instituto Nacional de Telecomunicações</p>
    </footer>
  );
}
