import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean | string;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  sizeVariant?: 'sm' | 'md' | 'lg';
};

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = '', error, icon, trailingIcon, sizeVariant = 'md', disabled, id, type = 'text', 'aria-invalid': ariaInvalid, ...props },
  ref,
) {
  const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === 'true';
  const isChoice = type === 'checkbox' || type === 'radio';
  const isNativeControl = isChoice || type === 'file' || type === 'color' || type === 'range' || type === 'hidden';
  const sizeClasses: Record<NonNullable<InputProps['sizeVariant']>, string> = {
    sm: 'h-8 min-h-8 px-[10px] text-xs',
    md: 'h-[38px] min-h-[38px] px-3 text-[13.5px]',
    lg: 'h-[46px] min-h-[46px] px-[14px] text-sm',
  };
  const inputClassName = isNativeControl
    ? `${isChoice ? 'accent-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand' : ''} ${className}`.trim()
    : `h-[38px] min-h-[38px] w-full min-w-0 rounded-control border border-border-control bg-surface px-3 font-sans text-[13.5px] font-medium leading-[1.4] text-ink transition-colors duration-150 ease-in-out placeholder:text-muted placeholder:opacity-100 hover:enabled:border-disabled focus:!border-brand focus:!outline-none focus:!ring-0 focus:!shadow-none focus-visible:!border-brand focus-visible:!outline-none focus-visible:!ring-0 focus-visible:!shadow-none aria-[invalid=true]:border-danger aria-[invalid=true]:focus:!border-danger disabled:cursor-not-allowed disabled:bg-canvas disabled:text-disabled disabled:opacity-100 ${sizeClasses[sizeVariant]} ${isInvalid ? 'border-danger' : ''} ${className}`.trim();

  if (icon || trailingIcon) {
    return (
      <div className="relative flex w-full min-w-0 items-center">
        {icon && <span className={`pointer-events-none absolute left-3 z-[1] grid place-items-center ${disabled ? 'text-disabled' : 'text-muted'}`} aria-hidden="true">{icon}</span>}
        <input
          ref={ref}
          id={id}
          disabled={disabled}
          aria-invalid={isInvalid}
          type={type}
          className={`${inputClassName} ${icon ? 'pl-9' : ''} ${trailingIcon ? 'pr-9' : ''}`.trim()}
          {...props}
        />
        {trailingIcon && <span className={`pointer-events-none absolute right-3 z-[1] grid place-items-center ${disabled ? 'text-disabled' : 'text-muted'}`} aria-hidden="true">{trailingIcon}</span>}
      </div>
    );
  }

  return (
    <input
      ref={ref}
      id={id}
      disabled={disabled}
      aria-invalid={isInvalid}
      type={type}
      className={inputClassName}
      {...props}
    />
  );
});

export default Input;
