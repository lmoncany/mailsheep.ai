<p align="center">
  <img src="apps/web/public/logo/mailsheep-banner.svg" alt="Mailsheep" width="560">
</p>

<p align="center">
  <b>Inboxes, newsletters and product email in one place, on your own Amazon SES.</b><br>
  <a href="https://mailsheep.app">mailsheep.app</a> ·
  <a href="https://mailsheep.app/open">live numbers</a> ·
  <a href="https://mailsheep.app/help">help</a> ·
  <a href="deploy/coolify/README.md">run it on Coolify</a>
</p>

Mailsheep gives every project you run real inboxes (`hello@`, `support@`, `sales@`), a
newsletter with signup forms and automations, and a Resend-compatible API for the emails
your app sends. It is open source, and it is built to be used by AI agents as well as people.

> Mailsheep is a modified version of [MillionSend](https://github.com/MillionSend/millionsend),
> based on release 0.33.0 and changed from 26 December 2026. It is not affiliated with or
> endorsed by the MillionSend project. The code stays under the [GNU AGPL v3](LICENSE), like
> the original.

## Why I built Mailsheep

I'm [Loïc](https://lomonventures.com) ([Lomon Ventures](https://lomonventures.com)). I build
small software products on my own, such as [EST8](https://est8.app) and
[ListingVid](https://listingvid.xyz), and **I built Mailsheep because of Marc Lou.**

Marc built [MailCheap](https://github.com/marclou/mailcheap) because his newsletter tool had
become too expensive. He made his own, opened the code, and showed that one person can now
replace a tool they are tired of paying for.

I wanted the same thing for my products, with two differences: I did not want to maintain his
tech stack (JavaScript, MongoDB, a hosted queue), and I needed real inboxes for every startup
I run, next to the newsletter.

So I did what he did. I took MillionSend, an open-source email platform on the stack I like
(TypeScript, Postgres, Amazon SES), with inboxes and a Resend-compatible API, and added the
newsletter side it was missing:

- **Signup forms** with confirmed opt-in: a hosted page, an embed and a JSON call.
- **Automations** on a canvas: emails, waits, conditions and actions.
- **A public newsletter website** per team, with RSS, a sitemap and share images.
- **List cleanup** for subscribers who stopped opening, and **import cleaning** for exports
  from other newsletter tools.
- **Image uploads** for emails.
- **An overview page** and **one mail view** across all teams and inboxes.
- **A skill and connection guide for AI agents**.
- **A [Coolify guide](deploy/coolify/README.md)**, because that is where I run it.

For me it replaces Resend, Brevo, Mailchimp, MailCheap and beehiiv. An app that already talks
to Resend only needs a new base URL and key. I use it for all my projects and for my own
newsletter, [AI Caramba](https://mailsheep.app/n/aicaramba).

Take it, tweak it, nail it. If you only need what MillionSend already does, use
[MillionSend](https://github.com/MillionSend/millionsend): this fork follows my needs.

## Features

| Feature | Status | Notes |
| --- | --- | --- |
| Inboxes | ✅ | `hello@`, `support@`, `sales@` on your own domains; read, reply, archive and trash from the dashboard, with one mail view across all inboxes. |
| Overview across teams | ✅ | Unread counts per inbox for every project, mail from people before automated mail. |
| Signup forms | ✅ | Hosted page, embed and JSON call, with confirmed opt-in. |
| Automations | ✅ | A canvas of emails, waits, conditions and actions, started by a signup. |
| Public newsletter website | ✅ | One per team, with RSS, a sitemap, share images and optional analytics ids. |
| List cleanup and import cleaning | ✅ | Asks readers who stopped opening whether to stay; cleans exports from Mailchimp, beehiiv, Substack, Kit, Brevo, MailerLite and Ghost. |
| MCP server for AI agents | ✅ | Claude, ChatGPT, Cursor, Hermes and other MCP clients can read mail, draft replies and prepare campaigns. |
| Emails API (Resend-compatible) | ✅ | Send, batch, get, cancel — same request/response shapes as Resend. |
| Idempotency | ✅ | `Idempotency-Key` header dedupes retried sends. |
| API keys | ✅ | Create and revoke `ms_` keys from the dashboard, with last-used tracking. |
| Suppression list | ✅ | Hard bounces and complaints suppressed automatically; review and remove per address, or manage via `/suppressions` (batch add/remove up to 1000). |
| Metrics | ✅ | Daily sends with bounce and complaint rates tracked against SES thresholds. |
| Webhooks (Standard Webhooks) | ✅ | Signed event deliveries (`webhook-*` and `svix-*` headers) with per-endpoint event selection, a delivery log, and bring-your-own `whsec_` secret. |
| Domains + BYODKIM | ✅ | Guided DNS verification; bring your own DKIM key or let SES manage it. |
| Contacts | ✅ | Team-wide contacts with subscribe state, segments, topics, CSV import, and bulk `POST /contacts/batch`. |
| One-click unsubscribe (RFC 8058) | ✅ | `List-Unsubscribe` headers plus a hosted unsubscribe page. |
| Broadcasts | ✅ | Compose, schedule, and send to all contacts, a segment, or a topic; cancel while scheduled. |
| Templates + merge fields | ✅ | Reusable templates with per-contact merge fields; `/templates` API with per-team aliases. |
| API request logs | ✅ | Every API request recorded with request/response bodies, secrets redacted. |
| SMTP relay | ✅ | Drop-in SMTP on port 2587; authenticate with an API key. |
| Receiving | Beta | Mail to any address on a verified domain, through an MX the instance runs (`PROCESS=mx`); Resend's `emails.receiving` API, `forward()` included, and the `email.received` webhook. |
| Dashboard (en/pt-BR) | ✅ | Full dashboard in English and Brazilian Portuguese. |
| Self-host (Docker) | ✅ | One compose file, built from this repository; sends through your own AWS SES. |
| Migrate from Resend | ✅ | MillionSend's CLI (`npx @millionsend/cli migrate --from resend`) works against Mailsheep too: it moves contacts, segments, topics, templates, webhooks, domains and suppressions; read-only against Resend, safe to re-run before cutover. |
| Content monitoring | ✅ | Optional outbound judge via [TypeSafe Jev](https://typesafe.ai). Off by default on self-host. |

The hosted monitor uses [TypeSafe](https://typesafe.ai)'s Jev, a System One model built for typed decisions in software. A new team's mail in its first window and its broadcasts, and any team's mail to a destination it has never used, are scored before SES takes them and wait for the verdict, about half a second; everything else is sampled after it is sent, and sending never waits on it. Self-hosters leave it off unless they set `ABUSE_JUDGE=typesafe`.

## Use it from an AI agent

Mailsheep has a built-in MCP server, so Hermes, Claude, Cursor and other agents can read and
answer email, set up inboxes and prepare campaigns. The skill in
[`skills/mailsheep`](skills/mailsheep/SKILL.md) teaches them how to do it safely, and
[the connection guide](skills/mailsheep/references/connect.md) covers each client.

## Run it yourself

Mailsheep is built from this repository; there is no prebuilt Mailsheep image yet.

- **On Coolify:** follow [deploy/coolify/README.md](deploy/coolify/README.md): one compose
  file, DNS, Amazon SES, inboxes, updates.
- **With Docker anywhere:**

  ```sh
  git clone https://github.com/lmoncany/mailsheep.app.git
  cd mailsheep.app
  cp .env.example .env   # then fill it in
  docker compose up -d --build
  ```

  [SELF_HOSTING.md](SELF_HOSTING.md) covers the environment variables, the Amazon SES and
  SNS event pipeline, and development without Docker. It is the original project's guide:
  where it mentions `npx @millionsend/setup` or the `ghcr.io/millionsend` image, those
  install MillionSend, not this fork.

Dashboard at http://localhost:3000, API at http://localhost:3001.

## Hosted version

A paid hosted version at [mailsheep.app](https://mailsheep.app) is being prepared: six plans
priced by emails sent. Sign-up is not open yet.

## License and names

Code is licensed under [AGPL-3.0](LICENSE). To call the API from your app, use the Resend
SDK or MillionSend's MIT-licensed SDK (npm/PyPI package `millionsend`) with this instance's
API address.

The MillionSend name, wordmark and logos are trademarks of the MillionSend project and are
not licensed under the AGPL. The Mailsheep name and logo belong to Loïc Moncany.

## Questions and ideas

Open an [issue](https://github.com/lmoncany/mailsheep.app/issues), or write to
hello@lomonventures.com.
