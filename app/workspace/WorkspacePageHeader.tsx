import type { ReactNode } from 'react';

type WorkspacePageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
  as?: 'h1' | 'h2';
  variant?: 'page' | 'prompt';
  headingId?: string;
  headingTabIndex?: number;
  className?: string;
};

export function WorkspacePageHeader({
  title,
  description,
  actions,
  eyebrow,
  as = 'h1',
  variant = 'page',
  headingId,
  headingTabIndex,
  className = '',
}: WorkspacePageHeaderProps) {
  const Heading = as;
  const isPrompt = variant === 'prompt';
  const headingClass = isPrompt
    ? 'm-0 text-[clamp(24px,2.2vw,28px)] font-bold leading-[1.2] tracking-[-.035em] text-[#111827] max-[700px]:text-[22px] max-[700px]:[overflow-wrap:anywhere]'
    : 'm-0 text-[clamp(28px,2.5vw,34px)] font-bold leading-[1.15] tracking-[-.035em] text-[#111827] max-[700px]:text-[clamp(25px,6.5vw,30px)] max-[700px]:[overflow-wrap:anywhere]';
  const descriptionClass = isPrompt
    ? 'mt-1.5 mb-0 text-sm leading-[1.55] text-[#6b7280] max-[700px]:text-[13px]'
    : 'mt-1.5 mb-0 text-sm leading-[1.55] text-[#4b5563] max-[700px]:text-[13px]';
  const spacingClass = isPrompt ? 'mb-4 max-[700px]:mb-3.5' : 'mb-6 max-[700px]:mb-[18px]';

  return (
    <header
      className={`${spacingClass} flex flex-wrap items-end justify-between gap-x-6 gap-y-3.5 max-[700px]:items-start ${className}`.trim()}
    >
      <div className="min-w-0 max-w-[680px]">
        {eyebrow && (
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.1em] text-[#176644]">
            {eyebrow}
          </span>
        )}
        <Heading id={headingId} tabIndex={headingTabIndex} className={headingClass}>
          {title}
        </Heading>
        {description && <p className={descriptionClass}>{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 max-[700px]:w-full max-[700px]:justify-start">
          {actions}
        </div>
      )}
    </header>
  );
}
