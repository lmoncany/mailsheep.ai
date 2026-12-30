"use client";

import { formatVolume, PAID_RUNGS, PLAN_NAME } from "@millionsend/core/plans";
import { useState } from "react";
import { type AccessChoice, RequestAccess } from "./request-access";

const STEPS = [
  5_000, 10_000, 20_000, 50_000, 75_000, 150_000, 200_000, 350_000, 500_000, 1_000_000, 2_000_000,
  3_500_000, 5_000_000,
];

const money = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;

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
  const [choice, setChoice] = useState<AccessChoice | null>(null);
  const [step, setStep] = useState(2);
  const volume = STEPS[step] ?? 20_000;
  const fit =
    PAID_RUNGS.find((rung) => rung.included >= volume) ?? PAID_RUNGS[PAID_RUNGS.length - 1];
  return (
    <div>
      <div className="lp-calc">
        <label htmlFor="lp-volume">
          I send about <strong>{volume.toLocaleString("en-US")}</strong> emails a month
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
          {fit ? (
            <>
              That fits{" "}
              <strong>
                {PLAN_NAME[fit.plan]} {formatVolume(fit.included)}
              </strong>{" "}
              at <strong>{money(fit.priceCents)} a month</strong>, about{" "}
              {money(Math.round((fit.priceCents / fit.included) * 1000))} per 1,000 emails.
            </>
          ) : null}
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
              <span> / month</span>
            </div>
            <div className="lp-plan-volume">
              {rung.included.toLocaleString("en-US")} emails a month
            </div>
            {accessRequests ? (
              <button
                type="button"
                className="lp-btn lp-btn-ghost"
                aria-haspopup="dialog"
                aria-label={`Request access to ${PLAN_NAME[rung.plan]} ${formatVolume(rung.included)}`}
                onClick={() =>
                  // The slider's volume when it is what picked this plan, else the plan's own.
                  setChoice({
                    plan: rung.key,
                    volume: rung.key === fit?.key ? volume : rung.included,
                  })
                }
              >
                Request access
              </button>
            ) : (
              <a className="lp-btn lp-btn-ghost" href={startHref}>
                Choose
              </a>
            )}
          </div>
        ))}
      </div>
      {accessRequests ? (
        <p className="lp-note">
          🐑 New accounts are opened by request for now. Pick a plan, tell us what you are building,
          and you get an answer by email.
        </p>
      ) : null}
      <p className="lp-note">
        Every paid plan has the same features. Contacts you store cost nothing. At the monthly
        limit, sending waits for the next month or an upgrade: there is never a surprise bill.
      </p>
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
