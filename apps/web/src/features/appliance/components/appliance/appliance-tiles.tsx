import Link from "next/link";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const TILE_CLASSES =
  "flex h-full min-h-[124px] flex-col items-center rounded-2xl px-1.5 pt-2.5 pb-2.5 text-center text-sm leading-[1.2] font-semibold";

export default function ApplianceTiles({
  unitId,
  appliances,
  language,
}: Readonly<{
  unitId: string;
  appliances: ReadonlyArray<{
    id: string;
    category: ApplianceCategory;
    brand: string | null;
    model: string | null;
    hasProblem: boolean;
  }>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].appliance;

  return (
    <ul className="grid grid-cols-3 gap-2">
      {appliances.map((appliance) => (
        <li key={appliance.id}>
          <Link
            href={`/units/${unitId}/appliances/${appliance.id}`}
            className={`${TILE_CLASSES} bg-surface`}
          >
            <ApplianceDrawing
              category={appliance.category}
              hasProblem={appliance.hasProblem}
              className="mb-2 h-15 w-full max-w-20 shrink-0"
            />
            <span className="mt-auto w-full break-words">
              {text.categories[appliance.category]}
              {appliance.hasProblem && (
                <span className="sr-only">, {text.hasOpenIssue}</span>
              )}
            </span>
            <span className="mt-0.5 line-clamp-2 min-h-4 w-full text-[13px] font-normal break-words text-muted">
              {[appliance.brand, appliance.model].filter(Boolean).join(" ")}
            </span>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href={`/units/${unitId}/appliances/new`}
          className={`${TILE_CLASSES} justify-center gap-2 bg-accent-tint text-accent`}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
          </svg>
          {text.addFromPhoto}
        </Link>
      </li>
    </ul>
  );
}
