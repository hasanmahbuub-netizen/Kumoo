'use client';

import { useRef, useTransition, type ReactNode } from 'react';
import { buttonDanger, buttonQuiet } from './ui';

/** Opens a confirmation dialog before running something that cannot be undone. */
export function ConfirmButton({
  title,
  body,
  confirmLabel,
  onConfirm,
  className,
  label,
  children,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  className: string;
  label?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label}
        onClick={() => dialog.current?.showModal()}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[calc(100%-40px)] max-w-[420px] rounded-lg bg-white p-6 text-left text-kumo-dark shadow-lift backdrop:bg-kumo-dark/40"
      >
        <h2 className="font-display text-[21px] font-bold">{title}</h2>
        <p className="mt-2 whitespace-normal text-[15px] leading-normal text-kumo-dark/80">{body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={buttonQuiet} onClick={() => dialog.current?.close()}>
            Keep it
          </button>
          <button
            type="button"
            className={buttonDanger}
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await onConfirm();
                dialog.current?.close();
              })
            }
          >
            {pending ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
