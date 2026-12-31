import Link from "next/link";

export default function PageBackLink({
  href,
  label,
  isOnAccent = false,
}: Readonly<{ href: string; label: string; isOnAccent?: boolean }>) {
  return (
    <Link
      href={href}
      className="flex min-h-11 min-w-0 items-center gap-3 text-base font-semibold"
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${isOnAccent ? "bg-accent-raised" : "bg-accent-tint"}`}
      >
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
      <span className="line-clamp-1 min-w-0 break-all">{label}</span>
    </Link>
  );
}
