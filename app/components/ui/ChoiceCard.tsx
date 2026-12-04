import Input from '@/app/components/ui/Input';
import type { InputHTMLAttributes, ReactNode } from 'react';

type ChoiceCardProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  type?: 'radio' | 'checkbox';
  label: string;
  description?: string;
  icon?: ReactNode;
};

export default function ChoiceCard({ type = 'radio', label, description, icon, className = '', ...inputProps }: ChoiceCardProps) {
  return (
    <label className={`ui-choice-card relative flex min-w-0 cursor-pointer items-start gap-space-3 rounded-card border border-border bg-surface p-space-4 text-ink transition-[border-color,background-color,box-shadow] duration-150 ease-in-out hover:border-border-hover hover:bg-surface-hover has-[:checked]:border-brand has-[:checked]:bg-brand-tint has-[:checked]:shadow-[inset_0_0_0_1px_var(--ui-color-brand)] focus-within:outline-[3px] focus-within:outline-solid focus-within:outline-[color-mix(in_srgb,var(--ui-color-focus)_45%,transparent)] focus-within:outline-offset-2 [&_input]:mt-px [&_input]:size-[18px] [&_input]:flex-none [&_input]:accent-brand [&_strong]:text-sm [&_strong]:font-[650] [&_strong]:leading-[1.35] [&_strong]:text-ink [&_small]:text-xs [&_small]:leading-[1.45] [&_small]:text-muted ${className}`.trim()}>
      <Input type={type} {...inputProps} />
      {icon}
      <span className="grid min-w-0 gap-1">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </label>
  );
}
