"use client";

import { formatVolume, PAID_RUNGS, PLAN_NAME } from "@millionsend/core/plans";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { formatUsd } from "@/lib/format";
import { type AccessChoice, RequestAccess } from "./request-access";

const STEPS = [
  5_000, 10_000, 20_000, 50_000, 75_000, 150_000, 200_000, 350_000, 500_000, 1_000_000, 2_000_000,
  3_500_000, 5_000_000,
];

/**
 * The price list: a slider for monthly volume that marks the cheapest plan
 * covering it, then every plan. Read from the same ladder billing charges.
 */
export function Pricing({
  startHref,
  accessRequests,
}: {
  startHref: string;
  /** Set while sign-up is closed and requests are taken: the plan buttons open the form. */
  accessRequests: { turnstileSiteKey: string | null } | null;
}) {
  const t = useTranslations("landing.pricing");
  // The page is English for every other language, its numbers too.
  const locale = useLocale() === "fr" ? "fr" : "en-US";
  const money = (cents: number) => formatUsd(cents, locale);
  const b = (chunks: ReactNode) => <strong>{chunks}</strong>;
  const [choice, setChoice] = useState<AccessChoice | null>(null);
  const [step, setStep] = useState(2);
  const volume = STEPS[step] ?? 20_000;
  const fit =
    PAID_RUNGS.find((rung) => rung.included >= volume) ?? PAID_RUNGS[PAID_RUNGS.length - 1];
  return (
    <div>
      <div className="lp-calc">
        <label htmlFor="lp-volume">
          {t.rich("slider", { b, volume: volume.toLocaleString(locale) })}
        </label>
        <input
          id="lp-volume"
          type="range"
          min={0}
          max={STEPS.length - 1}
          step={1}
          value={step}
          onChange={(event) => setStep(Number(event.target.value))}
        />
        <p>
          {fit
            ? t.rich("fit", {
                b,
                plan: `${PLAN_NAME[fit.plan]} ${formatVolume(fit.included)}`,
                price: money(fit.priceCents),
                perThousand: money(Math.round((fit.priceCents / fit.included) * 1000)),
              })
            : null}
        </p>
      </div>
      <div className="lp-plans">
        {PAID_RUNGS.map((rung) => (
          <div key={rung.key} className={`lp-plan${rung.key === fit?.key ? " lp-plan-fit" : ""}`}>
            <div className="lp-plan-name">
              {PLAN_NAME[rung.plan]} {formatVolume(rung.included)}
            </div>
            <div className="lp-plan-price">
              {money(rung.priceCents)}
              <span> {t("perMonth")}</span>
            </div>
            <div className="lp-plan-volume">
              {t("volume", { volume: rung.included.toLocaleString(locale) })}
            </div>
            {accessRequests ? (
              <button
                type="button"
                className="lp-btn lp-btn-ghost"
                aria-haspopup="dialog"
                aria-label={t("requestLabel", {
                  plan: `${PLAN_NAME[rung.plan]} ${formatVolume(rung.included)}`,
                })}
                onClick={() =>
                  // The slider's volume when it is what picked this plan, else the plan's own.
                  setChoice({
                    plan: rung.key,
                    volume: rung.key === fit?.key ? volume : rung.included,
                  })
                }
              >
                {t("request")}
              </button>
            ) : (
              <a className="lp-btn lp-btn-ghost" href={startHref}>
                {t("choose")}
              </a>
            )}
          </div>
        ))}
      </div>
      {accessRequests ? <p className="lp-note">{t("byRequest")}</p> : null}
      <p className="lp-note">{t("note")}</p>
      {accessRequests && choice ? (
        <RequestAccess
          choice={choice}
          turnstileSiteKey={accessRequests.turnstileSiteKey}
          onClose={() => setChoice(null)}
        />
      ) : null}
    </div>
  );
}
