export interface CsvContactRow {
  email: string;
  firstName?: string;
  lastName?: string;
}

/** RFC 4180 field splitter for one line: quoted fields, "" escapes, comma delimiter. */
function splitCsvLine(line: string, delimiter = ","): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      fields.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields.map((f) => f.trim());
}

const EMAIL_HEADERS = ["email", "email address", "e-mail", "email_address", "subscriber email"];
const FIRST_HEADERS = ["first_name", "first name", "firstname", "fname"];
const LAST_HEADERS = ["last_name", "last name", "lastname", "lname"];
const NAME_HEADERS = ["name", "full name", "full_name"];
const STATUS_HEADERS = ["status", "state", "subscription status", "member_rating_status"];
/** Status values that mean the person must not be mailed, across platform exports. */
const GONE =
  /^(unsubscribed|bounced|cleaned|complained|cancelled|canceled|inactive|deleted|spam|blocked|junk|churned)$/;
/** Columns that are "true" when the person opted out (Substack's email_disabled, generic exports). */
const OPT_OUT_HEADERS = ["email_disabled", "unsubscribed", "opted_out", "bounced"];

/** Mistyped mail domains seen in every signup list, and what was meant. */
const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmaill.com": "gmail.com",
  "googlemail.con": "googlemail.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "outloo.com": "outlook.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yhaoo.com": "yahoo.com",
  "icloud.con": "icloud.com",
  "iclod.com": "icloud.com",
  "protonmail.con": "protonmail.com",
};
/** Mailboxes no person reads a newsletter in; mailing them hurts the sender's reputation. */
const ROLE_LOCALS = new Set([
  "noreply",
  "no-reply",
  "no_reply",
  "donotreply",
  "do-not-reply",
  "postmaster",
  "mailer-daemon",
  "abuse",
  "bounce",
  "bounces",
  "spam",
  "hostmaster",
  "webmaster",
]);
/** The best-known throwaway mailbox services. */
const DISPOSABLE = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "10minutemail.com",
  "tempmail.com",
  "temp-mail.org",
  "yopmail.com",
  "trashmail.com",
  "sharklasers.com",
  "getnada.com",
  "maildrop.cc",
  "dispostable.com",
  "throwawaymail.com",
  "fakeinbox.com",
  "mailnesia.com",
  "mintemail.com",
  "emailondeck.com",
  "moakt.com",
  "tempail.com",
  "example.com",
  "test.com",
]);

export interface CsvCleanReport {
  /** Rows the file held with something in the email column. */
  read: number;
  typosFixed: number;
  duplicates: number;
  invalid: number;
  roleAddresses: number;
  disposable: number;
  /** Rows the source platform marks unsubscribed, bounced or the like. */
  optedOut: number;
}

const ADDRESS = /^[^\s@<>(),;:"]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/**
 * Contact CSV parsing with cleaning, for the import modal. Reads the exports
 * of the common newsletter platforms (Mailchimp, beehiiv, Substack, Kit,
 * Brevo, MailerLite, Ghost and the like) by their column names; leaves out
 * people those platforms mark as unsubscribed or bounced; fixes mistyped mail
 * domains; and drops duplicates, malformed addresses, role mailboxes and
 * throwaway addresses. The report counts each, for the modal to show.
 */
export function cleanCsvContacts(text: string): { rows: CsvContactRow[]; report: CsvCleanReport } {
  const report: CsvCleanReport = {
    read: 0,
    typosFixed: 0,
    duplicates: 0,
    invalid: 0,
    roleAddresses: 0,
    disposable: 0,
    optedOut: 0,
  };
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  const first = lines[0];
  if (!first) return { rows: [], report };
  // Some exports are semicolon- or tab-separated.
  const delimiter = first.includes(",")
    ? ","
    : first.includes(";")
      ? ";"
      : first.includes("\t")
        ? "\t"
        : ",";
  const split = (line: string) => splitCsvLine(line, delimiter);
  const header = split(first).map((h) => h.toLowerCase());
  const col = (names: string[]) => header.findIndex((h) => names.includes(h));
  const emailCol = col(EMAIL_HEADERS);
  const mapped = emailCol !== -1;
  const firstCol = col(FIRST_HEADERS);
  const lastCol = col(LAST_HEADERS);
  const nameCol = col(NAME_HEADERS);
  const statusCol = col(STATUS_HEADERS);
  const optOutCols = header.flatMap((h, i) => (OPT_OUT_HEADERS.includes(h) ? [i] : []));
  const seen = new Set<string>();
  const rows: CsvContactRow[] = [];
  for (const line of mapped ? lines.slice(1) : lines) {
    const fields = split(line);
    const raw = (fields[mapped ? emailCol : 0] ?? "").trim().toLowerCase();
    if (!raw) continue;
    report.read += 1;
    if (mapped) {
      const status = statusCol === -1 ? "" : (fields[statusCol] ?? "").trim().toLowerCase();
      const optedOut = optOutCols.some((i) => /^(true|1|yes)$/i.test((fields[i] ?? "").trim()));
      if (GONE.test(status) || optedOut) {
        report.optedOut += 1;
        continue;
      }
    }
    const at = raw.lastIndexOf("@");
    let local = raw.slice(0, at);
    let domain = raw.slice(at + 1).replace(/\.+$/, "");
    const fixed = DOMAIN_TYPOS[domain];
    if (at > 0 && fixed) {
      domain = fixed;
      report.typosFixed += 1;
    }
    local = local.replace(/^mailto:/, "");
    const email = `${local}@${domain}`;
    if (at < 1 || !ADDRESS.test(email)) {
      report.invalid += 1;
      continue;
    }
    if (ROLE_LOCALS.has(local)) {
      report.roleAddresses += 1;
      continue;
    }
    if (DISPOSABLE.has(domain)) {
      report.disposable += 1;
      continue;
    }
    if (seen.has(email)) {
      report.duplicates += 1;
      continue;
    }
    seen.add(email);
    let firstName = mapped && firstCol !== -1 ? (fields[firstCol] ?? "") : "";
    let lastName = mapped && lastCol !== -1 ? (fields[lastCol] ?? "") : "";
    if (!firstName && !lastName && mapped && nameCol !== -1) {
      const [given, ...rest] = (fields[nameCol] ?? "").split(/\s+/).filter(Boolean);
      firstName = given ?? "";
      lastName = rest.join(" ");
    }
    rows.push({
      email,
      ...(firstName ? { firstName } : {}),
      ...(lastName ? { lastName } : {}),
    });
  }
  return { rows, report };
}

/**
 * Client-side contact CSV parsing for the import modal. Two accepted
 * shapes: a header row containing "email" (with optional first_name /
 * last_name columns), or headerless rows whose first column is the address.
 * Rows without an "@" in the email column are dropped here — the server
 * would count them as skipped anyway.
 *
 * ponytail: lines are split on newlines before quote parsing, so a quoted
 * field containing a literal newline breaks; use a real CSV lib if
 * multi-line fields ever matter for contact imports.
 */
export function parseCsvContacts(text: string): CsvContactRow[] {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  const first = lines[0];
  if (!first) return [];
  const header = splitCsvLine(first).map((h) => h.toLowerCase());
  const emailCol = header.indexOf("email");
  const mapped = emailCol !== -1;
  const firstCol = header.indexOf("first_name");
  const lastCol = header.indexOf("last_name");
  const rows: CsvContactRow[] = [];
  for (const line of mapped ? lines.slice(1) : lines) {
    const fields = splitCsvLine(line);
    const email = fields[mapped ? emailCol : 0] ?? "";
    if (!email.includes("@")) continue;
    const firstName = mapped && firstCol !== -1 ? (fields[firstCol] ?? "") : "";
    const lastName = mapped && lastCol !== -1 ? (fields[lastCol] ?? "") : "";
    rows.push({
      email,
      ...(firstName ? { firstName } : {}),
      ...(lastName ? { lastName } : {}),
    });
  }
  return rows;
}
