"use client";

import { useState } from "react";

import Button from "@/components/button";

const LABEL_RESET_MS = 2000;

export default function CopyButton({
  text,
  copyLabel,
  copiedLabel,
  copyFailedLabel,
}: Readonly<{
  text: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
}>) {
  const [result, setResult] = useState<"COPIED" | "FAILED" | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("COPIED");
    } catch {
      setResult("FAILED");
    }
    setTimeout(() => setResult(null), LABEL_RESET_MS);
  };

  return (
    <Button type="button" onClick={copy}>
      <span role="status">
        {result === "COPIED"
          ? copiedLabel
          : result === "FAILED"
            ? copyFailedLabel
            : copyLabel}
      </span>
    </Button>
  );
}
