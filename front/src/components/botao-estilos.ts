const VARIANTES = {
  // Botão do Figma: primary-500, hover primary-600; desabilitado neutral-200/neutral-400.
  primario:
    'bg-primary-500 text-neutral-0 hover:bg-primary-600 active:bg-primary-700 disabled:bg-neutral-200 disabled:text-neutral-400',
  // Botão Secundário do Figma: branco com borda.
  secundario:
    'border border-neutral-200 bg-neutral-0 text-neutral-800 hover:bg-neutral-50 disabled:text-neutral-400',
} as const;

export type VarianteDoBotao = keyof typeof VARIANTES;

/** Classes do botão, para <button> (Botao) e para links com cara de botão (LinkBotao). */
export function classesDoBotao(variante: VarianteDoBotao, extra = '') {
  return `inline-flex h-12 items-center justify-center rounded-lg px-6 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed ${VARIANTES[variante]} ${extra}`;
}
