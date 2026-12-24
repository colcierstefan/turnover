import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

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
          className="size-28 shrink-0 rounded-xl border border-line bg-white p-1.5"
        />
        <p className="min-w-0 rounded-xl bg-surface-muted p-3 font-mono text-[13px] break-all text-foreground-soft">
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
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-line-strong bg-surface px-5 text-[15px] font-semibold"
        >
          {text.reportLink.downloadQr}
        </a>
        <UnitRegenerateLinkButton unitId={unit.id} language={language} />
      </div>
    </Card>
  );
}
