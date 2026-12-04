import type { ReactNode } from 'react';

/** Shared top bar shell for workspace routes; page breadcrumbs and actions are supplied by each page. */
export function WorkspaceTopbar({ children, className = '', variant = 'standard' }: { children: ReactNode; className?: string; variant?: 'standard' | 'reference' | 'media' }) {
  const standardSize = 'min-h-[68px] h-[68px] max-[1023px]:min-h-[58px] max-[1023px]:h-auto max-[1023px]:px-[22px] max-[1023px]:py-[10px] max-[767px]:items-start max-[767px]:flex-wrap max-[767px]:gap-2 max-[767px]:px-4 max-[767px]:py-[11px]';
  return (
    <header className={`flex flex-none items-center justify-between gap-5 border-b border-[var(--workspace-line)] bg-white/90 px-[clamp(22px,3.4vw,52px)] ${variant === 'reference' ? 'h-[62px] min-h-[62px] max-[1023px]:hidden' : standardSize} ${variant === 'media' ? 'max-[1023px]:hidden' : ''} max-[1023px]:[&>.creator-breadcrumb]:hidden max-[1023px]:[&:has(>.creator-breadcrumb:only-child)]:hidden ${className}`}>
      {children}
    </header>
  );
}
