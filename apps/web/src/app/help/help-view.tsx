"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { HELP } from "./content";

/** Lower case with no accents and straight quotes, so "reception" finds "réception". */
const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("’", "'").toLowerCase();

/** The article list with a filter box: typing narrows the list as you go. */
export function HelpView() {
  const t = useTranslations("help");
  const [query, setQuery] = useState("");
  const words = plain(query).split(/\s+/).filter(Boolean);
  const groups = HELP.map((group) => ({
    ...group,
    articles: group.articles
      .map((article) => ({
        id: article.id,
        title: t(`articles.${article.id}.title`),
        body: Array.from({ length: article.paragraphs }, (_, i) =>
          t(`articles.${article.id}.p${i + 1}`),
        ),
      }))
      .filter((article) => {
        const text = plain(`${article.title} ${article.body.join(" ")}`);
        return words.every((word) => text.includes(word));
      }),
  })).filter((group) => group.articles.length > 0);
  return (
    <>
      <input
        className="lh-search"
        type="search"
        placeholder={t("searchPlaceholder")}
        aria-label={t("search")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {groups.length === 0 ? <p className="lp-note">{t("noMatch", { query })}</p> : null}
      <div className="lh-groups">
        {groups.map((group) => (
          <section key={group.key}>
            <h2>
              {group.emoji} {t(`groups.${group.key}`)}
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
