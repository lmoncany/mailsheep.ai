import type { Db } from "@millionsend/db";
import { createTeam, createTestDb } from "@millionsend/test-utils";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { loadOpenStats, percent } from "@/server/public/open-stats";

vi.mock("@millionsend/db", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@millionsend/db")>();
  return { ...mod, getDb: () => db };
});

let db: Db;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  await createTeam(db);
});
afterAll(async () => {
  await close();
});

describe("the public numbers", () => {
  it("reads counts from a real database and fills thirty days", async () => {
    const stats = await loadOpenStats(new Date("2026-12-30T10:00:00Z"));
    expect(stats.teams).toBe(1);
    expect(stats.sent).toBe(0);
    expect(stats.days).toHaveLength(30);
    expect(stats.days.at(-1)?.day).toBe("2026-12-30");
  });

  it("shows a dash when there is nothing to divide by", () => {
    expect(percent(0, 0)).toBe("–");
    expect(percent(49, 50)).toBe("98.0%");
  });
});
