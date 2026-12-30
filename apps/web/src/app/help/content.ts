/** The help centre's articles: short, in plain words, grouped as the page shows them. */
export interface HelpArticle {
  id: string;
  title: string;
  body: string[];
}
export interface HelpGroup {
  name: string;
  emoji: string;
  articles: HelpArticle[];
}

export const HELP: HelpGroup[] = [
  {
    name: "Start",
    emoji: "🚀",
    articles: [
      {
        id: "getting-started",
        title: "Getting started",
        body: [
          "Three steps get you sending: add your domain, create an inbox, and bring your contacts.",
          "Open Domains, add the domain you send from, and copy the DNS records it shows to your DNS provider. Mailsheep checks them and marks the domain verified.",
          "Then create your inboxes (hello@, support@), import a list or put a signup form on your site, and write your first broadcast.",
        ],
      },
      {
        id: "teams",
        title: "Teams and projects",
        body: [
          "A team holds one project: its domains, inboxes, contacts and emails. Use the switcher at the top of the sidebar to change team or create one.",
          "The Overview page shows unread mail across all your teams, most urgent first.",
          "Invite people from Settings. Each person signs in with their own account.",
        ],
      },
    ],
  },
  {
    name: "Domains and inboxes",
    emoji: "📬",
    articles: [
      {
        id: "domains",
        title: "Adding a sending domain",
        body: [
          "A domain needs a few DNS records before it can send: a DKIM key that signs your email, an SPF record, and a return address for bounces. The Domains page lists each record with its exact name and value.",
          "DNS changes can take from a minute to a few hours. Press Verify to check again.",
        ],
      },
      {
        id: "receiving",
        title: "Receiving email on your domain",
        body: [
          "Turn on Receiving for a domain and point its MX record to the host shown on the page. From then on, mail sent to any address on that domain arrives in Mailsheep.",
          "Changing the MX record moves all incoming mail for that domain. If the domain already has mailboxes elsewhere, move them first or use a subdomain such as inbox.yourdomain.com.",
        ],
      },
      {
        id: "inboxes",
        title: "Inboxes: reading and replying",
        body: [
          "An inbox is an address your team reads, such as support@yourdomain.com. Create one under Inboxes. Replies you write go out from that address and stay in the same conversation.",
          "Each sender gets a trust label (for example a known contact, or someone you wrote to before), and mail that fails spam checks is held for review instead of being mixed with the rest.",
          "There are two kinds of inbox: one for people, and one for an AI agent, which can be limited in whom it may write to.",
        ],
      },
    ],
  },
  {
    name: "Contacts",
    emoji: "👥",
    articles: [
      {
        id: "contacts",
        title: "Contacts, segments and topics",
        body: [
          "Audience holds your contacts. A segment is a saved group you send to. A topic is a subject people can opt out of on their own, without leaving your list entirely.",
          "You can add your own properties (plan, city, signup date) and use them in emails as merge fields.",
        ],
      },
      {
        id: "import",
        title: "Importing a list",
        body: [
          "Import a CSV file from Audience. Mailsheep removes duplicates, fixes common typos in addresses and leaves out lines that are not email addresses, then tells you what it changed.",
          "Only import people who agreed to hear from you. Bought, rented or scraped lists are not allowed and will get an account paused.",
        ],
      },
      {
        id: "cleanup",
        title: "List cleanup",
        body: [
          "Readers who have not opened anything for a long time are sent one email asking whether they want to stay. Those who do not answer stop receiving your newsletter.",
          "Bounced and complaining addresses are suppressed automatically: they are skipped in every later send.",
        ],
      },
    ],
  },
  {
    name: "Writing and sending",
    emoji: "✍️",
    articles: [
      {
        id: "broadcasts",
        title: "Sending a broadcast",
        body: [
          "A broadcast is one email to a segment. Choose the segment, fill in From and Subject, write the email, then send now or schedule it.",
          "Send stays disabled until From, Subject and the content are filled in; the page says which one is missing. Every broadcast carries an unsubscribe link.",
        ],
      },
      {
        id: "forms",
        title: "Signup forms",
        body: [
          "Under Grow, create a form. You get a hosted page to link to, a snippet to embed on your site, and an address your own form can post to.",
          "Each person receives a confirmation email and joins the list only after clicking it. That keeps mistyped and unwilling addresses out.",
        ],
      },
      {
        id: "automations",
        title: "Automations",
        body: [
          "An automation is a series that starts when someone signs up through a form. Build it on the canvas with four blocks: Email, Wait, Condition (for example: opened the last email?) and Action (add to a topic, set a property).",
          "A series stops by itself for anyone who unsubscribes.",
        ],
      },
      {
        id: "website",
        title: "Your public newsletter site",
        body: [
          "Under Grow, turn on the website and pick its address. Issues you choose to publish appear there, with an RSS feed, a sitemap and a share image for each issue.",
          "You can add your Google Analytics, Plausible or DataFast id to measure visits.",
        ],
      },
    ],
  },
  {
    name: "Developers and AI",
    emoji: "🤖",
    articles: [
      {
        id: "api",
        title: "The API",
        body: [
          "The email API accepts the same requests as Resend. If your app already uses Resend, change the base address to this instance's API and use a Mailsheep API key.",
          "Create keys under API keys. Webhooks tell your app when an email is delivered, bounces, or when mail arrives in an inbox.",
        ],
      },
      {
        id: "mcp",
        title: "Connecting an AI assistant",
        body: [
          "Mailsheep has a built-in MCP server at /mcp on the API address. Add it as a connector in Claude, ChatGPT or another MCP client and sign in.",
          "When you connect, you choose which teams the assistant can reach. It can read inboxes, draft replies, manage contacts and prepare broadcasts within those permissions.",
        ],
      },
      {
        id: "self-hosting",
        title: "Running it yourself",
        body: [
          "Mailsheep is open source under the AGPL-3.0 licence. The repository has a guide for Coolify and for Docker. You need a server, a Postgres database (included in the compose file) and an Amazon SES account.",
        ],
      },
    ],
  },
];
