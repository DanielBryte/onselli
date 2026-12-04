import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant =
  | 'draft'
  | 'published'
  | 'archived'
  | 'active'
  | 'failed'
  | 'danger'
  | 'warning'
  | 'success'
  | 'neutral';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  dot?: boolean;
  icon?: ReactNode;
};

export default function Badge({
  variant = 'neutral',
  size = 'md',
  dot = false,
  icon,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const variantClasses: Record<BadgeVariant, string> = {
    draft: 'border-border bg-surface-subtle text-ink-secondary',
    published: 'border-success-border bg-success-tint text-success-strong',
    active: 'border-success-border bg-success-tint text-success-strong',
    success: 'border-success-border bg-success-tint text-success-strong',
    archived: 'border-border bg-surface-subtle text-muted',
    neutral: 'border-border bg-surface-subtle text-muted',
    danger: 'border-danger-border bg-danger-tint text-danger-text',
    failed: 'border-danger-border bg-danger-tint text-danger-text',
    warning: 'border-warning-border bg-warning-tint text-warning-strong',
  };

  return (
    <span
      className={`inline-flex items-center gap-space-1 whitespace-nowrap rounded-pill border border-solid font-sans text-[11.5px] font-semibold leading-[1.2] capitalize ${size === 'sm' ? 'px-[7px] py-0.5 text-[10.5px]' : 'px-[9px] py-[3px]'} ${variantClasses[variant]} ${className}`.trim()}
      {...props}
    >
      {dot && <span className="size-1.5 flex-none rounded-full bg-current" aria-hidden="true" />}
      {icon && <span className="inline-grid flex-none place-items-center" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

export { Badge as StatusPill };
