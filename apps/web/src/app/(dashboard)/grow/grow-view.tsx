"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { AutomationsTab } from "./automations-tab";
import { FormsTab } from "./forms-tab";
import { ImagesTab } from "./images-tab";
import { WebsiteTab } from "./website-tab";

const TABS = [
  { key: "forms", label: "Signup forms" },
  { key: "automations", label: "Automations" },
  { key: "website", label: "Website & cleanup" },
  { key: "images", label: "Images" },
] as const;

export function GrowView() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("forms");
  return (
    <>
      <PageHeader
        title="Grow"
        subtitle="Signup forms · welcome series · public website · list cleanup"
      />
      <div className="ms-tabs" role="tablist" style={{ marginBottom: 24 }}>
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={tab === item.key ? "active" : undefined}
            onClick={() => setTab(item.key)}
          >
            {item.label}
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
