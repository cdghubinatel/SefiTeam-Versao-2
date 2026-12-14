import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import type { ReactNode } from 'react';

type Props = {
  aberto: boolean;
  /** Chamado no Esc e no clique fora. A tela decide se fecha (ex.: não fechar enquanto salva). */
  aoFechar: () => void;
  titulo: string;
  children?: ReactNode;
  /** Botões do rodapé (ex.: "Cancelar" e "Confirmar"), alinhados à direita. */
  acoes?: ReactNode;
};

/**
 * Modal do Figma. O Headless UI cuida do que é fácil errar à mão: foco preso dentro do modal
 * (e devolvido a quem o abriu), Esc, clique fora e o resto da página inerte para o leitor de tela.
 * Decisão de 2026-12-14: o `<dialog>` nativo não funciona no jsdom dos testes.
 */
export function Modal({ aberto, aoFechar, titulo, children, acoes }: Props) {
  return (
    <Dialog open={aberto} onClose={aoFechar} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-neutral-800/50" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-neutral-0 p-6 shadow-lg">
          <DialogTitle className="text-center text-lg font-semibold text-primary-600">
            {titulo}
          </DialogTitle>
          {children}
          {/* Como no Figma: os botões dividem a largura (Cancelar à esquerda, Confirmar à direita). */}
          {acoes && <div className="mt-2 grid auto-cols-fr grid-flow-col gap-3">{acoes}</div>}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
