import { describe, expect, it } from "vitest";
import { overviewPriority } from "../src/server/routers/overview";

describe("overviewPriority", () => {
  const mail = (from: string, senderTrust = "external", spamVerdict: string | null = "pass") => ({
    from,
    senderTrust,
    spamVerdict,
  });
  it("puts known contacts first, people next, machines last", () => {
    expect(overviewPriority(mail("ada@client.com", "known_thread"))).toBe("reply");
    expect(overviewPriority(mail("ada@client.com", "allowlisted"))).toBe("reply");
    expect(overviewPriority(mail("ada@client.com"))).toBe("person");
    expect(overviewPriority(mail("info@client.com"))).toBe("person");
    expect(overviewPriority(mail("noreply@google.com"))).toBe("automated");
    expect(overviewPriority(mail("no-reply@x.com", "known_thread"))).toBe("automated");
    expect(overviewPriority(mail("dmarc-reports@x.com"))).toBe("automated");
    expect(overviewPriority(mail("ada@client.com", "external", "fail"))).toBe("automated");
  });
});
