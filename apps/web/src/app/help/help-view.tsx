"use client";

import { useMemo, useState } from "react";
import { HELP } from "./content";

/** The article list with a filter box: typing narrows the list as you go. */
export function HelpView() {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = useMemo(
    () =>
      HELP.map((group) => ({
        ...group,
        articles: group.articles.filter((article) => {
          const text = `${article.title} ${article.body.join(" ")}`.toLowerCase();
          return words.every((word) => text.includes(word));
        }),
      })).filter((group) => group.articles.length > 0),
    [words],
  );
  return (
    <>
      <input
        className="lh-search"
        type="search"
        placeholder="Search help…"
        aria-label="Search help"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {groups.length === 0 ? <p className="lp-note">Nothing matches “{query}”.</p> : null}
      <div className="lh-groups">
        {groups.map((group) => (
          <section key={group.name}>
            <h2>
              {group.emoji} {group.name}
            </h2>
            {group.articles.map((article) => (
              <details key={article.id} id={article.id} open={words.length > 0}>
                <summary>{article.title}</summary>
                {article.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </details>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
