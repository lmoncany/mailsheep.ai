"use client";

import { formatVolume, PAID_RUNGS, PLAN_NAME } from "@millionsend/core/plans";
import { useTranslations } from "next-intl";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useTurnstile } from "@/components/turnstile";
import { CONTACT_EMAIL } from "./chrome";

export interface AccessChoice {
  /** A paid rung's key. */
  plan: string;
  /** Emails a month. */
  volume: number;
}

/** Refusals with words of their own; any other reads as "unavailable". */
const ERRORS = ["invalid", "rate_limited", "captcha"] as const;

/** The access-request form, opened over the pricing with the chosen plan filled in. */
export function RequestAccess({
  choice,
  turnstileSiteKey,
  onClose,
}: {
  choice: AccessChoice;
  turnstileSiteKey: string | null;
  onClose: () => void;
}) {
  const t = useTranslations("landing.request");
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const { slot, getToken } = useTurnstile(turnstileSiteKey);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    setError(null);
    setState("sending");
    try {
      const token = await getToken().catch(() => {
        throw new Error("captcha");
      });
      const res = await fetch("/api/access-request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          email: text("email"),
          product: text("product"),
          plan: text("plan"),
          volume: Number(text("volume")),
          website: text("website"),
          ...(token ? { "cf-turnstile-response": token } : {}),
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "unavailable");
      }
      setState("done");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "unavailable");
      setState("idle");
    }
  }

  return (
    <dialog ref={dialog} className="lr" aria-labelledby="lr-title" onClose={onClose}>
      <div className="lr-in">
        <button
          type="button"
          className="lr-x"
          aria-label={t("close")}
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {state === "done" ? (
          <div className="lr-done" role="status">
            <span className="lr-sheep" aria-hidden="true">
              🐑
            </span>
            <h3 id="lr-title">{t("sentTitle")}</h3>
            <p>{t.rich("sentBody", { email, b: (chunks) => <strong>{chunks}</strong> })}</p>
            <button
              type="button"
              className="lp-btn lp-btn-main"
              onClick={() => dialog.current?.close()}
            >
              {t("back")}
            </button>
          </div>
        ) : (
          <>
            <h3 id="lr-title">{t("title")}</h3>
            <p>{t("intro")}</p>
            <form onSubmit={submit}>
              <label>
                {t("name")}
                <input name="name" autoComplete="name" required maxLength={100} />
              </label>
              <label>
                {t("email")}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label>
                {t("product")}
                <textarea
                  name="product"
                  required
                  maxLength={500}
                  placeholder={t("productPlaceholder")}
                />
              </label>
              <div className="lr-pair">
                <label>
                  {t("plan")}
                  <select name="plan" defaultValue={choice.plan}>
                    {PAID_RUNGS.map((rung) => (
                      <option key={rung.key} value={rung.key}>
                        {PLAN_NAME[rung.plan]} {formatVolume(rung.included)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("volume")}
                  <input
                    name="volume"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={1_000_000_000}
                    step={1}
                    required
                    defaultValue={choice.volume}
                  />
                </label>
              </div>
              <div className="lr-trap" aria-hidden="true">
                <label>
                  {t("trap")}
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {slot}
              {error ? (
                <p className="lr-err" role="alert">
                  {t.rich(ERRORS.find((known) => known === error) ?? "unavailable", {
                    mail: () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>,
                  })}
                </p>
              ) : null}
              <button type="submit" className="lp-btn lp-btn-main" disabled={state === "sending"}>
                {state === "sending" ? t("sending") : t("send")}
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
