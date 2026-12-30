"use client";

import { formatVolume, PAID_RUNGS, PLAN_NAME } from "@millionsend/core/plans";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useTurnstile } from "@/components/turnstile";
import { CONTACT_EMAIL } from "./chrome";

export interface AccessChoice {
  /** A paid rung's key. */
  plan: string;
  /** Emails a month. */
  volume: number;
}

const ERRORS: Record<string, string> = {
  invalid: "Something in the form is missing or not valid. Check the fields and try again.",
  rate_limited: "Too many requests came in just now. Try again in an hour",
  captcha: "The check that you are a person did not pass. Try again",
};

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
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {state === "done" ? (
          <div className="lr-done" role="status">
            <span className="lr-sheep" aria-hidden="true">
              🐑
            </span>
            <h3 id="lr-title">Request sent</h3>
            <p>
              Loïc reads every request. The answer will go to <strong>{email}</strong>.
            </p>
            <button
              type="button"
              className="lp-btn lp-btn-main"
              onClick={() => dialog.current?.close()}
            >
              Back to the page
            </button>
          </div>
        ) : (
          <>
            <h3 id="lr-title">👋 Request access</h3>
            <p>Five quick answers. Nothing is charged, and no account is created yet.</p>
            <form onSubmit={submit}>
              <label>
                Your name
                <input name="name" autoComplete="name" required maxLength={100} />
              </label>
              <label>
                Email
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
                What is your product?
                <textarea
                  name="product"
                  required
                  maxLength={500}
                  placeholder="A link, or a sentence about it"
                />
              </label>
              <div className="lr-pair">
                <label>
                  Plan
                  <select name="plan" defaultValue={choice.plan}>
                    {PAID_RUNGS.map((rung) => (
                      <option key={rung.key} value={rung.key}>
                        {PLAN_NAME[rung.plan]} {formatVolume(rung.included)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Emails a month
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
                  Leave this empty
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {slot}
              {error ? (
                <p className="lr-err" role="alert">
                  {error === "invalid" ? (
                    ERRORS.invalid
                  ) : (
                    <>
                      {ERRORS[error] ?? "Your request could not be sent. Try again"}, or write to{" "}
                      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                    </>
                  )}
                </p>
              ) : null}
              <button type="submit" className="lp-btn lp-btn-main" disabled={state === "sending"}>
                {state === "sending" ? "Sending…" : "Send my request"}
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
