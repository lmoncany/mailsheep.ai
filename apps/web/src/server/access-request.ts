import { accountEmailFrom, accountMailDeliverable, env, signupOpen } from "@millionsend/config";
import { accountMailCard, type SystemMailMessage } from "@millionsend/core";
import { formatVolume, PAID_RUNGS, PLAN_NAME } from "@millionsend/core/plans";
import { z } from "zod";

/**
 * Who reads access requests, or null when this instance takes none: no
 * landing page to ask from, sign-up open to everyone, nobody named to read
 * them, or no way to send mail.
 */
export function accessRequestRecipient(): string | null {
  if (!env.LANDING_PAGE || signupOpen() || !accountMailDeliverable()) return null;
  return env.ACCESS_REQUEST_EMAIL?.trim() || null;
}

// One line each: the name reaches the subject, and a line break in either
// could dress up as another field of the message.
const line = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").trim())
    .pipe(z.string().min(1).max(max));

export const accessRequestInput = z.object({
  name: line(100),
  email: z.string().trim().toLowerCase().email().max(254),
  product: line(500),
  plan: z.string().refine((key) => PAID_RUNGS.some((rung) => rung.key === key)),
  volume: z.number().int().min(1).max(1_000_000_000),
});
export type AccessRequest = z.infer<typeof accessRequestInput>;

/** The request as an email to whoever reads them; a reply goes to the person who asked. */
export function buildAccessRequestEmail(to: string, request: AccessRequest): SystemMailMessage {
  const rung = PAID_RUNGS.find((r) => r.key === request.plan);
  const plan = rung
    ? `${PLAN_NAME[rung.plan]} ${formatVolume(rung.included)} ($${rung.priceCents / 100} a month)`
    : request.plan;
  return {
    from: accountEmailFrom() ?? "",
    to,
    replyTo: request.email,
    subject: `Access request: ${request.name}`,
    ...accountMailCard({
      heading: "New access request",
      paragraphs: [
        `Name: ${request.name}`,
        `Email: ${request.email}`,
        `Product: ${request.product}`,
        `Plan: ${plan}`,
        `Emails a month: ${request.volume.toLocaleString("en-US")}`,
      ],
      muted: [
        `Sent from the pricing form. Reply to this email to answer ${request.email}; the address is as typed and not verified.`,
      ],
    }),
    kind: "access_request",
  };
}
