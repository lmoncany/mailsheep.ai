import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Db } from "@millionsend/db";
import { schema } from "@millionsend/db";
import { and, asc, eq, gte, isNotNull, isNull, lte, or, sql } from "drizzle-orm";
import { type AcceptEmailDeps, acceptEmail, verifySenderDomain } from "./accept-email.js";
import {
  type FlowAction,
  type FlowNode,
  type FlowTest,
  findNode,
  flowFromSteps,
  nodeAfter,
  parseFlow,
} from "./automation-flow.js";
import { applyMergeFields, type MergeContact } from "./broadcast-content.js";
import { recordContactActivity } from "./contact-activities.js";
import { escapeHtml } from "./html.js";
import { routableAddress } from "./sender-address.js";
import { clearUnsubscribeSuppression } from "./suppressions.js";
import { QUOTA_COLUMNS } from "./team-plan.js";

/**
 * Audience growth: signup forms with confirmed opt-in, and automations (a
 * series of emails a contact gets after signing up). The confirmation email
 * is transactional; every automation email goes out under the automation's
 * topic, so it carries that topic's unsubscribe link and honors opt-outs.
 */

export type GrowthDeps = AcceptEmailDeps & {
  /** Public origin of the dashboard, where the hosted pages live. */
  appBaseUrl: string;
};

export const FORM_LANGUAGES = ["en", "fr", "it", "pt"] as const;
export type FormLanguage = (typeof FORM_LANGUAGES)[number];

export interface FormCopy {
  heading: string;
  emailLabel: string;
  nameLabel: string;
  button: string;
  pendingTitle: string;
  pendingBody: string;
  confirmedTitle: string;
  confirmedBody: string;
  confirmPageTitle: string;
  confirmPageBody: string;
  confirmButton: string;
  expiredTitle: string;
  expiredBody: string;
  invalidEmail: string;
  emailSubject: string;
  emailIntro: string;
  emailIgnore: string;
  unsubscribe: string;
  keepTitle: string;
  keepBody: string;
  cleanupSubject: string;
  cleanupIntro: string;
  cleanupButton: string;
}

const COPY: Record<FormLanguage, FormCopy> = {
  en: {
    heading: "Subscribe to {name}",
    emailLabel: "Email address",
    nameLabel: "First name",
    button: "Subscribe",
    pendingTitle: "Check your inbox",
    pendingBody: "We sent you an email. Click the link in it to confirm your subscription.",
    confirmedTitle: "You're subscribed",
    confirmedBody: "Thanks for confirming. You'll get the next issue.",
    confirmPageTitle: "Confirm your subscription",
    confirmPageBody: "Click the button to subscribe to {name}.",
    confirmButton: "Confirm subscription",
    expiredTitle: "This link has expired",
    expiredBody: "Sign up again to get a new confirmation email.",
    invalidEmail: "Enter a valid email address.",
    emailSubject: "Confirm your subscription to {name}",
    emailIntro: "Click the button below to confirm your subscription to {name}.",
    emailIgnore: "If you didn't sign up, ignore this email: you won't be subscribed.",
    unsubscribe: "Unsubscribe",
    keepTitle: "You're staying subscribed",
    keepBody: "Thanks. You'll keep getting {name}.",
    cleanupSubject: "Do you still want {name}?",
    cleanupIntro:
      "You haven't opened {name} in a while. Click the button to keep getting it. If you don't, we'll stop sending it to you.",
    cleanupButton: "Keep me subscribed",
  },
  fr: {
    heading: "S'abonner à {name}",
    emailLabel: "Adresse e-mail",
    nameLabel: "Prénom",
    button: "S'abonner",
    pendingTitle: "Vérifiez votre boîte mail",
    pendingBody:
      "Nous vous avons envoyé un e-mail. Cliquez sur le lien qu'il contient pour confirmer votre abonnement.",
    confirmedTitle: "Vous êtes abonné",
    confirmedBody: "Merci d'avoir confirmé. Vous recevrez le prochain numéro.",
    confirmPageTitle: "Confirmez votre abonnement",
    confirmPageBody: "Cliquez sur le bouton pour vous abonner à {name}.",
    confirmButton: "Confirmer l'abonnement",
    expiredTitle: "Ce lien a expiré",
    expiredBody: "Inscrivez-vous à nouveau pour recevoir un nouvel e-mail de confirmation.",
    invalidEmail: "Saisissez une adresse e-mail valide.",
    emailSubject: "Confirmez votre abonnement à {name}",
    emailIntro: "Cliquez sur le bouton ci-dessous pour confirmer votre abonnement à {name}.",
    emailIgnore: "Si vous ne vous êtes pas inscrit, ignorez cet e-mail : vous ne serez pas abonné.",
    unsubscribe: "Se désabonner",
    keepTitle: "Vous restez abonné",
    keepBody: "Merci. Vous continuerez à recevoir {name}.",
    cleanupSubject: "Voulez-vous toujours recevoir {name} ?",
    cleanupIntro:
      "Vous n'avez pas ouvert {name} depuis un moment. Cliquez sur le bouton pour continuer à le recevoir. Sinon, nous arrêterons de vous l'envoyer.",
    cleanupButton: "Rester abonné",
  },
  it: {
    heading: "Iscriviti a {name}",
    emailLabel: "Indirizzo email",
    nameLabel: "Nome",
    button: "Iscriviti",
    pendingTitle: "Controlla la tua casella di posta",
    pendingBody:
      "Ti abbiamo inviato un'email. Clicca sul link al suo interno per confermare l'iscrizione.",
    confirmedTitle: "Iscrizione confermata",
    confirmedBody: "Grazie per la conferma. Riceverai il prossimo numero.",
    confirmPageTitle: "Conferma la tua iscrizione",
    confirmPageBody: "Clicca sul pulsante per iscriverti a {name}.",
    confirmButton: "Conferma l'iscrizione",
    expiredTitle: "Questo link è scaduto",
    expiredBody: "Iscriviti di nuovo per ricevere una nuova email di conferma.",
    invalidEmail: "Inserisci un indirizzo email valido.",
    emailSubject: "Conferma la tua iscrizione a {name}",
    emailIntro: "Clicca sul pulsante qui sotto per confermare la tua iscrizione a {name}.",
    emailIgnore: "Se non ti sei iscritto, ignora questa email: non verrai iscritto.",
    unsubscribe: "Annulla l'iscrizione",
    keepTitle: "Resti iscritto",
    keepBody: "Grazie. Continuerai a ricevere {name}.",
    cleanupSubject: "Vuoi ancora ricevere {name}?",
    cleanupIntro:
      "Non apri {name} da un po'. Clicca sul pulsante per continuare a riceverlo. Altrimenti smetteremo di inviartelo.",
    cleanupButton: "Resta iscritto",
  },
  pt: {
    heading: "Assine {name}",
    emailLabel: "Endereço de e-mail",
    nameLabel: "Nome",
    button: "Assinar",
    pendingTitle: "Verifique sua caixa de entrada",
    pendingBody: "Enviamos um e-mail para você. Clique no link para confirmar sua assinatura.",
    confirmedTitle: "Assinatura confirmada",
    confirmedBody: "Obrigado por confirmar. Você receberá a próxima edição.",
    confirmPageTitle: "Confirme sua assinatura",
    confirmPageBody: "Clique no botão para assinar {name}.",
    confirmButton: "Confirmar assinatura",
    expiredTitle: "Este link expirou",
    expiredBody: "Inscreva-se novamente para receber um novo e-mail de confirmação.",
    invalidEmail: "Digite um endereço de e-mail válido.",
    emailSubject: "Confirme sua assinatura de {name}",
    emailIntro: "Clique no botão abaixo para confirmar sua assinatura de {name}.",
    emailIgnore: "Se você não se inscreveu, ignore este e-mail: você não será inscrito.",
    unsubscribe: "Cancelar assinatura",
    keepTitle: "Você continua inscrito",
    keepBody: "Obrigado. Você continuará recebendo {name}.",
    cleanupSubject: "Você ainda quer receber {name}?",
    cleanupIntro:
      "Você não abre {name} há algum tempo. Clique no botão para continuar recebendo. Caso contrário, vamos parar de enviar.",
    cleanupButton: "Continuar inscrito",
  },
};

/** The public strings of a form in its language, with {name} filled in. */
export function formCopy(language: string, name: string): FormCopy {
  const base =
    COPY[
      (FORM_LANGUAGES as readonly string[]).includes(language) ? (language as FormLanguage) : "en"
    ];
  return Object.fromEntries(
    Object.entries(base).map(([key, value]) => [key, value.replaceAll("{name}", name)]),
  ) as unknown as FormCopy;
}

/** How long a confirmation link works. */
export const SIGNUP_CONFIRM_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** The confirmation email goes out again only after this long. */
export const SIGNUP_RESEND_AFTER_MS = 2 * 60 * 1000;
/** Confirmation emails one form sends in an hour, at most. */
export const SIGNUPS_PER_FORM_PER_HOUR = 300;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** A simple email with one button, for confirmation and cleanup emails. */
export function actionEmail(input: {
  title: string;
  intro: string;
  button: string;
  url: string;
  footer: string;
}): { html: string; text: string } {
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;padding:32px"><tr><td><h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${escapeHtml(input.title)}</h1><p style="margin:0 0 24px;font-size:15px;line-height:1.6">${escapeHtml(input.intro)}</p><p style="margin:0 0 24px"><a href="${escapeHtml(input.url)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 20px;border-radius:8px">${escapeHtml(input.button)}</a></p><p style="margin:0;font-size:13px;line-height:1.6;color:#6b6b6b">${escapeHtml(input.footer)}</p></td></tr></table></td></tr></table></body></html>`;
  const text = `${input.title}\n\n${input.intro}\n\n${input.button}: ${input.url}\n\n${input.footer}\n`;
  return { html, text };
}

type SendResult = { ok: true; id: string } | { ok: false; reason: string };

/** Sends one email as the team through the accept pipeline every send uses. */
export async function sendTeamEmail(
  deps: AcceptEmailDeps,
  teamId: string,
  mail: {
    from: string;
    to: string;
    subject: string;
    html: string;
    text?: string | undefined;
    topicId?: string | undefined;
  },
): Promise<SendResult> {
  const sender = await verifySenderDomain(deps.db, teamId, mail.from);
  if (!sender.ok) return { ok: false, reason: sender.reason };
  const [billing] = await deps.db
    .select(QUOTA_COLUMNS)
    .from(schema.teams)
    .where(eq(schema.teams.id, teamId));
  if (!billing) return { ok: false, reason: "team_not_found" };
  const result = await acceptEmail(
    deps,
    { teamId, billing, apiKeyId: null },
    {
      from: mail.from,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      domainId: sender.domainId,
      topicId: mail.topicId,
    },
    { actor: { kind: "system" } },
  );
  return result.ok ? { ok: true, id: result.id } : { ok: false, reason: result.reason };
}

export type SignupOutcome =
  | { status: "pending" }
  | { status: "confirmed" }
  | { status: "invalid_email" }
  | { status: "not_found" }
  | { status: "unavailable"; reason: string };

/**
 * A signup through a form. With confirmed opt-in the address becomes a
 * contact only once its owner clicks the emailed link; without it, at once.
 * A repeat signup answers like the first, so the form never tells a stranger
 * whether an address is on the list.
 */
export async function submitSignup(
  deps: GrowthDeps,
  formId: string,
  input: { email: string; firstName?: string | undefined },
  now: Date = new Date(),
): Promise<SignupOutcome> {
  const f = schema.signupForms;
  const [form] = await deps.db
    .select({
      id: f.id,
      teamId: f.teamId,
      name: f.name,
      from: f.from,
      doubleOptIn: f.doubleOptIn,
      language: f.language,
      teamName: schema.teams.name,
    })
    .from(f)
    .innerJoin(schema.teams, eq(schema.teams.id, f.teamId))
    .where(eq(f.id, formId))
    .limit(1);
  if (!form) return { status: "not_found" };
  const parsed = routableAddress(input.email);
  if (!parsed?.domain.includes(".")) return { status: "invalid_email" };
  const email = parsed.address.toLowerCase();
  const firstName = input.firstName?.trim().slice(0, 100) || null;

  const token = randomBytes(24).toString("base64url");
  const p = schema.signupPending;
  const [existing] = await deps.db
    .select({ id: p.id, sentAt: p.sentAt, confirmedAt: p.confirmedAt })
    .from(p)
    .where(and(eq(p.formId, form.id), sql`lower(${p.email}) = ${email}`))
    .limit(1);

  if (!form.doubleOptIn) {
    const id = await upsertPending(deps.db, existing?.id, {
      teamId: form.teamId,
      formId: form.id,
      email,
      firstName,
      tokenHash: hashToken(token),
      sentAt: null,
      createdAt: now,
    });
    await confirmPending(deps.db, id, now);
    return { status: "confirmed" };
  }

  // A form takes a bounded number of new confirmations an hour, so a script
  // feeding it strangers' addresses can't use it to flood their inboxes.
  const [recent] = await deps.db
    .select({ n: sql<number>`count(*)::int` })
    .from(p)
    .where(and(eq(p.formId, form.id), gte(p.sentAt, new Date(now.getTime() - 60 * 60 * 1000))));
  if ((recent?.n ?? 0) >= SIGNUPS_PER_FORM_PER_HOUR) {
    return { status: "unavailable", reason: "too_many_signups" };
  }

  // A repeat within the pacing window sends nothing more: a script pressing
  // the button can't turn the form into a mail cannon.
  if (existing?.sentAt && now.getTime() - existing.sentAt.getTime() < SIGNUP_RESEND_AFTER_MS) {
    return { status: "pending" };
  }
  await upsertPending(deps.db, existing?.id, {
    teamId: form.teamId,
    formId: form.id,
    email,
    firstName,
    tokenHash: hashToken(token),
    sentAt: now,
    createdAt: now,
  });

  const copy = formCopy(form.language, form.name);
  const url = `${deps.appBaseUrl.replace(/\/$/, "")}/f/confirm/${token}`;
  const body = actionEmail({
    title: copy.confirmPageTitle,
    intro: copy.emailIntro,
    button: copy.confirmButton,
    url,
    footer: copy.emailIgnore,
  });
  const sent = await sendTeamEmail(deps, form.teamId, {
    from: form.from,
    to: email,
    subject: copy.emailSubject,
    ...body,
  });
  // A suppressed address (it bounced or complained before) gets no email and
  // the same answer: saying so would tell a stranger about the list.
  if (!sent.ok && sent.reason !== "all_suppressed") {
    return { status: "unavailable", reason: sent.reason };
  }
  return { status: "pending" };
}

/** One pending row per form and address: a repeat signup replaces its token. */
async function upsertPending(
  db: Db,
  existingId: string | undefined,
  values: {
    teamId: string;
    formId: string;
    email: string;
    firstName: string | null;
    tokenHash: string;
    sentAt: Date | null;
    createdAt: Date;
  },
): Promise<string> {
  const p = schema.signupPending;
  const refresh = {
    firstName: values.firstName,
    tokenHash: values.tokenHash,
    sentAt: values.sentAt,
    createdAt: values.createdAt,
    confirmedAt: null,
  };
  if (existingId) {
    await db.update(p).set(refresh).where(eq(p.id, existingId));
    return existingId;
  }
  const [row] = await db.insert(p).values(values).onConflictDoNothing().returning({ id: p.id });
  if (row) return row.id;
  // Lost a race with the same address: take over the row the other request made.
  const [raced] = await db
    .update(p)
    .set(refresh)
    .where(and(eq(p.formId, values.formId), sql`lower(${p.email}) = ${values.email}`))
    .returning({ id: p.id });
  if (!raced) throw new Error("pending signup upsert found no row");
  return raced.id;
}

/** The pending signup a confirmation link points at, while the link works. */
export async function findPendingSignup(
  db: Db,
  token: string,
  now: Date = new Date(),
): Promise<{
  id: string;
  formId: string;
  formName: string;
  language: string;
  redirectUrl: string | null;
  confirmed: boolean;
} | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const p = schema.signupPending;
  const f = schema.signupForms;
  const [row] = await db
    .select({
      id: p.id,
      formId: p.formId,
      formName: f.name,
      language: f.language,
      redirectUrl: f.redirectUrl,
      createdAt: p.createdAt,
      confirmedAt: p.confirmedAt,
    })
    .from(p)
    .innerJoin(f, eq(f.id, p.formId))
    .where(eq(p.tokenHash, hashToken(token)))
    .limit(1);
  if (!row) return null;
  if (!row.confirmedAt && now.getTime() - row.createdAt.getTime() > SIGNUP_CONFIRM_TTL_MS) {
    return null;
  }
  return {
    id: row.id,
    formId: row.formId,
    formName: row.formName,
    language: row.language,
    redirectUrl: row.redirectUrl,
    confirmed: row.confirmedAt !== null,
  };
}

/** The click on a confirmation link: the signup becomes a subscribed contact. */
export async function confirmSignup(
  db: Db,
  token: string,
  now: Date = new Date(),
): Promise<{ formId: string; redirectUrl: string | null } | null> {
  const pending = await findPendingSignup(db, token, now);
  if (!pending) return null;
  if (!pending.confirmed) await confirmPending(db, pending.id, now);
  return { formId: pending.formId, redirectUrl: pending.redirectUrl };
}

async function confirmPending(db: Db, pendingId: string, now: Date): Promise<void> {
  const p = schema.signupPending;
  const f = schema.signupForms;
  const [row] = await db
    .update(p)
    .set({ confirmedAt: now })
    .where(and(eq(p.id, pendingId), isNull(p.confirmedAt)))
    .returning({ teamId: p.teamId, formId: p.formId, email: p.email, firstName: p.firstName });
  if (!row) return;
  const [form] = await db
    .select({ topicId: f.topicId, name: f.name })
    .from(f)
    .where(eq(f.id, row.formId));

  const c = schema.contacts;
  const [created] = await db
    .insert(c)
    .values({
      teamId: row.teamId,
      email: row.email,
      firstName: row.firstName,
      properties: { source: "form", form: form?.name ?? "", signed_up_at: now.toISOString() },
      lastEngagedAt: now,
    })
    .onConflictDoNothing()
    .returning({ id: c.id });
  let contactId = created?.id;
  if (created) {
    await recordContactActivity(db, {
      teamId: row.teamId,
      contactId: created.id,
      type: "contact_created",
    });
  } else {
    const [existing] = await db
      .select({ id: c.id, unsubscribed: c.unsubscribed })
      .from(c)
      .where(and(eq(c.teamId, row.teamId), sql`lower(${c.email}) = ${row.email.toLowerCase()}`))
      .limit(1);
    contactId = existing?.id;
    if (existing) {
      // Signing up again is a sign of life, and an explicit wish to be back on the list.
      await db
        .update(c)
        .set({
          unsubscribed: false,
          unsubscribedAt: null,
          lastEngagedAt: now,
          cleanupAskedAt: null,
          updatedAt: now,
          ...(row.firstName ? { firstName: row.firstName } : {}),
        })
        .where(eq(c.id, existing.id));
      if (existing.unsubscribed) {
        await clearUnsubscribeSuppression(db, row.teamId, row.email);
        await recordContactActivity(db, {
          teamId: row.teamId,
          contactId: existing.id,
          type: "resubscribed",
        });
      }
    }
  }
  if (!contactId) return;
  if (form?.topicId) {
    const s = schema.contactTopicSubscriptions;
    await db
      .insert(s)
      .values({ contactId, topicId: form.topicId, subscribed: true })
      .onConflictDoUpdate({
        target: [s.contactId, s.topicId],
        set: { subscribed: true, updatedAt: now },
      });
  }
  await enrollInAutomations(db, { teamId: row.teamId, contactId, formId: row.formId }, now);
}

/** Starts every live automation the signup enters; one run per contact and automation, ever. */
export async function enrollInAutomations(
  db: Db,
  signup: { teamId: string; contactId: string; formId: string },
  now: Date = new Date(),
): Promise<number> {
  const a = schema.automations;
  const live = await db
    .select({ id: a.id })
    .from(a)
    .where(
      and(
        eq(a.teamId, signup.teamId),
        eq(a.status, "active"),
        or(isNull(a.formId), eq(a.formId, signup.formId)),
      ),
    );
  if (live.length === 0) return 0;
  const rows = await db
    .insert(schema.automationRuns)
    .values(
      live.map((automation) => ({
        automationId: automation.id,
        teamId: signup.teamId,
        contactId: signup.contactId,
        nextRunAt: now,
      })),
    )
    .onConflictDoNothing()
    .returning({ id: schema.automationRuns.id });
  return rows.length;
}

/** Adds the unsubscribe link an automation email must carry when its template has none. */
export function withUnsubscribeFooter(html: string, label: string): string {
  if (/\{\{\{\s*UNSUBSCRIBE_URL\s*\}\}\}/.test(html)) return html;
  const footer = `<p style="margin:24px 0 0;font-size:12px;color:#888888;text-align:center"><a href="{{{UNSUBSCRIBE_URL}}}" style="color:#888888">${escapeHtml(label)}</a></p>`;
  const close = html.search(/<\/body\s*>/i);
  return close === -1 ? html + footer : html.slice(0, close) + footer + html.slice(close);
}

/**
 * Merge fields for an email the send worker finishes: the unsubscribe tokens
 * must survive to the worker, which swaps them for the recipient's own link.
 */
export function mergeKeepingUnsubscribe(
  content: string,
  contact: MergeContact,
  opts: { html: boolean },
): string {
  const mark = "\u0000UNSUB\u0000";
  const held = content.replace(/\{\{\{\s*(?:RESEND_)?UNSUBSCRIBE_URL\s*\}\}\}/g, mark);
  return applyMergeFields(held, contact, opts).replaceAll(mark, "{{{UNSUBSCRIBE_URL}}}");
}

const RETRY_AFTER_MS = 10 * 60 * 1000;

/**
 * Moves every due automation run one step forward: an email step sends its
 * template to the contact, a wait step sets when the next one runs. At most
 * one email a run a tick, so a series without waits still paces itself.
 */
export async function runDueAutomations(
  deps: AcceptEmailDeps,
  opts: { now?: Date; limit?: number } = {},
): Promise<{ processed: number; sent: number; finished: number; stopped: number }> {
  const now = opts.now ?? new Date();
  const r = schema.automationRuns;
  const due = await deps.db
    .select({
      id: r.id,
      automationId: r.automationId,
      teamId: r.teamId,
      contactId: r.contactId,
      position: r.position,
      nodeId: r.nodeId,
      lastEmailId: r.lastEmailId,
    })
    .from(r)
    .where(and(eq(r.status, "active"), lte(r.nextRunAt, now)))
    .orderBy(asc(r.nextRunAt))
    .limit(opts.limit ?? 200);
  const tally = { processed: 0, sent: 0, finished: 0, stopped: 0 };
  for (const run of due) {
    tally.processed += 1;
    try {
      const outcome = await advanceRun(deps, run, now);
      if (outcome === "sent") tally.sent += 1;
      else if (outcome === "finished") tally.finished += 1;
      else if (outcome === "stopped") tally.stopped += 1;
    } catch (err) {
      // Ids and the error name only: a message can quote the recipient.
      console.error(
        `automations.run: run ${run.id} failed (${err instanceof Error ? err.name : "error"})`,
      );
      await deps.db
        .update(r)
        .set({
          nextRunAt: new Date(now.getTime() + RETRY_AFTER_MS),
          lastError: "error",
          updatedAt: now,
        })
        .where(eq(r.id, run.id));
    }
  }
  return tally;
}

/** The flow an automation runs: its saved tree, or the steps of one saved before the builder. */
export async function loadFlow(
  db: Db,
  automation: { id: string; flow: unknown },
): Promise<FlowNode[]> {
  if (automation.flow != null) return parseFlow(automation.flow);
  const st = schema.automationSteps;
  const steps = await db
    .select({
      position: st.position,
      kind: st.kind,
      templateId: st.templateId,
      subject: st.subject,
      waitMinutes: st.waitMinutes,
    })
    .from(st)
    .where(eq(st.automationId, automation.id))
    .orderBy(asc(st.position));
  return flowFromSteps(steps);
}

interface RunRow {
  id: string;
  automationId: string;
  teamId: string;
  contactId: string;
  position: number;
  nodeId: string | null;
  lastEmailId: string | null;
}

async function testPasses(
  db: Db,
  run: RunRow,
  test: FlowTest,
  contact: { properties: Record<string, string> },
): Promise<boolean> {
  if (test.type === "opened_last_email" || test.type === "clicked_last_email") {
    if (!run.lastEmailId) return false;
    const e = schema.emails;
    const [email] = await db
      .select({ status: e.latestStatus })
      .from(e)
      .where(and(eq(e.id, run.lastEmailId), eq(e.teamId, run.teamId)));
    if (!email) return false;
    // A click proves the email was opened, tracking pixel or not.
    return test.type === "clicked_last_email"
      ? email.status === "clicked"
      : email.status === "opened" || email.status === "clicked";
  }
  if (test.type === "subscribed_to_topic") {
    const s = schema.contactTopicSubscriptions;
    const [sub] = await db
      .select({ subscribed: s.subscribed })
      .from(s)
      .where(and(eq(s.contactId, run.contactId), eq(s.topicId, test.topicId)));
    return sub?.subscribed === true;
  }
  const actual = (contact.properties[test.key] ?? "").trim().toLowerCase();
  const wanted = test.value.trim().toLowerCase();
  return wanted === "" ? actual !== "" : actual === wanted;
}

async function applyAction(db: Db, run: RunRow, action: FlowAction, now: Date): Promise<void> {
  if (action.type === "set_property") {
    const c = schema.contacts;
    const key = action.key.trim().slice(0, 64);
    if (!key) return;
    await db
      .update(c)
      .set({
        properties: sql`${c.properties} || ${JSON.stringify({ [key]: action.value.slice(0, 500) })}::jsonb`,
        updatedAt: now,
      })
      .where(and(eq(c.id, run.contactId), eq(c.teamId, run.teamId)));
    return;
  }
  // The topic must still be the team's own: a flow outlives the topics it names.
  const [topic] = await db
    .select({ id: schema.topics.id })
    .from(schema.topics)
    .where(and(eq(schema.topics.id, action.topicId), eq(schema.topics.teamId, run.teamId)));
  if (!topic) return;
  const s = schema.contactTopicSubscriptions;
  const subscribed = action.type === "subscribe_topic";
  await db
    .insert(s)
    .values({ contactId: run.contactId, topicId: topic.id, subscribed })
    .onConflictDoUpdate({ target: [s.contactId, s.topicId], set: { subscribed, updatedAt: now } });
}

/** Steps without a wait or an email a run may take in one go, so a flow of only those can't spin. */
const MAX_INSTANT_STEPS = 20;

async function advanceRun(
  deps: AcceptEmailDeps,
  run: RunRow,
  now: Date,
): Promise<"sent" | "waiting" | "finished" | "stopped" | "held"> {
  const r = schema.automationRuns;
  const a = schema.automations;
  const settle = async (status: "done" | "stopped", lastError: string | null) => {
    await deps.db.update(r).set({ status, lastError, updatedAt: now }).where(eq(r.id, run.id));
    return status === "done" ? ("finished" as const) : ("stopped" as const);
  };
  const hold = async (reason: string | null) => {
    await deps.db
      .update(r)
      .set({
        nextRunAt: new Date(now.getTime() + RETRY_AFTER_MS),
        lastError: reason,
        updatedAt: now,
      })
      .where(eq(r.id, run.id));
    return "held" as const;
  };
  const [automation] = await deps.db
    .select({
      id: a.id,
      status: a.status,
      topicId: a.topicId,
      from: a.from,
      flow: a.flow,
      language: schema.signupForms.language,
    })
    .from(a)
    .leftJoin(schema.signupForms, eq(schema.signupForms.id, a.formId))
    .where(eq(a.id, run.automationId));
  if (!automation) return settle("stopped", "automation_deleted");
  // A paused automation keeps its runs where they are; they go on when it is live again.
  if (automation.status !== "active") return hold("paused");
  if (!automation.topicId) return settle("stopped", "no_topic");

  const flow = await loadFlow(deps.db, automation);
  // A run started before the builder knows its place by position.
  let node: FlowNode | null =
    run.nodeId === null ? (flow[run.position] ?? null) : findNode(flow, run.nodeId);
  if (run.nodeId !== null && !node) return settle("stopped", "step_removed");

  const c = schema.contacts;
  const loadContact = async () => {
    const [row] = await deps.db
      .select({
        email: c.email,
        firstName: c.firstName,
        lastName: c.lastName,
        properties: c.properties,
        unsubscribed: c.unsubscribed,
      })
      .from(c)
      .where(eq(c.id, run.contactId));
    return row ?? null;
  };

  for (let taken = 0; taken < MAX_INSTANT_STEPS; taken += 1) {
    if (!node) return settle("done", null);
    const contact = await loadContact();
    if (!contact || contact.unsubscribed) return settle("stopped", "unsubscribed");

    if (node.kind === "wait") {
      const next = nodeAfter(flow, node.id);
      if (!next) return settle("done", null);
      await deps.db
        .update(r)
        .set({
          nodeId: next.id,
          nextRunAt: new Date(now.getTime() + Math.max(0, node.minutes) * 60_000),
          updatedAt: now,
        })
        .where(eq(r.id, run.id));
      return "waiting";
    }

    if (node.kind === "condition") {
      const branch = (await testPasses(deps.db, run, node.test, contact)) ? node.yes : node.no;
      node = branch[0] ?? null;
      continue;
    }

    if (node.kind === "action") {
      await applyAction(deps.db, run, node.action, now);
      node = nodeAfter(flow, node.id);
      continue;
    }

    const tpl = schema.templates;
    const [template] = await deps.db
      .select({ subject: tpl.subject, html: tpl.html, text: tpl.text })
      .from(tpl)
      .where(and(eq(tpl.id, node.templateId), eq(tpl.teamId, run.teamId)));
    if (!template) return settle("stopped", "no_template");
    const copy = formCopy(automation.language ?? "en", "");
    const subject = applyMergeFields(node.subject || template.subject || "", contact, {
      html: false,
    });
    const sent = await sendTeamEmail(deps, run.teamId, {
      from: automation.from,
      to: contact.email,
      subject: subject || "(no subject)",
      html: mergeKeepingUnsubscribe(
        withUnsubscribeFooter(template.html, copy.unsubscribe),
        contact,
        { html: true },
      ),
      text: template.text
        ? mergeKeepingUnsubscribe(template.text, contact, { html: false })
        : undefined,
      topicId: automation.topicId,
    });
    if (!sent.ok) {
      // Opted out of the topic, bounced or complained: the series ends for them.
      if (sent.reason === "all_suppressed") return settle("stopped", "suppressed");
      // Anything else (an unverified sender, a held team) may be fixed: try again later,
      // from this same email.
      await deps.db.update(r).set({ nodeId: node.id }).where(eq(r.id, run.id));
      return hold(sent.reason);
    }
    const next = nodeAfter(flow, node.id);
    await deps.db
      .update(r)
      .set({
        nodeId: next?.id ?? node.id,
        position: run.position + 1,
        lastEmailId: sent.id,
        emailsSent: sql`${r.emailsSent} + 1`,
        nextRunAt: now,
        lastError: null,
        updatedAt: now,
        ...(next ? {} : { status: "done" as const }),
      })
      .where(eq(r.id, run.id));
    return "sent";
  }
  // Only conditions and actions so far: carry on from here at the next tick.
  if (!node) return settle("done", null);
  await deps.db.update(r).set({ nodeId: node.id, updatedAt: now }).where(eq(r.id, run.id));
  return "waiting";
}

/** A link that keeps a contact on the list: their id, signed. */
export function makeKeepToken(contactId: string, secretKey: Buffer): string {
  const mac = createHmac("sha256", secretKey).update(`keep.${contactId}`).digest("base64url");
  return `${contactId}.${mac}`;
}

export function verifyKeepToken(token: string, secretKey: Buffer): string | null {
  const dot = token.indexOf(".");
  if (dot !== 36) return null;
  const contactId = token.slice(0, dot);
  if (!/^[0-9a-f-]{36}$/.test(contactId)) return null;
  const given = Buffer.from(token, "utf8");
  const expected = Buffer.from(makeKeepToken(contactId, secretKey), "utf8");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return contactId;
}

/** The click on a keep-me link: the contact counts as engaged again. */
export async function keepSubscribed(
  db: Db,
  contactId: string,
  now: Date = new Date(),
): Promise<{ teamId: string } | null> {
  const c = schema.contacts;
  const [row] = await db
    .update(c)
    .set({ lastEngagedAt: now, cleanupAskedAt: null, updatedAt: now })
    .where(eq(c.id, contactId))
    .returning({ teamId: c.teamId });
  return row ?? null;
}

/** Days a contact has to answer the "still want this?" email. */
export const CLEANUP_GRACE_DAYS = 14;
const CLEANUP_ASKS_PER_TEAM = 200;

/**
 * List cleanup, for teams that turned it on: a subscriber who opened or
 * clicked nothing for the set number of days gets one email asking whether
 * they still want the newsletter; no click within the grace period and they
 * are unsubscribed. Opens and clicks are the only signs of life, so the
 * dashboard only offers this with tracking on.
 */
export async function runListCleanup(
  deps: GrowthDeps & { keepSecretKey: Buffer },
  opts: { now?: Date } = {},
): Promise<{ asked: number; removed: number }> {
  const now = opts.now ?? new Date();
  const site = schema.newsletterSites;
  const f = schema.signupForms;
  const c = schema.contacts;
  const settings = await deps.db
    .select({
      teamId: site.teamId,
      days: site.cleanupAfterDays,
      title: site.title,
      from: f.from,
      language: f.language,
    })
    .from(site)
    .innerJoin(f, eq(f.id, site.formId))
    .where(isNotNull(site.cleanupAfterDays));
  const tally = { asked: 0, removed: 0 };
  for (const team of settings) {
    const days = Math.max(30, team.days ?? 0);
    const graceEnd = new Date(now.getTime() - CLEANUP_GRACE_DAYS * 86_400_000);
    const removed = await deps.db
      .update(c)
      .set({ unsubscribed: true, unsubscribedAt: now, updatedAt: now })
      .where(
        and(
          eq(c.teamId, team.teamId),
          eq(c.unsubscribed, false),
          lte(c.cleanupAskedAt, graceEnd),
          or(isNull(c.lastEngagedAt), sql`${c.lastEngagedAt} < ${c.cleanupAskedAt}`),
        ),
      )
      .returning({ id: c.id });
    tally.removed += removed.length;
    if (removed.length > 0) {
      await recordContactActivity(
        deps.db,
        removed.map((row) => ({
          teamId: team.teamId,
          contactId: row.id,
          type: "unsubscribed" as const,
        })),
      );
    }

    const quietSince = new Date(now.getTime() - days * 86_400_000);
    const quiet = await deps.db
      .select({ id: c.id, email: c.email })
      .from(c)
      .where(
        and(
          eq(c.teamId, team.teamId),
          eq(c.unsubscribed, false),
          isNull(c.cleanupAskedAt),
          lte(c.createdAt, quietSince),
          or(isNull(c.lastEngagedAt), lte(c.lastEngagedAt, quietSince)),
        ),
      )
      .orderBy(asc(c.createdAt))
      .limit(CLEANUP_ASKS_PER_TEAM);
    const copy = formCopy(team.language, team.title);
    for (const contact of quiet) {
      const url = `${deps.appBaseUrl.replace(/\/$/, "")}/f/keep/${makeKeepToken(contact.id, deps.keepSecretKey)}`;
      const sent = await sendTeamEmail(deps, team.teamId, {
        from: team.from,
        to: contact.email,
        subject: copy.cleanupSubject,
        ...actionEmail({
          title: copy.cleanupSubject,
          intro: copy.cleanupIntro,
          button: copy.cleanupButton,
          url,
          footer: "",
        }),
      });
      // A sender that can't send stops the whole team's batch: every next one would fail too.
      if (!sent.ok && sent.reason !== "all_suppressed") break;
      await deps.db.update(c).set({ cleanupAskedAt: now }).where(eq(c.id, contact.id));
      if (sent.ok) tally.asked += 1;
    }
  }
  return tally;
}
