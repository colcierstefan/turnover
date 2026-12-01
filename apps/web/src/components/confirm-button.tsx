"use client";

import { useRef, useTransition, type ComponentProps } from "react";

import Button from "@/components/button";

export default function ConfirmButton({
  confirmMessage,
  cancelLabel,
  onConfirm,
  variant,
  children,
  ...props
}: Readonly<
  Omit<ComponentProps<typeof Button>, "type" | "onClick"> & {
    confirmMessage: string;
    cancelLabel: string;
    onConfirm: () => Promise<void>;
  }
>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <Button
        {...props}
        variant={variant}
        type="button"
        disabled={isPending}
        onClick={() => dialogRef.current?.showModal()}
      >
        {children}
      </Button>
      <dialog
        ref={dialogRef}
        onClick={(event) => {
          if (event.target === dialogRef.current && !isPending)
            dialogRef.current.close();
        }}
        onCancel={(event) => {
          if (isPending) event.preventDefault();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-surface p-5 text-foreground shadow-xl backdrop:bg-foreground/40"
      >
        <p className="text-[15px] leading-6">{confirmMessage}</p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            type="button"
            disabled={isPending}
            onClick={() => dialogRef.current?.close()}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "danger" ? "danger" : "primary"}
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await onConfirm();
                dialogRef.current?.close();
              })
            }
          >
            {children}
          </Button>
        </div>
      </dialog>
    </>
  );
}
