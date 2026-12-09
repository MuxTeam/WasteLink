import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtures, getFacilities, getOpportunities, getProfile } from "./api";
afterEach(() => vi.unstubAllGlobals());
describe("data integrity", () => {
  it("passes material, facility and radius filters unchanged to the candidate API", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({ data: [], meta: { fixture: false } }),
      });
    vi.stubGlobal("fetch", fetch);
    await getOpportunities({
      material_key: "aluminium_filings",
      facility_id: "de-prtr-1",
      max_distance_km: "25",
    });
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/opportunities?material_key=aluminium_filings&facility_id=de-prtr-1&max_distance_km=25",
      { signal: undefined },
    );
  });
  it("never replaces failed profile requests with fixtures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(getProfile("a/b")).rejects.toThrow("unavailable");
  });
  it("rejects API fixture mode in a live profile request", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({
          ok: true,
          json: async () => ({ data: {}, meta: { fixture: true } }),
        }),
    );
    await expect(getProfile("fixture-0")).rejects.toThrow(
      "development fixtures",
    );
  });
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
  it("rejects a development response when reading source data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: fixtures, meta: { fixture: true } }),
      }),
    );
    await expect(getFacilities()).rejects.toThrow("development fixtures");
  });
});
