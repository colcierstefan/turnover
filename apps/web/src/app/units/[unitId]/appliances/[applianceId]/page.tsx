import { Suspense } from "react";
import Link from "next/link";

import applianceService from "@turnover/core/appliance/services/appliance.service";
import { toApplianceFormValues } from "@turnover/core/appliance/utils/appliance.utils";
import issueService from "@turnover/core/issue/services/issue.service";
import { getWarrantyStatus } from "@turnover/core/issue/utils/appliance-warranty.utils";
import unitService from "@turnover/core/unit/services/unit.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import { BUTTON_CLASSES } from "@/components/button.constants";
import FoldedSection from "@/components/folded-section";
import PageSceneHeader from "@/components/page-scene-header";
import ApplianceDeleteButton from "@/features/appliance/components/appliance/appliance-delete-button";
import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";
import ApplianceForm from "@/features/appliance/components/appliance/appliance-form";
import ApplianceRepairTotal from "@/features/appliance/components/appliance/appliance-repair-total";
import { APPLIANCE_DRAWINGS } from "@/features/appliance/constants/appliance-drawing.constants";
import IssueRepairHistory from "@/features/issue/components/repair/issue-repair-history";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function AppliancePage({
  params,
}: PageProps<"/units/[unitId]/appliances/[applianceId]">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Appliance params={params} />
    </Suspense>
  );
}

async function Appliance({
  params,
}: Readonly<{
  params: PageProps<"/units/[unitId]/appliances/[applianceId]">["params"];
}>) {
  const { unitId, applianceId } = await params;
  const { user } = await getSignedInMembership(
    `/units/${unitId}/appliances/${applianceId}`,
  );
  const [appliance, repairHistory] = await orNotFound(
    Promise.all([
      applianceService.getAppliance(user.id, applianceId),
      issueService.getApplianceRepairHistory(user.id, applianceId),
    ]),
  );
  const [unit, openIssues] = await Promise.all([
    unitService.getUnit(user.id, appliance.unitId),
    issueService.listOpenIssues(user.id, appliance.unitId),
  ]);
  const text = MANAGER_TEXT[user.language];
  const dateFormat = new Intl.DateTimeFormat(text.locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });
  const warrantyDateFormat = new Intl.DateTimeFormat(text.locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const isWallMounted = APPLIANCE_DRAWINGS[appliance.category].isWallMounted;
  const documentKinds = new Set(
    appliance.documents.map(({ kind }) => text.appliance.documentKinds[kind]),
  );

  return (
    <>
      <AppTabBar language={user.language} />
      <PageSceneHeader
        back={{ href: `/units/${appliance.unitId}`, label: unit.name }}
        floor="deep"
      >
        <div className="flex min-h-[268px] justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col pt-3 pb-11">
            <h1 className="text-headline break-words">
              {text.appliance.categories[appliance.category]}
            </h1>
            <p className="mt-2 text-[17px] leading-snug break-words text-accent-muted">
              {[appliance.brand, appliance.model].filter(Boolean).join(" ") ||
                text.appliance.noBrandOrModel}
            </p>
            <p className="mt-auto pt-4 text-base leading-snug font-medium text-lamp-light">
              {text.issue.warranty[
                getWarrantyStatus(appliance.warrantyUntil, new Date())
              ](
                appliance.warrantyUntil
                  ? warrantyDateFormat.format(appliance.warrantyUntil)
                  : "",
              )}
            </p>
          </div>
          <ApplianceDrawing
            category={appliance.category}
            hasProblem={openIssues.some(
              (issue) => issue.applianceId === appliance.id,
            )}
            preserveAspectRatio={isWallMounted ? "xMidYMin" : "xMidYMax"}
            className={`h-[252px] w-37 shrink-0 ${isWallMounted ? "mt-6 mb-auto" : "mt-auto mb-3"}`}
          />
        </div>
      </PageSceneHeader>
      <main className="relative flex-1 bg-background">
        <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pt-5 pb-28">
          {appliance.retiredAt && (
            <p className="rounded-2xl bg-neutral-tint px-4 py-3 text-[15px]">
              {text.appliance.retiredOn(dateFormat.format(appliance.retiredAt))}
            </p>
          )}
          <ApplianceRepairTotal
            repairCostRon={repairHistory.totalCostRonAllTime}
            purchasePriceRon={appliance.purchasePriceRon}
            purchaseDate={appliance.purchaseDate}
            language={user.language}
          />
          <section className="flex flex-col gap-1">
            <h2 className="text-title">{text.repair.historyTitle}</h2>
            <IssueRepairHistory
              repairs={repairHistory.repairs}
              isApplianceShown={false}
              language={user.language}
            />
          </section>
          {!appliance.retiredAt && (
            <Link
              href={`/units/${appliance.unitId}/issues/new?appliance=${appliance.id}`}
              className={BUTTON_CLASSES.secondary}
            >
              {text.appliance.reportProblem}
            </Link>
          )}
          <div className="border-b border-line">
            <FoldedSection
              title={text.appliance.detailsTitle}
              note={[...documentKinds].join(", ")}
            >
              <ApplianceForm
                target={{ applianceId: appliance.id }}
                values={toApplianceFormValues(appliance)}
                language={user.language}
              />
              {appliance.documents.length > 0 && (
                <section>
                  <h3 className="pt-2 text-base font-semibold">
                    {text.appliance.documentsTitle}
                  </h3>
                  <ul className="flex flex-col divide-y divide-line">
                    {appliance.documents.map((document) => (
                      <li key={document.id}>
                        <a
                          href={`/units/${appliance.unitId}/documents/${document.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-h-12 items-center text-[15px] font-semibold text-accent"
                        >
                          {text.appliance.uploaded(
                            text.appliance.documentKinds[document.kind],
                            dateFormat.format(document.createdAt),
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <ApplianceDeleteButton
                applianceId={appliance.id}
                language={user.language}
              />
            </FoldedSection>
          </div>
        </div>
      </main>
    </>
  );
}
