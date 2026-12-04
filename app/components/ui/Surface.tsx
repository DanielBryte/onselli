import { createElement, type HTMLAttributes, type ReactNode } from 'react';

type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: 'article' | 'div' | 'section';
  children: ReactNode;
};

export default function Surface({ as = 'div', className = '', children, ...props }: SurfaceProps) {
  return createElement(as, { ...props, className: `min-w-0 rounded-card border border-border bg-surface text-ink${className ? ` ${className}` : ''}` }, children);
}
