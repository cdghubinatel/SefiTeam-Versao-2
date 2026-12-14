import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router';
import { classesDoBotao, type VarianteDoBotao } from './botao-estilos.js';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteDoBotao;
  /** Enquanto a ação roda: desabilita (evita clique duplo) e avisa leitores de tela. */
  carregando?: boolean;
};

export function Botao({
  variante = 'primario',
  carregando = false,
  disabled,
  type = 'button',
  className = '',
  ...props
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={classesDoBotao(variante, className)}
      {...props}
    />
  );
}

/** Navegação com a aparência do botão (ex.: "Voltar ao início"). */
export function LinkBotao({
  variante = 'primario',
  className = '',
  ...props
}: LinkProps & { variante?: VarianteDoBotao }) {
  return <Link className={classesDoBotao(variante, className)} {...props} />;
}
