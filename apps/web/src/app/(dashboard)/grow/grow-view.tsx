"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { AutomationsTab } from "./automations-tab";
import { FormsTab } from "./forms-tab";
import { ImagesTab } from "./images-tab";
import { WebsiteTab } from "./website-tab";

const TABS = ["forms", "automations", "website", "images"] as const;

export function GrowView() {
  const t = useTranslations("grow");
  const [tab, setTab] = useState<(typeof TABS)[number]>("forms");
  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <div className="ms-tabs" role="tablist" style={{ marginBottom: 24 }}>
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={tab === item ? "active" : undefined}
            onClick={() => setTab(item)}
          >
            {t(`tabs.${item}`)}
          </button>
        ))}
      </div>
      {tab === "forms" ? <FormsTab /> : null}
      {tab === "automations" ? <AutomationsTab /> : null}
      {tab === "website" ? <WebsiteTab /> : null}
      {tab === "images" ? <ImagesTab /> : null}
    </>
  );
}
