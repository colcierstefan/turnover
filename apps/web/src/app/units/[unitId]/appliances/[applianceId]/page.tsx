import { Suspense } from "react";

import applianceService from "@turnover/core/appliance/services/appliance.service";
import { toApplianceFormValues } from "@turnover/core/appliance/utils/appliance.utils";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import StatTile from "@/components/stat-tile";
import ApplianceCategoryIcon from "@/features/appliance/components/appliance/appliance-category-icon";
import ApplianceDeleteButton from "@/features/appliance/components/appliance/appliance-delete-button";
import ApplianceForm from "@/features/appliance/components/appliance/appliance-form";
import IssueRepairList from "@/features/issue/components/repair/issue-repair-list";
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
  const unit = await unitService.getUnit(user.id, appliance.unitId);
  const text = MANAGER_TEXT[user.language];
  const dateFormat = new Intl.DateTimeFormat(text.locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });
  const ronFormat = new Intl.NumberFormat(text.locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-2 pb-28">
        <PageHeader
          title={text.appliance.categories[appliance.category]}
          back={{ href: `/units/${appliance.unitId}`, label: unit.name }}
          icon={
            <ApplianceCategoryIcon category={appliance.category} size="large" />
          }
        >
          <p className="text-[13px] text-muted">
            {[appliance.brand, appliance.model].filter(Boolean).join(" ") ||
              text.appliance.noBrandOrModel}
          </p>
          {appliance.retiredAt && (
            <p className="rounded-2xl bg-neutral-tint px-4 py-3 text-sm text-neutral-text">
              {text.appliance.retiredOn(dateFormat.format(appliance.retiredAt))}
            </p>
          )}
        </PageHeader>
        <div className="grid grid-cols-2 gap-2.5">
          <StatTile
            value={
              appliance.purchasePriceRon === null
                ? text.appliance.unknownPrice
                : text.repair.amountRon(
                    ronFormat.format(appliance.purchasePriceRon),
                  )
            }
            label={text.appliance.purchasePriceLabel}
          />
          <StatTile
            value={text.repair.amountRon(
              ronFormat.format(repairHistory.totalCostRonAllTime),
            )}
            label={text.appliance.repairsTotalLabel}
          />
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-bold">{text.repair.historyTitle}</h2>
          <IssueRepairList
            repairs={repairHistory.repairs}
            showUnit={false}
            language={user.language}
          />
        </section>
        <Card title={text.appliance.detailsTitle}>
          <ApplianceForm
            target={{ applianceId: appliance.id }}
            values={toApplianceFormValues(appliance)}
            language={user.language}
          />
        </Card>
        {appliance.documents.length > 0 && (
          <Card title={text.appliance.documentsTitle}>
            <ul className="flex flex-col divide-y divide-line">
              {appliance.documents.map((document) => (
                <li key={document.id}>
                  <a
                    href={`/units/${appliance.unitId}/documents/${document.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 items-center text-[15px] font-semibold text-accent-strong"
                  >
                    {text.appliance.uploaded(
                      text.appliance.documentKinds[document.kind],
                      dateFormat.format(document.createdAt),
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        )}
        <ApplianceDeleteButton
          applianceId={appliance.id}
          language={user.language}
        />
      </main>
    </>
  );
}
