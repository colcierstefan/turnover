import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { BUTTON_CLASSES } from "@/components/button.constants";
import Card from "@/components/card";
import CopyButton from "@/components/copy-button";
import UnitRegenerateLinkButton from "@/features/unit/components/unit/unit-regenerate-link-button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function UnitReportLinkCard({
  unit,
  reportUrl,
  qrSvg,
  language,
}: Readonly<{
  unit: { id: string; name: string };
  reportUrl: string;
  qrSvg: string;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const qrDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`;

  return (
    <Card title={text.reportLink.title}>
      <p className="text-sm text-muted">{text.reportLink.intro}</p>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- inline data URL, nothing for next/image to optimize */}
        <img
          src={qrDataUrl}
          alt={text.reportLink.qrAlt(unit.name)}
          className="size-28 shrink-0 rounded-2xl bg-white p-1.5"
        />
        <p className="min-w-0 font-mono text-[13px] break-all text-muted">
          {reportUrl}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton
          text={reportUrl}
          copyLabel={text.copyLink}
          copiedLabel={text.copied}
          copyFailedLabel={text.copyFailed}
        />
        <a
          href={qrDataUrl}
          download={text.reportLink.qrFileName(unit.name)}
          className={BUTTON_CLASSES.secondary}
        >
          {text.reportLink.downloadQr}
        </a>
        <UnitRegenerateLinkButton unitId={unit.id} language={language} />
      </div>
    </Card>
  );
}
