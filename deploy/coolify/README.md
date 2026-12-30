# Mailsheep on Coolify

This guide puts Mailsheep on a server you run with [Coolify](https://coolify.io):
the dashboard, the API, the worker, Postgres and the mail receiver, built from this
repository on your own server. It is the setup the project's own instance runs on.
Allow about 30 minutes, most of it waiting for DNS and the first build.

For what each setting means in depth, see [SELF_HOSTING.md](../../SELF_HOSTING.md).

## What you need

- A server managed by Coolify, with at least 4 GB of free memory for the build and
  about 1 GB at rest.
- A domain whose DNS you control.
- An AWS account. Mailsheep sends through Amazon SES; nothing is sent without it.
- For inboxes: port 25 open **inbound** on the server. Some hosts block it by
  default; check before you start.

## 1. DNS

Create three records pointing at your server's IP address. Names are examples;
use your own and keep them consistent in the steps below.

| Name                   | Type | Used for                |
| ---------------------- | ---- | ----------------------- |
| `mail.example.com`     | A    | The dashboard           |
| `api-mail.example.com` | A    | The API and the MCP server |
| `mx.example.com`       | A    | Receiving mail (inboxes) |

If your DNS provider offers a proxy (Cloudflare's orange cloud), turn it **off**
for all three: Coolify must reach the names directly to issue certificates, and
mail on port 25 cannot pass through an HTTP proxy.

## 2. Create the service

1. In Coolify, open a project, choose **+ New → Docker Compose (empty)**.
2. Paste [`docker-compose.yml`](docker-compose.yml) from this folder.
3. Replace `mail.example.com`, `api-mail.example.com` and `mx.example.com`
   (two places) with your names. Save.

Coolify generates the database password, the encryption key and the other secrets
itself (the `SERVICE_...` values). **Back up `SERVICE_REALBASE64_MASTER`** from the
Environment Variables tab once it exists: it encrypts stored email bodies, and
without it a restored database cannot be read.

## 3. Domains

Open the `mailsheep` container's settings inside the service and set its domains,
with the port each one serves:

```
https://mail.example.com:3000,https://api-mail.example.com:3001
```

Port 3000 is the dashboard, 3001 the API. The `mx` container needs no domain.

## 4. First start

Press **Deploy**. The first build takes roughly 5 to 10 minutes; later ones are
faster because Docker reuses what did not change.

Check it is up:

```
curl https://api-mail.example.com/health
```

It answers `{"status":"ok","revision":"..."}`. Then open
`https://mail.example.com` and register straight away: **the first account
becomes the owner, and registration closes by itself after it.** Until you have
registered, anyone who finds the address could take that first account, so do
not leave a fresh instance unclaimed. Add other people later by inviting them
from the dashboard.

## 5. Amazon SES

Create the AWS side with the setup tool, on your own computer, signed in to AWS:

```
npx @millionsend/setup
```

It creates the SES configuration set, the event topic and queue, and an access
key with only the permissions Mailsheep needs, and prints the values to use.
(SELF_HOSTING.md, section "AWS setup", describes every resource.)

Put them in the service's **Environment Variables** tab, never in the compose
file:

| Variable                | Value                                   |
| ----------------------- | --------------------------------------- |
| `AWS_REGION`            | The region you chose, such as `us-east-1` |
| `AWS_ACCESS_KEY_ID`     | From the setup output                   |
| `AWS_SECRET_ACCESS_KEY` | From the setup output                   |
| `SES_CONFIGURATION_SET` | From the setup output                   |
| `SNS_TOPIC_ARNS`        | From the setup output                   |
| `SQS_QUEUE_URL`         | From the setup output                   |

Restart the service. A new AWS account starts in the SES sandbox, where you can
only send to addresses you verified: request production access in the SES
console before sending to real people.

## 6. Add a sending domain

In the dashboard: **Domains → Add domain**. Mailsheep shows the DNS records to
create (a DKIM key, a `bounce` subdomain for SPF, and a DMARC record). Add them at
your DNS provider and press **Verify**. Sending works once DKIM and SPF show as
verified.

## 7. Receiving mail (inboxes)

1. On the domain's page, turn **Receiving** on.
2. Add the MX record it shows: your domain → `mx.example.com`, priority 10. If
   the domain already receives mail somewhere else (Google Workspace, Cloudflare
   Email Routing), this **replaces** it: mail stops arriving there. Use a
   subdomain such as `inbox.yourdomain.com` if you want to keep the existing
   mailboxes.
3. Create inboxes under **Inboxes**.

Send a message to one of them from outside; it should appear within a few
seconds. If nothing arrives, check that port 25 is reachable from the internet:

```
nc -vz mx.example.com 25
```

## 8. Connect an AI assistant (optional)

The API host also serves an MCP server at
`https://api-mail.example.com/mcp`. Add it as a custom connector in your
assistant and approve access for the teams it should see. The
[`skills/mailsheep`](../../skills/mailsheep) folder has a ready-made skill and
connection notes.

## Updating

The compose file builds from the `main` branch. To update, press **Restart** on
the service: Coolify rebuilds the image and swaps the containers when the new one
is healthy. Database changes are applied automatically at start.

Confirm the new version is running by reading `revision` from `/health`. If it
still shows the old one ten minutes after a restart, restart once more: on a busy
server the first rebuild is sometimes cut short, and the second one finishes from
what the first already built.

To pin a version instead of following `main`, replace `main` with a commit id in
the `image`, `context` and `GIT_SHA` lines.

## Backups

Everything lives in the `mailsheep-pgdata` volume (the Postgres database). Back it
up with Coolify's scheduled database backups or `pg_dump`, and keep the
`SERVICE_REALBASE64_MASTER` value with the backups.

## Troubleshooting

| Symptom | Likely cause |
| ------- | ------------ |
| Certificate error on the dashboard | DNS not pointing at the server yet, or the DNS proxy is on. Fix DNS, then restart the service. |
| Sending fails for every email | SES variables missing or wrong region; the account is still in the SES sandbox. |
| "Send" is greyed out on a broadcast | The From address (the part before the @) or the subject is empty. |
| Mail to an inbox bounces | The MX record is missing, a lower-numbered MX still points elsewhere, or port 25 is blocked by the host. |
| No "Forgot password" link | `AUTH_EMAIL_FROM` is not set. Set it to an address on a verified domain. |
| "The SMTP relay is not running" in Settings | Expected: this setup does not run the SMTP relay. Apps can use the API, which is Resend-compatible. |
