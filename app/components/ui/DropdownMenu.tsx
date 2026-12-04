'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

type DropdownMenuProps = {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
};

export default function DropdownMenu({ label, trigger, children, className = '', triggerClassName = '', contentClassName = '' }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;

    const positionMenu = () => {
      const trigger = triggerRef.current;
      const content = contentRef.current;
      if (!trigger || !content) return;

      const triggerRect = trigger.getBoundingClientRect();
      const menuHeight = content.getBoundingClientRect().height;
      let clipTop = 0;
      let clipBottom = window.innerHeight;
      let ancestor = rootRef.current?.parentElement ?? null;

      while (ancestor && ancestor !== document.body) {
        const { overflowX, overflowY } = window.getComputedStyle(ancestor);
        if (/(auto|scroll|hidden|clip)/.test(`${overflowX} ${overflowY}`)) {
          const bounds = ancestor.getBoundingClientRect();
          clipTop = Math.max(clipTop, bounds.top);
          clipBottom = Math.min(clipBottom, bounds.bottom);
        }
        ancestor = ancestor.parentElement;
      }

      const spaceBelow = clipBottom - triggerRect.bottom - 6;
      const spaceAbove = triggerRect.top - clipTop - 6;
      setOpenAbove(spaceBelow < menuHeight && spaceAbove > spaceBelow);
    };

    positionMenu();
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const focusItem = (direction: 'first' | 'last') => {
    requestAnimationFrame(() => {
      const items = rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)');
      (direction === 'last' ? items?.[items.length - 1] : items?.[0])?.focus();
    });
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex: number | undefined;
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length;
    if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = items.length - 1;
    if (nextIndex !== undefined && items.length) {
      event.preventDefault();
      items[nextIndex]?.focus();
    }
    if (event.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        className={`cursor-pointer ${triggerClassName}`.trim()}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            focusItem(event.key === 'ArrowUp' ? 'last' : 'first');
          }
        }}
      >
        {trigger}
      </button>
      <div
        ref={contentRef}
        className={`absolute right-0 z-50 min-w-[180px] flex-col gap-px rounded-[10px] border border-border bg-surface p-[5px] shadow-[var(--ui-shadow-dropdown)] origin-top-right animate-[ui-dropdown-pop_.12s_cubic-bezier(.16,1,.3,1)] [&_button]:flex [&_button]:h-[34px] [&_button]:w-full [&_button]:items-center [&_button]:gap-[9px] [&_button]:rounded-md [&_button]:border-0 [&_button]:bg-transparent [&_button]:px-[10px] [&_button]:text-left [&_button]:text-[13px] [&_button]:font-medium [&_button]:leading-[1.2] [&_button]:text-ink-secondary [&_button]:no-underline [&_button]:transition-[background-color,color] [&_button]:duration-[120ms] [&_button]:cursor-pointer [&_button:hover:not(:disabled)]:bg-surface-subtle [&_button:hover:not(:disabled)]:text-ink [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-[.45] [&_button.is-danger]:text-danger [&_button.is-danger:hover:not(:disabled)]:bg-danger-tint [&_button.is-danger:hover:not(:disabled)]:text-danger-strong [&_button_svg]:shrink-0 [&_button_svg]:text-current [&_[role=menuitem]]:flex [&_[role=menuitem]]:h-[34px] [&_[role=menuitem]]:w-full [&_[role=menuitem]]:items-center [&_[role=menuitem]]:gap-[9px] [&_[role=menuitem]]:rounded-md [&_[role=menuitem]]:border-0 [&_[role=menuitem]]:bg-transparent [&_[role=menuitem]]:px-[10px] [&_[role=menuitem]]:text-left [&_[role=menuitem]]:text-[13px] [&_[role=menuitem]]:font-medium [&_[role=menuitem]]:leading-[1.2] [&_[role=menuitem]]:text-ink-secondary [&_[role=menuitem]]:no-underline [&_[role=menuitem]]:transition-[background-color,color] [&_[role=menuitem]]:duration-[120ms] [&_[role=menuitem]]:cursor-pointer [&_[role=menuitem]:hover:not(:disabled)]:bg-surface-subtle [&_[role=menuitem]:hover:not(:disabled)]:text-ink [&_[role=menuitem]:disabled]:cursor-not-allowed [&_[role=menuitem]:disabled]:opacity-[.45] [&_[role=menuitem].is-danger]:text-danger [&_[role=menuitem].is-danger:hover:not(:disabled)]:bg-danger-tint [&_[role=menuitem].is-danger:hover:not(:disabled)]:text-danger-strong [&_[role=menuitem]_svg]:shrink-0 [&_[role=menuitem]_svg]:text-current ${!open ? 'hidden' : openAbove ? 'flex bottom-[calc(100%+5px)]' : 'flex top-[calc(100%+5px)]'} ${contentClassName}`.trim()}
        role="menu"
        hidden={!open}
        onKeyDown={handleMenuKeyDown}
        onClickCapture={(event) => {
          if ((event.target as HTMLElement).closest('[role="menuitem"]')) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}
