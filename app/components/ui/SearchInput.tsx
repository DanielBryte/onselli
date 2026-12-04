'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import Input from './Input';

export type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  onClear?: () => void;
  sizeVariant?: 'sm' | 'md' | 'lg';
  wrapperClassName?: string;
};

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { className = '', wrapperClassName = '', value, onClear, onChange, sizeVariant = 'md', disabled, placeholder = 'Search…', ...props },
  ref,
) {
  const hasValue = Boolean(value && String(value).length > 0);

  return (
    <div className={`relative inline-flex w-full min-w-0 items-center ${wrapperClassName}`.trim()}>
      <Search size={15} strokeWidth={1.8} className="pointer-events-none absolute left-[11px] z-[1] shrink-0 text-disabled" aria-hidden="true" />
      <Input
        ref={ref}
        type="search"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        sizeVariant={sizeVariant}
        className={`!pl-[34px] !pr-[30px] ${className}`.trim()}
        {...props}
      />
      {hasValue && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2 grid size-5 cursor-pointer place-items-center rounded-full bg-border p-0 text-muted transition-[background-color,color] duration-[120ms] hover:bg-border-hover hover:text-ink"
          tabIndex={-1}
        >
          <X size={12} strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
});

export default SearchInput;
