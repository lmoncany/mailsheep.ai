/**
 * The help centre's articles, grouped as the page shows them. The words are in
 * messages/<locale>/help.json: groups.<key>, articles.<id>.title and p1…pN.
 */
export interface HelpGroup {
  key: string;
  emoji: string;
  articles: { id: string; paragraphs: number }[];
}

export const HELP: HelpGroup[] = [
  {
    key: "start",
    emoji: "🚀",
    articles: [
      { id: "getting-started", paragraphs: 3 },
      { id: "teams", paragraphs: 3 },
    ],
  },
  {
    key: "domains",
    emoji: "📬",
    articles: [
      { id: "domains", paragraphs: 2 },
      { id: "receiving", paragraphs: 2 },
      { id: "inboxes", paragraphs: 3 },
    ],
  },
  {
    key: "contacts",
    emoji: "👥",
    articles: [
      { id: "contacts", paragraphs: 2 },
      { id: "import", paragraphs: 2 },
      { id: "cleanup", paragraphs: 2 },
    ],
  },
  {
    key: "sending",
    emoji: "✍️",
    articles: [
      { id: "broadcasts", paragraphs: 2 },
      { id: "forms", paragraphs: 2 },
      { id: "automations", paragraphs: 2 },
      { id: "website", paragraphs: 2 },
    ],
  },
  {
    key: "developers",
    emoji: "🤖",
    articles: [
      { id: "api", paragraphs: 2 },
      { id: "mcp", paragraphs: 2 },
      { id: "self-hosting", paragraphs: 1 },
    ],
  },
];
