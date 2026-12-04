import type { HTMLAttributes, ReactNode } from 'react';

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  flat?: boolean;
  elevated?: boolean;
  children: ReactNode;
};

export default function Card({
  padding = 'md',
  hoverable = false,
  flat = false,
  elevated = false,
  className = '',
  children,
  ...props
}: CardProps) {
  const paddingClass = padding === 'none' ? 'p-0' : padding === 'sm' ? 'p-3' : padding === 'lg' ? 'p-space-6' : 'p-space-4';
  const hoverClass = hoverable ? 'hover:border-border-hover' : '';
  const elevationClass = flat ? 'shadow-none' : elevated ? 'shadow-[var(--ui-shadow-raised)]' : 'shadow-none';

  return (
    <div className={`rounded-card border border-border bg-surface ${paddingClass} ${hoverClass} ${elevationClass} transition-[border-color,box-shadow] duration-150 ease-in-out ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export { Card as Panel };
