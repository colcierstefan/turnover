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
    <h1 className="min-w-0 text-headline text-balance break-words">{title}</h1>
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
              className="flex min-h-11 items-center gap-3 text-base font-semibold"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-tint">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </span>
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
