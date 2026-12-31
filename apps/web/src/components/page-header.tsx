import type { ReactNode } from "react";

import PageBackLink from "@/components/page-back-link";

export default function PageHeader({
  title,
  back,
  action,
  children,
}: Readonly<{
  title: string;
  back?: { href: string; label: string };
  action?: ReactNode;
  children?: ReactNode;
}>) {
  const heading = (
    <h1 className="min-w-0 text-headline text-balance break-words">{title}</h1>
  );

  return (
    <header className="flex flex-col gap-2">
      {back ? (
        <>
          <div className="flex h-12 items-center gap-1">
            <PageBackLink {...back} />
            <div className="ml-auto">{action}</div>
          </div>
          {heading}
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          {heading}
          {action}
        </div>
      )}
      {children}
    </header>
  );
}
