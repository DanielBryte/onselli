'use client';

import { Children, isValidElement, useEffect, useRef, type ReactNode } from 'react';
import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

type OptionProps = { value?: string | number; disabled?: boolean; children?: ReactNode };
type SelectChange = { target: { value: string } };

type WorkspaceSelectProps = {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (event: SelectChange) => void;
  children: ReactNode;
  id?: string;
  name?: string;
  className?: string;
  menuClassName?: string;
  hideCheckmark?: boolean;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false';
};

export default function WorkspaceSelect({
  value,
  defaultValue,
  onChange,
  children,
  id,
  name,
  className = '',
  menuClassName = '',
  hideCheckmark = true,
  disabled,
  required,
  autoFocus,
  ...ariaProps
}: WorkspaceSelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const options = Children.toArray(children).flatMap((child) => {
    if (!isValidElement<OptionProps>(child) || child.type !== 'option') return [];
    return [{
      value: String(child.props.value ?? ''),
      disabled: child.props.disabled,
      label: child.props.children,
      key: child.key ?? String(child.props.value ?? ''),
    }];
  }).filter((option) => {
    // Sales and revenue are product metrics, not meaningful media metadata.
    // Keep the media route focused without changing the shared product select.
    const isMediaLibrary = typeof window !== 'undefined' && window.location.pathname.endsWith('/media');
    return !(isMediaLibrary && (option.value === 'sales' || option.value === 'revenue'));
  });
  const placeholder = options.find((option) => option.value === '')?.label;
  const menuVariant = menuClassName === 'workspace-select__content--wallet'
    ? '!w-[max(var(--radix-select-trigger-width),176px)] !max-w-[calc(100vw-24px)] [&_.workspace-select__item]:!min-h-[42px] [&_.workspace-select__item]:!whitespace-nowrap [&_.workspace-select__item>span:first-child]:!min-w-0 [&_.workspace-select__item>span:first-child]:!overflow-hidden [&_.workspace-select__item>span:first-child]:!text-ellipsis'
    : menuClassName === 'workspace-select__content--payout'
      ? '!w-[max(var(--radix-select-trigger-width),228px)] !max-w-[calc(100vw-24px)] [&_.workspace-select__item]:!min-h-[42px] [&_.workspace-select__item]:!whitespace-nowrap [&_.workspace-select__item>span:first-child]:!min-w-0 [&_.workspace-select__item>span:first-child]:!overflow-hidden [&_.workspace-select__item>span:first-child]:!text-ellipsis'
      : menuClassName;

  useEffect(() => {
    if (autoFocus) triggerRef.current?.focus();
  }, [autoFocus]);

  return (
    <Select.Root
      value={value === undefined ? undefined : String(value)}
      defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
      disabled={disabled}
      name={name}
      required={required}
      onValueChange={(nextValue) => onChange?.({ target: { value: nextValue } })}
    >
      <Select.Trigger
        ref={triggerRef}
        id={id}
        className={`workspace-select__trigger group box-border inline-flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-[11px] border border-[#d7e2db] bg-white px-[14px] py-[10px] text-left text-base font-semibold leading-[1.4] text-[#1d3026] transition-[border-color,background-color] duration-150 hover:border-[#9bb5a4] focus:border-[#087653] focus:outline-none focus:shadow-none focus-visible:border-[#087653] focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#f5f7f5] disabled:text-[#89968e] disabled:opacity-100 data-[state=open]:border-[#087653] data-[state=open]:outline-none data-[state=open]:shadow-none ${className}`.trim()}
        aria-required={required || undefined}
        {...ariaProps}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon className="workspace-select__chevron grid flex-none place-items-center text-[#52675b] transition-transform duration-150 group-data-[state=open]:rotate-180 group-data-[state=open]:text-[#087653]" aria-hidden="true">
          <ChevronDown size={17} strokeWidth={1.8} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className={`workspace-select__content z-[1200] box-border w-[var(--radix-select-trigger-width)] max-h-[min(320px,var(--radix-select-content-available-height))] overflow-hidden rounded-[13px] border border-[#dfe7e1] bg-white p-[5px] shadow-[0_14px_36px_rgba(16,36,25,.16),0_3px_8px_rgba(16,36,25,.07)] animate-[workspace-select-in_.12s_ease-out] ${menuVariant}`.trim()} position="popper" sideOffset={6}>
          <Select.ScrollUpButton className="workspace-select__scroll-button flex h-[22px] items-center justify-center text-[#607267]" aria-hidden="true">
            <ChevronUp size={15} />
          </Select.ScrollUpButton>
          <Select.Viewport className="workspace-select__viewport p-0.5">
            {options.filter((option) => option.value !== '').map((option) => (
              <Select.Item
                key={option.key}
                className="workspace-select__item relative flex min-h-12 cursor-pointer select-none items-center justify-between gap-3 rounded-lg px-[13px] py-[11px] text-base font-medium leading-[1.45] text-[#26392e] outline-none data-[highlighted]:bg-[#edf5f0] data-[highlighted]:text-[#123f2d] data-[state=checked]:font-semibold data-[state=checked]:text-[#075c41] data-[disabled]:pointer-events-none data-[disabled]:text-[#98a39c] max-[600px]:min-h-11"
                value={option.value}
                disabled={option.disabled}
              >
                <Select.ItemText>{option.label}</Select.ItemText>
                {!hideCheckmark && <Select.ItemIndicator className="workspace-select__item-indicator grid flex-none place-items-center text-[#087653]">
                  <Check size={15} strokeWidth={2.2} />
                </Select.ItemIndicator>}
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="workspace-select__scroll-button flex h-[22px] items-center justify-center text-[#607267]" aria-hidden="true">
            <ChevronDown size={15} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
