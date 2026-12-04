'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ComponentProps, FormEventHandler, ReactNode } from 'react';

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  describedBy?: string;
  children: ReactNode;
  className?: string;
  overlayClassName?: string;
  asForm?: boolean;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  onCloseAutoFocus?: ComponentProps<typeof DialogPrimitive.Content>['onCloseAutoFocus'];
};

export default function Dialog({
  open,
  onOpenChange,
  title,
  describedBy,
  children,
  className = '',
  overlayClassName = '',
  asForm = false,
  onSubmit,
  onCloseAutoFocus,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={`fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[rgba(15,25,20,.48)] p-6 animate-[ui-dialog-fade-in_.14s_ease-out] max-[600px]:p-3 ${overlayClassName}`.trim()} />
        <DialogPrimitive.Content
          className={`fixed left-1/2 top-1/2 z-[101] max-h-[min(86vh,760px)] w-[min(calc(100%_-_32px),560px)] [transform:translate(-50%,-50%)] overflow-auto rounded-panel border border-border bg-surface text-ink shadow-[var(--ui-shadow-overlay)] animate-[ui-dialog-rise-in_.16s_ease-out] focus:outline-none max-[767px]:max-h-[calc(100dvh_-_20px)] max-[767px]:w-[min(calc(100vw_-_20px),720px)] max-[767px]:max-w-[calc(100vw_-_20px)] max-[600px]:rounded-[18px] ${className}`.trim()}
          aria-describedby={describedBy}
          onCloseAutoFocus={onCloseAutoFocus}
          asChild={asForm}
        >
          {asForm ? (
            <form onSubmit={onSubmit}>
              <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
              {children}
            </form>
          ) : (
            <>
              <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
              {children}
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
