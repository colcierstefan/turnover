import type { ComponentProps } from "react";

import { BUTTON_CLASSES } from "@/components/button.constants";

export default function Button({
  variant = "primary",
  className = "",
  ...props
}: Readonly<
  ComponentProps<"button"> & { variant?: keyof typeof BUTTON_CLASSES }
>) {
  return (
    <button className={`${BUTTON_CLASSES[variant]} ${className}`} {...props} />
  );
}
