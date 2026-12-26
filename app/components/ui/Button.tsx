import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'quiet' | 'destructive' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  trailingIcon,
  disabled,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  // Normalize legacy variant names
  const normalizedVariant =
    variant === 'quiet' || variant === 'ghost' ? 'tertiary' : variant === 'danger' ? 'destructive' : variant;
  const variantClasses: Record<typeof normalizedVariant, string> = {
    primary: 'border-brand bg-brand text-[var(--ui-color-text-on-brand)] enabled:hover:border-brand-hover enabled:hover:bg-brand-hover',
    secondary: 'border-border bg-surface text-ink-secondary enabled:hover:border-border-hover enabled:hover:bg-surface-hover enabled:hover:text-ink',
    tertiary: 'border-transparent bg-transparent text-ink-secondary enabled:hover:bg-surface-subtle enabled:hover:text-ink',
    destructive: 'border-danger-border bg-danger-tint text-danger enabled:hover:border-danger-border enabled:hover:bg-danger-tint enabled:hover:text-danger-strong',
  };
  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'h-8 min-h-8 px-[11px] text-[var(--ui-font-size-button-sm)]',
    md: 'h-[38px] min-h-[38px] px-[15px] text-[var(--ui-font-size-button-md)]',
    lg: 'h-11 min-h-11 px-[19px] text-[var(--ui-font-size-button-lg)]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-space-2 rounded-control border border-solid font-sans font-semibold leading-none no-underline transition-[background-color,border-color,color,box-shadow] duration-[140ms] ease-in-out whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 ${variantClasses[normalizedVariant]} ${sizeClasses[size]}${className ? ` ${className}` : ''}`.trim()}
      {...props}
    >
      {loading ? (
        <Loader2 size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} className="shrink-0 animate-[spin_.8s_linear_infinite]" aria-hidden="true" />
      ) : (
        icon && <span aria-hidden="true">{icon}</span>
      )}
      {children && <span className="inline-flex items-center gap-space-2">{children}</span>}
      {!loading && trailingIcon && <span aria-hidden="true">{trailingIcon}</span>}
    </button>
  );
}
