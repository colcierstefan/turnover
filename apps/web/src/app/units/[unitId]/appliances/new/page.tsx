import { Suspense } from "react";

import unitService from "@turnover/core/unit/services/unit.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import ApplianceAddMethodTabs from "@/features/appliance/components/appliance/appliance-add-method-tabs";
import ApplianceForm from "@/features/appliance/components/appliance/appliance-form";
import DocumentUploadForm from "@/features/appliance/components/document/document-upload-form";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function NewAppliancePage({
  params,
}: PageProps<"/units/[unitId]/appliances/new">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <NewAppliance params={params} />
    </Suspense>
  );
}

async function NewAppliance({
  params,
}: Readonly<{
  params: PageProps<"/units/[unitId]/appliances/new">["params"];
}>) {
  const { unitId } = await params;
  const { user } = await getSignedInMembership(
    `/units/${unitId}/appliances/new`,
  );
  const unit = await orNotFound(unitService.getUnit(user.id, unitId));
  const text = MANAGER_TEXT[user.language].newAppliance;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-2 pb-28">
        <PageHeader
          title={text.title}
          back={{ href: `/units/${unit.id}`, label: unit.name }}
        />
        <ApplianceAddMethodTabs
          label={text.addMethodLabel}
          methods={[
            {
              label: text.labelTab,
              panel: (
                <Card title={text.labelPhotoTitle}>
                  <p className="text-sm text-muted">{text.labelPhotoIntro}</p>
                  <DocumentUploadForm
                    unitId={unit.id}
                    kind="LABEL_PHOTO"
                    accept="image/*"
                    pickLabel={text.choosePhoto}
                    submitLabel={text.readLabel}
                    pendingLabel={text.readingLabel}
                    language={user.language}
                  />
                </Card>
              ),
            },
            {
              label: text.invoiceTab,
              panel: (
                <Card title={text.invoiceTitle}>
                  <p className="text-sm text-muted">{text.invoiceIntro}</p>
                  <DocumentUploadForm
                    unitId={unit.id}
                    kind="INVOICE"
                    accept="image/*,application/pdf"
                    pickLabel={text.choosePhotoOrPdf}
                    submitLabel={text.readInvoice}
                    pendingLabel={text.readingInvoice}
                    language={user.language}
                  />
                </Card>
              ),
            },
            {
              label: text.manualTab,
              panel: (
                <Card title={text.manualTitle}>
                  <ApplianceForm
                    target={{ unitId: unit.id }}
                    values={{
                      category: "",
                      brand: "",
                      model: "",
                      serialNumber: "",
                      manufactureDate: "",
                      purchaseDate: "",
                      purchasePriceRon: "",
                      warrantyUntil: "",
                      notes: "",
                    }}
                    language={user.language}
                  />
                </Card>
              ),
            },
          ]}
        />
      </main>
    </>
  );
}
