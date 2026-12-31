import { buildWhatsAppChatUrl } from "@turnover/core/handyman/utils/handyman-whatsapp.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { BUTTON_CLASSES } from "@/components/button.constants";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const LINK_CLASSES = {
  labelled: {
    whatsApp: `${BUTTON_CLASSES.lamp} flex-1`,
    call: `${BUTTON_CLASSES.raised} flex-1`,
  },
  icon: {
    whatsApp:
      "flex size-12 items-center justify-center rounded-[14px] bg-accent-tint text-accent",
    call: "flex size-12 items-center justify-center rounded-[14px] bg-accent-tint text-accent",
  },
};

export default function HandymanContactLinks({
  handyman,
  look,
  language,
}: Readonly<{
  handyman: Readonly<{ name: string; phone: string }>;
  look: keyof typeof LINK_CLASSES;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].handymen;
  const classes = LINK_CLASSES[look];

  return (
    <div className="flex shrink-0 gap-2">
      <a
        href={buildWhatsAppChatUrl(handyman.phone)}
        target="_blank"
        rel="noreferrer"
        aria-label={text.whatsAppHandyman(handyman.name)}
        className={classes.whatsApp}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {look === "labelled" && text.whatsApp}
      </a>
      <a
        href={`tel:${handyman.phone}`}
        aria-label={text.callHandyman(handyman.name)}
        className={classes.call}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
        </svg>
        {look === "labelled" && text.call}
      </a>
    </div>
  );
}
