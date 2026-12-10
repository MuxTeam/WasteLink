import { test, expect } from "@playwright/test";
import turkish from "../src/tr.json" with { type: "json" };
import { pilotReference } from "../src/scenario";

for (const locale of ["en", "tr"] as const) {
  test(`${locale}: discovery, profile, opportunity evaluation and honest economic ranking`, async ({
    page,
    request,
  }, testInfo) => {
    await page.setViewportSize({
      width: locale === "tr" ? 390 : 1440,
      height: 900,
    });
    await page.addInitScript(
      (language) => localStorage.setItem("wastelink.locale", language),
      locale,
    );
    const t = (text: string) =>
      locale === "tr"
        ? ((turkish as Record<string, string>)[text] ?? text)
        : text;
    const facilities = (await (await request.get("/api/v1/facilities")).json())
      .data;
    const leads = (await (await request.get("/api/v1/opportunities")).json())
      .data;
    const candidates = leads
      .filter(
        (lead: {
          producer_id: string;
          material_key: string;
          geographic_distance_km: string;
        }) =>
          lead.producer_id === pilotReference.origin &&
          lead.material_key === "ferrous_filings" &&
          Number(lead.geographic_distance_km) > 1,
      )
      .slice(0, 2);
    expect(candidates).toHaveLength(2);
    const producer = facilities.find(
      (facility: { id: string }) => facility.id === candidates[0].producer_id,
    );
    await page.goto("/");
    await expect(page.locator(".facility-marker")).toHaveCount(486);
    await page.getByLabel(t("Search facilities")).fill(producer.name);
    await page.locator(".selected-strip").getByRole("button").click();
    await expect(
      page.getByText(t("Historical aggregate"), { exact: true }).first(),
    ).toBeVisible();
    await page
      .getByRole("button", {
        name: t("Explore candidate opportunities"),
        exact: true,
      })
      .click();
    await expect(page.getByLabel(t("Filter by facility"))).toHaveValue(
      producer.id,
    );
    for (const lead of candidates) {
      const consumer = facilities.find(
        (facility: { id: string }) => facility.id === lead.consumer_id,
      );
      await page.getByLabel(t("Search opportunities")).fill(consumer.name);
      await page
        .locator(".opportunity-list button")
        .filter({ hasText: consumer.name })
        .first()
        .click();
      await page
        .getByRole("button", { name: t("Evaluate opportunity"), exact: true })
        .click();
      await expect(page.locator('select[name="proposed_origin"]')).toHaveValue(
        lead.producer_id,
      );
      await expect(
        page.locator('select[name="proposed_destination"]'),
      ).toHaveValue(lead.consumer_id);
      await expect(page.locator('input[name="quantity_tonnes"]')).toHaveValue(
        "",
      );
      await page
        .getByRole("button", {
          name: t("Use hypothetical example inputs"),
          exact: true,
        })
        .click();
      const pending = page.waitForResponse((response) =>
        response.url().endsWith("/api/v1/scenarios/evaluate"),
      );
      await page
        .getByRole("button", { name: t("Calculate scenario"), exact: true })
        .click();
      const response = await (await pending).json();
      expect(response.meta.fixture).toBe(false);
      expect(response.data.status).toBe("complete");
      expect(
        Number(response.data.environment.transport_delta_kg_co2e),
      ).toBeCloseTo(
        1.18 *
          (Number(response.data.route.distance_km) -
            Number(response.data.baseline_route.distance_km)),
        8,
      );
      await expect(page.locator(".result-kpis article")).toHaveCount(3);
      await expect(page.locator(".transport-comparison")).toHaveCount(3);
      await expect(
        page.getByRole("figure", { name: t("Travel time comparison") }),
      ).toContainText(t("min"));
      await expect(
        page
          .getByText(
            t(
              "Modelled estimates only, not verified commercial gains or realized emissions savings.",
            ),
            { exact: true },
          )
          .first(),
      ).toBeVisible();
      if (lead === candidates[1])
        await page.screenshot({
          path: testInfo.outputPath(`evaluation-${locale}.png`),
          fullPage: true,
        });
      await page
        .getByRole("button", { name: t("Back to opportunities"), exact: true })
        .click();
    }
    await page.getByLabel(t("Economic ranking")).selectOption({ index: 1 });
    await expect(
      page
        .locator(".economic-status")
        .filter({ hasText: `${t("Economic rank")} 1` }),
    ).toHaveCount(1);
    await expect(
      page
        .locator(".economic-status")
        .filter({ hasText: `${t("Economic rank")} 2` }),
    ).toHaveCount(1);
    expect(
      await page
        .locator(".economic-status")
        .filter({ hasText: t("Not economically ranked") })
        .count(),
    ).toBeGreaterThan(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(locale === "tr" ? 390 : 1440);
    await page.screenshot({
      path: testInfo.outputPath(`ranking-${locale}.png`),
      fullPage: true,
    });
    await page
      .getByRole("button", {
        name: t("Clear session evaluations"),
        exact: true,
      })
      .click();
    await expect(
      page.locator(".economic-status").filter({ hasText: t("Economic rank") }),
    ).toHaveCount(0);
    expect(
      (await (await request.get("/api/v1/opportunities")).json()).data.every(
        (lead: { evaluation: unknown }) => lead.evaluation === null,
      ),
    ).toBe(true);
  });
}

test("opt-in standalone pilot demonstration reproduces the verified calculation reference", async ({
  page,
}, testInfo) => {
  await page.goto("/#3");
  await expect(page.locator('input[name="quantity_tonnes"]')).toHaveValue("");
  await page
    .getByRole("button", {
      name: "Load hypothetical pilot demonstration",
      exact: true,
    })
    .click();
  const pending = page.waitForResponse((response) =>
    response.url().endsWith("/api/v1/scenarios/evaluate"),
  );
  await page
    .getByRole("button", { name: "Calculate scenario", exact: true })
    .click();
  const { data } = await (await pending).json();
  expect(data.status).toBe("complete");
  expect(Number(data.baseline_route.distance_km)).toBeCloseTo(49.1384, 3);
  expect(Number(data.route.distance_km)).toBeCloseTo(42.1024, 3);
  expect(Number(data.economics.system_net)).toBeCloseTo(257.18, 2);
  expect(Number(data.environment.transport_delta_kg_co2e)).toBeCloseTo(
    -8.30248,
    4,
  );
  const time = page.getByRole("figure", { name: "Travel time comparison" });
  await expect(time).toContainText("min");
  const sensitivity = page.getByRole("table", { name: "Scenario sensitivity" });
  await expect(sensitivity.getByRole("row")).toHaveCount(4);
  testInfo.annotations.push({
    type: "hypothetical-pilot-reference",
    description: JSON.stringify({
      economics: data.economics,
      environment: data.environment,
    }),
  });
  await page.screenshot({
    path: testInfo.outputPath("pilot-demonstration.png"),
    fullPage: true,
  });
});

test("calculation outage cannot publish an economic rank", async ({ page }) => {
  await page.goto("/#2");
  await page
    .getByRole("button", { name: "Evaluate opportunity", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Use hypothetical example inputs",
      exact: true,
    })
    .click();
  await page.route("**/api/v1/scenarios/evaluate", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page
    .getByRole("button", { name: "Calculate scenario", exact: true })
    .click();
  await expect(page.getByRole("alert")).toHaveText(
    "Calculation service unavailable. Try again.",
  );
  await expect(page.locator(".result-kpis")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Back to opportunities", exact: true })
    .click();
  await expect(
    page.getByLabel("Economic ranking").locator("option"),
  ).toHaveCount(1);
});
