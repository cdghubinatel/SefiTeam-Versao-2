import type { ReactNode } from 'react';

/** Card branco do Figma (o da Física no dashboard, o do grupo...). */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-neutral-200 bg-neutral-0 p-4 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}
