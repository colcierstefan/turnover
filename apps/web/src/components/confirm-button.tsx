"use client";

import { useRef, useState, useTransition, type ComponentProps } from "react";
import { unstable_rethrow } from "next/navigation";

import Button from "@/components/button";

export default function ConfirmButton({
  confirmMessage,
  cancelLabel,
  errorMessage,
  onConfirm,
  variant,
  children,
  ...props
}: Readonly<
  Omit<ComponentProps<typeof Button>, "type" | "onClick"> & {
    confirmMessage: string;
    cancelLabel: string;
    errorMessage: string;
    onConfirm: () => Promise<void>;
  }
>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const [isFailed, setIsFailed] = useState(false);

  return (
    <>
      <Button
        {...props}
        variant={variant}
        type="button"
        disabled={isPending}
        onClick={() => {
          setIsFailed(false);
          dialogRef.current?.showModal();
        }}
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
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-[20px] bg-background p-5 text-foreground shadow-xl backdrop:bg-foreground/40"
      >
        <p className="text-base leading-6">{confirmMessage}</p>
        {isFailed && (
          <p role="alert" className="mt-3 text-sm text-attention-text">
            {errorMessage}
          </p>
        )}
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
                try {
                  await onConfirm();
                } catch (error) {
                  unstable_rethrow(error);
                  setIsFailed(true);
                  return;
                }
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
