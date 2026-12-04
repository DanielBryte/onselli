import type { HTMLAttributes, ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  variant?: AlertVariant;
  icon?: ReactNode;
  title?: string;
  children: ReactNode;
};

const defaultIcons = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: AlertCircle,
} satisfies Record<AlertVariant, typeof Info>;

export default function Alert({
  variant = 'info',
  icon,
  title,
  children,
  className = '',
  role,
  ...props
}: AlertProps) {
  const Icon = defaultIcons[variant];
  const variantClasses: Record<AlertVariant, string> = {
    info: 'border-info-tint bg-info-tint text-info',
    success: 'border-success-border bg-success-tint text-success-strong',
    warning: 'border-warning-border bg-warning-tint text-warning-strong',
    danger: 'border-danger-border bg-danger-tint text-danger-text',
  };

  return (
    <div
      className={`flex items-start gap-[10px] rounded-card border border-solid border-transparent px-[14px] py-3 text-[var(--ui-font-size-small)] leading-[var(--ui-line-height-body)] ${variantClasses[variant]}${className ? ` ${className}` : ''}`}
      role={role ?? (variant === 'danger' ? 'alert' : 'status')}
      {...props}
    >
      <span className="mt-px grid flex-none place-items-center" aria-hidden="true">{icon ?? <Icon size={16} />}</span>
      <div className="min-w-0 flex-1">
        {title && <strong className="mb-1 block font-semibold">{title}</strong>}
        {children}
      </div>
    </div>
  );
}
