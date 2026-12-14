import { useEffect, useState } from 'react';

/**
 * Devolve o valor só depois de `ms` sem mudar (ex.: a busca espera o aluno parar de digitar,
 * em vez de chamar a API a cada tecla).
 */
export function useValorAtrasado<T>(valor: T, ms = 300) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const timer = setTimeout(() => setAtrasado(valor), ms);
    return () => clearTimeout(timer);
  }, [valor, ms]);
  return atrasado;
}
