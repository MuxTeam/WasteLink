import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtures, getFacilities } from "./api";
afterEach(() => vi.unstubAllGlobals());
describe("data integrity", () => {
  it("marks every synthetic record as a fixture without an invented source", () => {
    expect(
      fixtures.every(
        (f) =>
          f.evidence.reliability === "fixture" &&
          f.evidence.source_url === null,
      ),
    ).toBe(true);
  });
  it("surfaces an unavailable backend without substituting fixture data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(getFacilities()).rejects.toThrow("unavailable");
  });
});
