"use client";

import { startTransition, type ComponentProps } from "react";

// React resets a <form action> after every submit, which wipes the fields when the server rejects them. Preventing the submit
// in onSubmit skips that reset; action stays on the form so React still blocks a native submit before hydration.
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
      action={action}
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
