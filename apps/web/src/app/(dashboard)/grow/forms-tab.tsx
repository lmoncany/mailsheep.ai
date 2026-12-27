"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
        title="Signup forms"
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
            New form
          </button>
        }
      >
        <p style={muted}>
          A form collects subscribers from a hosted page, an embed on your site, or an API call.
          With confirmed signup, a person joins the list only after clicking the link in the
          confirmation email.
        </p>
        {data?.forms.length === 0 ? <p style={{ ...muted, marginTop: 16 }}>No forms yet.</p> : null}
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
                    {form.confirmed} confirmed of {form.signups} signups · topic{" "}
                    {form.topicName ?? "none"} ·{" "}
                    {form.doubleOptIn ? "confirmed signup" : "no confirmation"} · from {form.from}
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
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn-secondary ms-btn-sm"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (
                        window.confirm(`Delete the form "${form.name}"? Its page stops working.`)
                      ) {
                        remove.mutate({ id: form.id });
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <CopyLine value={url} label="Copy link" />
              <CopyLine
                value={`<iframe src="${url}?embed=1" width="100%" height="${form.collectName ? 330 : 250}" style="border:0" title="${form.name.replaceAll('"', "&quot;")}"></iframe>`}
                label="Copy embed"
              />
              <CopyLine
                value={`curl -X POST ${url}/subscribe -H "content-type: application/json" -d '{"email":"reader@example.com"}'`}
                label="Copy API call"
              />
            </div>
          );
        })}
      </SectionCard>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        onConfirm={submit}
        title={draft?.id ? "Edit form" : "New signup form"}
      >
        {draft ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <Field label="Newsletter name" hint="Shown on the page and in the confirmation email.">
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.name}
                maxLength={120}
                onChange={(e) => set({ name: e.target.value })}
              />
            </Field>
            <Field
              label="From"
              hint="Sender of the confirmation email, on a verified domain. Example: Est8 <hello@est8.app>"
            >
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.from}
                onChange={(e) => set({ from: e.target.value })}
              />
            </Field>
            <Field
              label="Topic"
              hint="New subscribers are subscribed to this topic. Send your broadcasts to it."
            >
              <select
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.topicId}
                onChange={(e) => set({ topicId: e.target.value })}
              >
                <option value="">
                  {draft.id ? "None" : "Create a topic named after the form"}
                </option>
                {topics?.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Language of the page and confirmation email">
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
              label="Confirmed signup (recommended): email a link the person must click"
              checked={draft.doubleOptIn}
              onChange={(doubleOptIn) => set({ doubleOptIn })}
            />
            <Check
              label="Ask for a first name"
              checked={draft.collectName}
              onChange={(collectName) => set({ collectName })}
            />
            <Field label="Heading (optional)">
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.heading}
                onChange={(e) => set({ heading: e.target.value })}
              />
            </Field>
            <Field label="Description (optional)">
              <textarea
                className="ms-input"
                style={{ width: "100%" }}
                rows={2}
                value={draft.description}
                onChange={(e) => set({ description: e.target.value })}
              />
            </Field>
            <Field label="Button label (optional)">
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.buttonLabel}
                onChange={(e) => set({ buttonLabel: e.target.value })}
              />
            </Field>
            <Field label="Message after signing up (optional)">
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.successMessage}
                onChange={(e) => set({ successMessage: e.target.value })}
              />
            </Field>
            <Field
              label="Page to open after confirming (optional)"
              hint="A thank-you page on your own site."
            >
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
                Cancel
              </button>
              <button type="submit" className="ms-btn ms-btn-primary" disabled={pending}>
                {draft.id ? "Save" : "Create form"}
              </button>
            </ModalFooter>
          </form>
        ) : null}
      </Modal>
    </>
  );
}
