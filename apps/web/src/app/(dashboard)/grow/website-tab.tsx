"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";
import { Check, CopyLine, ErrorLine, Field, muted } from "./parts";

interface Draft {
  slug: string;
  title: string;
  description: string;
  enabled: boolean;
  formId: string;
  cleanup: boolean;
  cleanupAfterDays: number;
  ga: string;
  plausible: string;
  datafast: string;
}

export function WebsiteTab() {
  const t = useTranslations("grow");
  const locale = useLocale();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data } = useQuery(trpc.growth.site.get.queryOptions());
  const { data: forms } = useQuery(trpc.growth.forms.list.queryOptions());
  const [edits, setEdits] = useState<Partial<Draft>>({});
  const refresh = {
    onSuccess: async () => {
      await queryClient.invalidateQueries(trpc.growth.site.pathFilter());
      setEdits({});
    },
  };
  const save = useMutation(trpc.growth.site.save.mutationOptions(refresh));
  const publish = useMutation(trpc.growth.site.publish.mutationOptions(refresh));
  if (!data) return null;
  const draft: Draft = {
    slug: data.site?.slug ?? data.suggested.slug,
    title: data.site?.title ?? data.suggested.title,
    description: data.site?.description ?? "",
    enabled: data.site?.enabled ?? false,
    formId: data.site?.formId ?? "",
    cleanup: data.site?.cleanupAfterDays != null,
    cleanupAfterDays: data.site?.cleanupAfterDays ?? 90,
    ga: data.site?.analytics.ga ?? "",
    plausible: data.site?.analytics.plausible ?? "",
    datafast: data.site?.analytics.datafast ?? "",
    ...edits,
  };
  const set = (patch: Partial<Draft>) => setEdits((e) => ({ ...e, ...patch }));
  const url = `${data.baseUrl}/n/${data.site?.slug ?? draft.slug}`;

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <SectionCard title={t("website.title")}>
        <p style={muted}>{t("website.note")}</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate({
              slug: draft.slug,
              title: draft.title,
              description: draft.description,
              enabled: draft.enabled,
              formId: draft.formId || null,
              cleanupAfterDays: draft.cleanup ? draft.cleanupAfterDays : null,
              analytics: {
                ...(draft.ga.trim() ? { ga: draft.ga.trim() } : {}),
                ...(draft.plausible.trim() ? { plausible: draft.plausible.trim() } : {}),
                ...(draft.datafast.trim() ? { datafast: draft.datafast.trim() } : {}),
              },
            });
          }}
        >
          <Field label={t("website.siteTitle")}>
            <input
              className="ms-input"
              style={{ width: "100%" }}
              value={draft.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </Field>
          <Field label={t("website.description")}>
            <textarea
              className="ms-input"
              style={{ width: "100%" }}
              rows={2}
              value={draft.description}
              onChange={(e) => set({ description: e.target.value })}
            />
          </Field>
          <Field label={t("website.address")} hint={`${data.baseUrl}/n/${draft.slug || "…"}`}>
            <input
              className="ms-input"
              style={{ width: "100%" }}
              value={draft.slug}
              onChange={(e) => set({ slug: e.target.value })}
            />
          </Field>
          <Field label={t("website.form")}>
            <select
              className="ms-input"
              style={{ width: "100%" }}
              value={draft.formId}
              onChange={(e) => set({ formId: e.target.value })}
            >
              <option value="">{t("none")}</option>
              {forms?.forms.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.name}
                </option>
              ))}
            </select>
          </Field>
          <Check
            label={t("website.public")}
            checked={draft.enabled}
            onChange={(enabled) => set({ enabled })}
          />

          <div style={{ marginTop: 24, fontWeight: 600, fontSize: 14 }}>
            {t("website.analytics")}
          </div>
          <p style={muted}>{t("website.analyticsNote")}</p>
          <Field label={t("website.ga")}>
            <input
              className="ms-input"
              style={{ width: "100%" }}
              placeholder="G-XXXXXXXXXX"
              value={draft.ga}
              onChange={(e) => set({ ga: e.target.value })}
            />
          </Field>
          <Field label={t("website.plausible")}>
            <input
              className="ms-input"
              style={{ width: "100%" }}
              placeholder="news.yourdomain.com"
              value={draft.plausible}
              onChange={(e) => set({ plausible: e.target.value })}
            />
          </Field>
          <Field label={t("website.datafast")}>
            <input
              className="ms-input"
              style={{ width: "100%" }}
              value={draft.datafast}
              onChange={(e) => set({ datafast: e.target.value })}
            />
          </Field>

          <div style={{ marginTop: 24, fontWeight: 600, fontSize: 14 }}>
            {t("website.cleanupTitle")}
          </div>
          <p style={muted}>{t("website.cleanupNote")}</p>
          <Check
            label={t("website.cleanup")}
            checked={draft.cleanup}
            onChange={(cleanup) => set({ cleanup })}
          />
          {draft.cleanup ? (
            <Field label={t("website.cleanupAfter")} hint={t("website.cleanupHint")}>
              <input
                className="ms-input"
                style={{ width: 120 }}
                type="number"
                min={30}
                max={730}
                value={draft.cleanupAfterDays}
                onChange={(e) => set({ cleanupAfterDays: Number(e.target.value) || 90 })}
              />
            </Field>
          ) : null}
          <ErrorLine error={save.error} />
          <button
            type="submit"
            className="ms-btn ms-btn-primary"
            style={{ marginTop: 18 }}
            disabled={save.isPending}
          >
            {t("save")}
          </button>
        </form>
        {data.site?.enabled ? (
          <>
            <CopyLine value={url} label={t("copyLink")} />
            <CopyLine value={`${url}/rss.xml`} label={t("website.copyRss")} />
          </>
        ) : null}
      </SectionCard>

      <SectionCard title={t("website.issues")}>
        <p style={muted}>{t("website.issuesNote")}</p>
        {data.issues.length === 0 ? (
          <p style={{ ...muted, marginTop: 16 }}>{t("website.issuesEmpty")}</p>
        ) : null}
        {data.issues.map((issue) => (
          <div
            key={issue.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "center",
              borderTop: "1px solid var(--ms-line)",
              marginTop: 12,
              paddingTop: 12,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {issue.subject}
              </div>
              <div style={muted}>
                {issue.sentAt ? new Date(issue.sentAt).toLocaleDateString(locale) : ""}
                {issue.publishedAt ? ` · ${t("website.onSite")}` : ""}
              </div>
            </div>
            <button
              type="button"
              className={`ms-btn ms-btn-sm ${issue.publishedAt ? "ms-btn-secondary" : "ms-btn-primary"}`}
              disabled={publish.isPending}
              onClick={() =>
                publish.mutate({ broadcastId: issue.id, published: !issue.publishedAt })
              }
            >
              {issue.publishedAt ? t("website.unpublish") : t("website.publish")}
            </button>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}
