import type { ReactNode } from 'react';

export type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-card border border-dashed border-border-hover bg-canvas px-6 py-11 text-center ${className}`.trim()} role="status">
      {icon && <div className="mb-[14px] grid size-11 place-items-center rounded-full bg-brand-tint text-brand" aria-hidden="true">{icon}</div>}
      <h3 className="m-0 mb-1.5 text-[15px] font-bold text-ink">{title}</h3>
      {description && <p className="mb-[18px] mt-0 max-w-[380px] text-[13px] leading-[1.5] text-muted">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
