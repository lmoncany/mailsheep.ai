"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { ModalFooter } from "@/components/modal-footer";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";
import { Check, CopyLine, ErrorLine, Field, muted } from "./parts";

interface Draft {
  id: string | null;
  name: string;
  from: string;
  topicId: string;
  doubleOptIn: boolean;
  collectName: boolean;
  language: "en" | "fr" | "it" | "pt";
  heading: string;
  description: string;
  buttonLabel: string;
  successMessage: string;
  redirectUrl: string;
}

const EMPTY: Draft = {
  id: null,
  name: "",
  from: "",
  topicId: "",
  doubleOptIn: true,
  collectName: false,
  language: "en",
  heading: "",
  description: "",
  buttonLabel: "",
  successMessage: "",
  redirectUrl: "",
};

export function FormsTab() {
  const t = useTranslations("grow");
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data } = useQuery(trpc.growth.forms.list.queryOptions());
  const { data: topics } = useQuery(trpc.topics.list.queryOptions());
  const [draft, setDraft] = useState<Draft | null>(null);
  const done = {
    onSuccess: async () => {
      await queryClient.invalidateQueries(trpc.growth.pathFilter());
      await queryClient.invalidateQueries(trpc.topics.pathFilter());
      setDraft(null);
    },
  };
  const create = useMutation(trpc.growth.forms.create.mutationOptions(done));
  const update = useMutation(trpc.growth.forms.update.mutationOptions(done));
  const remove = useMutation(trpc.growth.forms.delete.mutationOptions(done));
  const pending = create.isPending || update.isPending;
  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  const submit = () => {
    if (!draft || pending || !draft.name.trim() || !draft.from.trim()) return;
    const values = {
      name: draft.name,
      from: draft.from,
      topicId: draft.topicId || null,
      doubleOptIn: draft.doubleOptIn,
      collectName: draft.collectName,
      language: draft.language,
      heading: draft.heading,
      description: draft.description,
      buttonLabel: draft.buttonLabel,
      successMessage: draft.successMessage,
      redirectUrl: draft.redirectUrl,
    };
    if (draft.id) update.mutate({ id: draft.id, ...values });
    else create.mutate(values);
  };

  return (
    <>
      <SectionCard
        title={t("forms.title")}
        action={
          <button
            type="button"
            className="ms-btn ms-btn-primary"
            onClick={() => {
              create.reset();
              update.reset();
              setDraft(EMPTY);
            }}
          >
            {t("forms.new")}
          </button>
        }
      >
        <p style={muted}>{t("forms.note")}</p>
        {data?.forms.length === 0 ? (
          <p style={{ ...muted, marginTop: 16 }}>{t("forms.empty")}</p>
        ) : null}
        {data?.forms.map((form) => {
          const url = `${data.baseUrl}/f/${form.id}`;
          return (
            <div
              key={form.id}
              style={{ borderTop: "1px solid var(--ms-line)", marginTop: 18, paddingTop: 18 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <strong>{form.name}</strong>
                  <div style={muted}>
                    {t("forms.stats", {
                      confirmed: form.confirmed,
                      signups: form.signups,
                      topic: form.topicName ?? t("forms.noTopic"),
                      optIn: form.doubleOptIn
                        ? t("forms.confirmedSignup")
                        : t("forms.noConfirmation"),
                      from: form.from,
                    })}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flex: "none" }}>
                  <button
                    type="button"
                    className="ms-btn ms-btn-secondary ms-btn-sm"
                    onClick={() => {
                      update.reset();
                      setDraft({
                        id: form.id,
                        name: form.name,
                        from: form.from,
                        topicId: form.topicId ?? "",
                        doubleOptIn: form.doubleOptIn,
                        collectName: form.collectName,
                        language: (["en", "fr", "it", "pt"] as const).includes(
                          form.language as Draft["language"],
                        )
                          ? (form.language as Draft["language"])
                          : "en",
                        heading: form.heading ?? "",
                        description: form.description ?? "",
                        buttonLabel: form.buttonLabel ?? "",
                        successMessage: form.successMessage ?? "",
                        redirectUrl: form.redirectUrl ?? "",
                      });
                    }}
                  >
                    {t("forms.edit")}
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn-secondary ms-btn-sm"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm(t("forms.confirmDelete", { name: form.name }))) {
                        remove.mutate({ id: form.id });
                      }
                    }}
                  >
                    {t("delete")}
                  </button>
                </div>
              </div>
              <CopyLine value={url} label={t("copyLink")} />
              <CopyLine
                value={`<iframe src="${url}?embed=1" width="100%" height="${form.collectName ? 330 : 250}" style="border:0" title="${form.name.replaceAll('"', "&quot;")}"></iframe>`}
                label={t("forms.copyEmbed")}
              />
              <CopyLine
                value={`curl -X POST ${url}/subscribe -H "content-type: application/json" -d '{"email":"reader@example.com"}'`}
                label={t("forms.copyApi")}
              />
            </div>
          );
        })}
      </SectionCard>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        onConfirm={submit}
        title={draft?.id ? t("forms.editTitle") : t("forms.newTitle")}
      >
        {draft ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <Field label={t("forms.name")} hint={t("forms.nameHint")}>
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.name}
                maxLength={120}
                onChange={(e) => set({ name: e.target.value })}
              />
            </Field>
            <Field
              label={t("forms.from")}
              hint={t("forms.fromHint", { example: "Est8 <hello@est8.app>" })}
            >
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.from}
                onChange={(e) => set({ from: e.target.value })}
              />
            </Field>
            <Field label={t("forms.topic")} hint={t("forms.topicHint")}>
              <select
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.topicId}
                onChange={(e) => set({ topicId: e.target.value })}
              >
                <option value="">{draft.id ? t("forms.topicNone") : t("forms.topicCreate")}</option>
                {topics?.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("forms.language")}>
              <select
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.language}
                onChange={(e) => set({ language: e.target.value as Draft["language"] })}
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="it">Italiano</option>
                <option value="pt">Português</option>
              </select>
            </Field>
            <Check
              label={t("forms.doubleOptIn")}
              checked={draft.doubleOptIn}
              onChange={(doubleOptIn) => set({ doubleOptIn })}
            />
            <Check
              label={t("forms.collectName")}
              checked={draft.collectName}
              onChange={(collectName) => set({ collectName })}
            />
            <Field label={t("forms.heading")}>
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.heading}
                onChange={(e) => set({ heading: e.target.value })}
              />
            </Field>
            <Field label={t("forms.description")}>
              <textarea
                className="ms-input"
                style={{ width: "100%" }}
                rows={2}
                value={draft.description}
                onChange={(e) => set({ description: e.target.value })}
              />
            </Field>
            <Field label={t("forms.button")}>
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.buttonLabel}
                onChange={(e) => set({ buttonLabel: e.target.value })}
              />
            </Field>
            <Field label={t("forms.success")}>
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.successMessage}
                onChange={(e) => set({ successMessage: e.target.value })}
              />
            </Field>
            <Field label={t("forms.redirect")} hint={t("forms.redirectHint")}>
              <input
                className="ms-input"
                style={{ width: "100%" }}
                placeholder="https://"
                value={draft.redirectUrl}
                onChange={(e) => set({ redirectUrl: e.target.value })}
              />
            </Field>
            <ErrorLine error={create.error ?? update.error} />
            <ModalFooter>
              <button
                type="button"
                className="ms-btn ms-btn-secondary"
                onClick={() => setDraft(null)}
              >
                {t("cancel")}
              </button>
              <button type="submit" className="ms-btn ms-btn-primary" disabled={pending}>
                {draft.id ? t("save") : t("forms.create")}
              </button>
            </ModalFooter>
          </form>
        ) : null}
      </Modal>
    </>
  );
}
