<p align="center">
  <img src="apps/web/public/logo/mailsheep-banner.svg" alt="Mailsheep" width="560">
</p>

Mailsheep is a self-hosted newsletter and inbox platform on your own Amazon SES.

It is a modified version of [MillionSend](https://github.com/MillionSend/millionsend),
based on release 0.33.0, with its own name and logo. Changed from 26 December 2026.
Mailsheep is not affiliated with or endorsed by the MillionSend project. The code stays
under the [GNU AGPL v3](LICENSE), like the original. The documentation below is the
original project's.

## Why this fork exists

I'm Loïc. I run several small products on my own (EST8, ListingVid and a few
others), and each one needs the same three things: addresses people can write to
(`hello@`, `support@`, `sales@`) and that I can answer from, a way to send
product emails, and a newsletter.

That used to mean a different service for each job and for each project: one for
transactional email, one for newsletters, mail forwarding into a personal Gmail,
and a bill and a login for every one of them. I wanted one tool, on my own
server, that does all of it for every project.

I looked at [MailCheap](https://github.com/marclou/mailcheap) first. Marc Lou
built it because beehiiv was too expensive, and it is a good newsletter tool. Two
things stopped me: it has no inboxes, and it runs on a stack (JavaScript,
MongoDB, a hosted queue) that I did not want to maintain. Then I found
MillionSend: TypeScript, Postgres, Amazon SES, real inboxes, a Resend-compatible
API, and nothing to rent besides SES. That was the base I wanted, so I forked it
and added the newsletter features it was missing:

- **Signup forms** with confirmed opt-in: a hosted page, an embed and a JSON call.
- **Automations** on a canvas: emails, waits, conditions and actions.
- **A public newsletter website** per team, with RSS, a sitemap and share images.
- **List cleanup** for subscribers who stopped opening, and **import cleaning**
  for exports from Mailchimp, beehiiv, Substack, Kit, Brevo, MailerLite and Ghost.
- **Image uploads** for emails.
- **An overview page** across all teams: unread counts per inbox, and mail from
  people before automated mail.
- **A skill and connection guide for AI agents**, so an assistant can read mail,
  draft replies and prepare campaigns through the built-in MCP server.
- **A [Coolify guide](deploy/coolify/README.md)**, because that is where I run it.

For me it replaces Resend, Brevo, Mailchimp, MailCheap and beehiiv. An app that
already talks to Resend only needs a new base URL and key.

It is open source because the project it is built on is, and because this is the
tool I wanted to find. Take it, tweak it, make it yours. If you only need what
MillionSend already does, use [MillionSend](https://github.com/MillionSend/millionsend):
this fork follows my needs, not a roadmap.

**Running it on Coolify?** Follow [deploy/coolify/README.md](deploy/coolify/README.md):
one compose file, DNS, Amazon SES, inboxes, updates.

## Features

| Feature | Status | Notes |
| --- | --- | --- |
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
| Self-host (Docker) | ✅ | Compose file plus a setup wizard; sends through your own AWS SES. |
| Migrate from Resend | ✅ | `npx @millionsend/cli migrate --from resend` moves contacts, segments, topics, templates, webhooks, domains and suppressions; read-only against Resend, safe to re-run before cutover. |
| Content monitoring | ✅ | Optional outbound judge via [TypeSafe Jev](https://typesafe.ai). Off by default on self-host. |

The hosted monitor uses [TypeSafe](https://typesafe.ai)'s Jev, a System One model built for typed decisions in software. A new team's mail in its first window and its broadcasts, and any team's mail to a destination it has never used, are scored before SES takes them and wait for the verdict, about half a second; everything else is sampled after it is sent, and sending never waits on it. Self-hosters leave it off unless they set `ABUSE_JUDGE=typesafe`.

## Use it from an AI agent

Mailsheep has a built-in MCP server, so Hermes, Claude, Cursor and other agents can read and
answer email, set up inboxes and prepare campaigns. The skill in
[`skills/mailsheep`](skills/mailsheep/SKILL.md) teaches them how to do it safely, and
[the connection guide](skills/mailsheep/references/connect.md) covers each client.

## Run it locally

One command, in an empty directory — no clone needed:

```sh
npx @millionsend/setup
```

The wizard creates `.env` (secrets generated for you), optionally provisions
the AWS resources (IAM user, SNS event topic, SES configuration set), and
starts the prebuilt image with `docker compose up -d`. Every step is offered,
skippable, and safe to re-run. Prefer doing it by hand? The manual curl path
and everything else — from-source build, SES/SNS event pipeline, Docker-less
development — is in [SELF_HOSTING.md](SELF_HOSTING.md).

Dashboard at http://localhost:3000, API at http://localhost:3001.

## License

Code is licensed under [AGPL-3.0](LICENSE). SDKs ship separately under MIT
(npm/PyPI package: `millionsend`).

The MillionSend name, wordmark, and logos are trademarks of the MillionSend project and are
not licensed under the AGPL.

## Community

Questions, ideas and roadmap talk live in the [Discussions](https://github.com/orgs/MillionSend/discussions).
