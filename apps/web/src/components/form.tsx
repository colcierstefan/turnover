"use client";

import { startTransition, type ComponentProps } from "react";

// A <form action> is reset by React after every submit, which wipes the fields when the server rejects them.
export default function Form({
  action,
  ...props
}: Readonly<
  Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
    action: (formData: FormData) => void;
  }
>) {
  return (
    <form
      {...props}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(
          event.currentTarget,
          event.nativeEvent instanceof SubmitEvent
            ? event.nativeEvent.submitter
            : null,
        );
        startTransition(() => action(formData));
      }}
    />
  );
}
