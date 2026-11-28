import type { ReactNode } from "react";
import Link from "next/link";

export default function PageHeader({
  title,
  back,
  icon,
  action,
  children,
}: Readonly<{
  title: string;
  back?: { href: string; label: string };
  icon?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}>) {
  const titleText = (
    <h1 className="text-[28px] leading-[34px] font-bold tracking-tight">
      {title}
    </h1>
  );
  const heading = icon ? (
    <div className="flex items-center gap-3.5">
      {icon}
      {titleText}
    </div>
  ) : (
    titleText
  );

  return (
    <header className="flex flex-col gap-2">
      {back ? (
        <>
          <div className="flex h-12 items-center gap-1">
            <Link
              href={back.href}
              className="-ml-2.5 flex min-h-11 items-center gap-1 text-sm font-semibold text-muted"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="text-foreground"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              {back.label}
            </Link>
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
