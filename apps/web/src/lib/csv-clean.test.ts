import { describe, expect, it } from "vitest";
import { cleanCsvContacts } from "./csv";

describe("cleanCsvContacts", () => {
  it("reads a Mailchimp export and leaves out who must not be mailed", () => {
    const csv = [
      '"Email Address","First Name","Last Name",STATUS',
      "Ada@Gmial.com,Ada,Lovelace,subscribed",
      "ada@gmail.com,Ada,L,subscribed",
      "gone@site.org,G,One,unsubscribed",
      "noreply@site.org,,,subscribed",
      "x@mailinator.com,,,subscribed",
      "not an address,,,subscribed",
      '"bob@site.org","Bob, Jr",Stone,subscribed',
    ].join("\r\n");
    const { rows, report } = cleanCsvContacts(csv);
    expect(rows).toEqual([
      { email: "ada@gmail.com", firstName: "Ada", lastName: "Lovelace" },
      { email: "bob@site.org", firstName: "Bob, Jr", lastName: "Stone" },
    ]);
    expect(report).toEqual({
      read: 7,
      typosFixed: 1,
      duplicates: 1,
      invalid: 1,
      roleAddresses: 1,
      disposable: 1,
      optedOut: 1,
    });
  });

  it("reads a Substack export, a full-name column and semicolons", () => {
    expect(
      cleanCsvContacts(
        "email,active_subscription,email_disabled\na@b.co,true,false\nc@d.co,true,true",
      ).rows,
    ).toEqual([{ email: "a@b.co" }]);
    expect(cleanCsvContacts("Name;E-mail\nGrace Brewster Hopper;grace@navy.mil").rows).toEqual([
      { email: "grace@navy.mil", firstName: "Grace", lastName: "Brewster Hopper" },
    ]);
  });

  it("reads a headerless list", () => {
    expect(cleanCsvContacts("a@b.co\nA@B.co\n").rows).toEqual([{ email: "a@b.co" }]);
  });
});
