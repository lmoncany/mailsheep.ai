"use client";

import { formatVolume, PAID_RUNGS, PLAN_NAME } from "@millionsend/core/plans";
import { useState } from "react";

const STEPS = [
  5_000, 10_000, 20_000, 50_000, 75_000, 150_000, 200_000, 350_000, 500_000, 1_000_000, 2_000_000,
  3_500_000, 5_000_000,
];

const money = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;

/**
 * The price list: a slider for monthly volume that marks the cheapest plan
 * covering it, then every plan. Read from the same ladder billing charges.
 */
export function Pricing({ startHref }: { startHref: string }) {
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
            <a className="lp-btn lp-btn-ghost" href={startHref}>
              Choose
            </a>
          </div>
        ))}
      </div>
      <p className="lp-note">
        Every paid plan has the same features. Contacts you store cost nothing. At the monthly
        limit, sending waits for the next month or an upgrade: there is never a surprise bill.
      </p>
    </div>
  );
}
