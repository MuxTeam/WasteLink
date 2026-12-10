import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
const screens = [
  "Industrial Map",
  "Factory Intelligence",
  "Opportunity Explorer",
  "Impact Simulator",
];
const sizes = [
  [1920, 1080],
  [1440, 900],
  [768, 1024],
  [390, 844],
];
for (const [width, height] of sizes) {
  test(`responsive shell and navigation ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?fixtures=1");
    await expect(
      page.getByText("Development fixture mode", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("API connected", { exact: true }),
    ).toBeAttached();
    for (let i = 0; i < screens.length; i++) {
      await page
        .getByRole("navigation")
        .getByRole("button", { name: screens[i], exact: true })
        .click();
      await expect(
        page.getByRole("heading", { name: screens[i], exact: true }),
      ).toBeVisible();
      if (i === 0) {
        await expect(page.locator(".facility-marker")).toHaveCount(4);
        const box = await page.locator(".map-container").boundingBox();
        expect(box!.height).toBeGreaterThan(250);
      }
      await page.waitForTimeout(i === 0 ? 1800 : 150);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      fs.mkdirSync(path.resolve("../docs/assets/screenshots"), {
        recursive: true,
      });
      await page.screenshot({
        path: `../docs/assets/screenshots/${i}-${width}x${height}.png`,
        fullPage: true,
      });
    }
  });
}
test("facility selection, filters, panel controls and dialog", async ({
  page,
}) => {
  await page.goto("/?fixtures=1");
  await page.getByLabel("Search facilities").fill("Paper");
  await expect(
    page.getByRole("button", { name: /Ruhr Paperworks/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Rhine Materials/ }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: /Ruhr Paperworks/ }).click();
  await page.getByLabel("Filter by sector").selectOption("Wood");
  await expect(page.getByText("No facilities found")).toBeVisible();
  await page.getByRole("button", { name: "Collapse facility panel" }).click();
  await expect(page.getByLabel("Search facilities")).toHaveCount(0);
  await page.getByRole("button", { name: "Expand facility panel" }).click();
  await page.getByRole("button", { name: "Evidence first" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: "../docs/assets/screenshots/dark-theme.png",
    fullPage: true,
  });
});
test("empty source response remains honestly empty", async ({ page }) => {
  await page.goto("/?fixtures=1");
  await page.route("**/api/v1/facilities", (route) =>
    route.fulfill({ json: { data: [], meta: { fixture: false } } }),
  );
  const response = page.waitForResponse((r) =>
    r.url().includes("/api/v1/facilities"),
  );
  await page.getByRole("button", { name: "View source data" }).click();
  expect((await response).ok()).toBe(true);
  await expect(page.getByText("No facilities found")).toBeVisible();
  await expect(
    page.getByText("./scripts/import_prtr.ps1 -Compose", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("The source API returned no facilities.", {
      exact: false,
    }),
  ).toBeVisible();
});
test("source error and retry never masquerade as records", async ({ page }) => {
  await page.route("**/api/v1/facilities", (route) =>
    route.fulfill({
      status: 503,
      json: { error: { code: "DATA_UNAVAILABLE" } },
    }),
  );
  await page.goto("/?fixtures=1");
  await page.getByRole("button", { name: "View source data" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.screenshot({
    path: "../docs/assets/screenshots/api-error.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Retry connection" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});

test("loading state is visible before source records resolve", async ({
  page,
}) => {
  let resolveResponse!: () => void;
  const pending = new Promise<void>((resolve) => {
    resolveResponse = resolve;
  });
  await page.route("**/api/v1/facilities", async (route) => {
    await pending;
    await route.fulfill({
      status: 200,
      json: { data: [], meta: { fixture: false } },
    });
  });
  await page.goto("/?fixtures=1");
  await page.getByRole("button", { name: "View source data" }).click();
  await expect(
    page.locator(".facility-panel").getByLabel("Loading facilities"),
  ).toBeVisible();
  await page.screenshot({
    path: "../docs/assets/screenshots/loading-state.png",
    fullPage: true,
  });
  resolveResponse();
  await expect(page.getByText("No facilities found")).toBeVisible();
});

test("scenario simulator reports an unregistered service without inventing results", async ({
  page,
}) => {
  await page.route("**/api/v1/scenarios/evaluate", (route) =>
    route.fulfill({ status: 404 }),
  );
  await page.goto("/?fixtures=1#3");
  await page.getByLabel("Material quantity (tonnes)").fill("10");
  await page.getByLabel("Analysis period").selectOption("batch");
  await page.getByRole("button", { name: "Calculate scenario" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "The calculation endpoint is awaiting API registration.",
  );
  await expect(
    page.getByText("Awaiting calculation", { exact: true }),
  ).toBeVisible();
});

test("scenario simulator renders sourced factor scope and unknown outputs", async ({
  page,
}, testInfo) => {
  const route = {
    distance_km: null,
    duration_seconds: null,
    limitations: ["Route endpoints are missing."],
    evidence: [],
  };
  await page.route("**/api/v1/scenarios/evaluate", (request) =>
    request.fulfill({
      json: {
        meta: { fixture: true },
        data: {
          status: "incomplete",
          route,
          baseline_route: { ...route, distance_km: "50" },
          economics: {
            currency: "EUR",
            producer_net: null,
            consumer_net: "110",
            system_net: null,
            incremental_transport_cost: null,
          },
          environment: {
            recovered_tonnes: "8",
            residual_tonnes: "2",
            baseline_transport_kg_co2e: "50",
            proposed_transport_kg_co2e: null,
            transport_delta_kg_co2e: null,
          },
          emission_factor: {
            value: "0.1",
            unit: "kg_CO2e_per_tonne_km",
            source_url: "https://example.test/factor",
            reporting_date: "2025-01-01",
            geography: "Synthetic geography",
            scope: "Synthetic loaded freight",
          },
          period: "batch",
          transport_boundary: "Synthetic comparison",
          processing_yield: "0.8",
          substitution_ratio: "0.5",
          transport_payer: "producer",
          processing_payer: "consumer",
          assumptions: ["Synthetic reference"],
          limitations: ["Economic comparison inputs are incomplete."],
        },
      },
    }),
  );
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?fixtures=1#3");
    await page.getByLabel("Material quantity (tonnes)").fill("10");
    await page.getByRole("button", { name: "Calculate scenario" }).click();
    await expect(page.getByText("Incomplete comparison")).toBeVisible();
    await page.getByText("Exact calculation values", { exact: true }).click();
    await expect(page.getByText("110 EUR")).toBeVisible();
    await expect(page.getByText("Synthetic loaded freight")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: testInfo.outputPath(`simulator-${width}.png`),
      fullPage: true,
    });
  }
  await page.getByLabel("Switch language").click();
  await expect(page.getByText("Eksik karşılaştırma")).toBeVisible();
});

test("fixture previews and map search stay consistent on desktop and mobile", async ({
  page,
}, testInfo) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?fixtures=1");
    await expect(page.locator(".facility-marker")).toHaveCount(4);
    await page.getByLabel("Search facilities").fill("Paper");
    await expect(page.locator(".facility-marker")).toHaveCount(1);
    await expect(page.locator(".selected-strip")).toContainText(
      "Ruhr Paperworks",
    );
    await page.locator(".selected-strip").getByRole("button").click();
    await expect(
      page.getByRole("heading", { name: "Demo · Ruhr Paperworks" }),
    ).toBeVisible();
    await page
      .getByRole("navigation")
      .getByRole("button", { name: "Opportunity Explorer" })
      .click();
    await page.getByText("Original explanation", { exact: true }).click();
    await expect(
      page.getByText(
        "Synthetic UI contract example. Compatibility is unverified.",
      ),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath(`opportunities-${width}.png`),
    });
    await page.getByLabel("Search opportunities").fill("unmatched");
    await expect(page.getByText("No opportunities found")).toBeVisible();
    await page.getByLabel("Switch language").click();
    await expect(page.getByText("Fırsat bulunamadı")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.evaluate(() => localStorage.removeItem("wastelink.locale"));
  }
});

test("map network failure preserves the facility workspace", async ({
  page,
}) => {
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.goto("/?fixtures=1");
  await expect(
    page.getByText("Basemap unavailable. Facility list remains available."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Rhine Materials/ }).first(),
  ).toBeVisible();
  await page.screenshot({
    path: "../docs/assets/screenshots/map-unavailable.png",
    fullPage: true,
  });
});
