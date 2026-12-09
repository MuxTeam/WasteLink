import { test, expect } from "@playwright/test";

test("real pilot profile, candidate filters, map selection and Turkish mobile view", async ({
  page,
  request,
}, testInfo) => {
  const source = await (await request.get("/api/v1/opportunities")).json();
  expect(source.data).toHaveLength(620);
  const first = source.data[0];
  const facilities = (await (await request.get("/api/v1/facilities")).json())
    .data;
  await page.goto("/");
  await expect(page.locator(".facility-marker")).toHaveCount(486, {
    timeout: 15000,
  });
  await page.getByLabel("Search facilities").fill(facilities[0].name);
  await expect(page.locator(".facility-marker")).toHaveCount(
    facilities.filter((f: { name: string }) =>
      f.name.toLowerCase().includes(facilities[0].name.toLowerCase()),
    ).length,
  );
  await page.getByLabel("Search facilities").fill("");
  await page.getByLabel("Filter by sector").selectOption("NACE 24.42");
  await expect(page.locator(".facility-marker")).toHaveCount(8);
  await page.goto("/#1");
  await expect(
    page.getByText("Development fixture mode", { exact: true }),
  ).toHaveCount(0);
  await page
    .getByLabel("Select facility", { exact: true })
    .selectOption(first.producer_id);
  await expect(
    page.getByText("Historical aggregate", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Sector hypothesis", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Not available inventory", { exact: true }).first(),
  ).toBeVisible();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Opportunity Explorer", exact: true })
    .click();
  await expect(
    page.getByText("620 research leads", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Filter by material").selectOption("aluminium_filings");
  await expect(
    page.getByText("99 research leads", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Geographic radius").selectOption("0");
  await expect(
    page.getByText("1 research lead", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Filter by facility").selectOption(first.producer_id);
  await expect(
    page.getByText("1 research lead", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Filter by material").selectOption("ferrous_filings");
  await expect(
    page.getByText("No opportunities found", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Filter by facility").selectOption("");
  await page.getByLabel("Filter by material").selectOption("");
  await page.getByLabel("Geographic radius").selectOption("50");
  await expect(
    page.getByText("620 research leads", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("opportunities-desktop.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "View candidate on map" }).click();
  await expect(
    page.getByRole("heading", { name: "Industrial Map", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Hide candidate connection" }),
  ).toBeVisible();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Opportunity Explorer", exact: true })
    .click();
  await page.getByLabel("Switch language").click();
  await expect(page.getByLabel("Malzemeye göre filtrele")).toBeVisible();
  await expect(
    page.getByText("Düşük güven", { exact: true }).first(),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("opportunities-tr-mobile.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("live simulator sends explicit assumptions to the registered calculation API", async ({
  page,
}, testInfo) => {
  await page.goto("/#3");
  await page.getByLabel("Material quantity (tonnes)").fill("10");
  await page
    .getByRole("combobox", { name: "Analysis period", exact: true })
    .selectOption("batch");
  await page
    .getByLabel("Assumptions", { exact: true })
    .fill(
      "Browser integration reference only; not verified stock, demand or actual savings.",
    );
  const pending = page.waitForResponse((r) =>
    r.url().endsWith("/api/v1/scenarios/evaluate"),
  );
  await page
    .getByRole("button", { name: "Calculate scenario", exact: true })
    .click();
  const response = await pending;
  expect(response.status()).toBe(200);
  const result = await response.json();
  expect(result.data.status).toBe("incomplete");
  expect(result.data.route.distance_km).toBeNull();
  expect(result.data.economics.system_net).toBeNull();
  await expect(
    page.getByText("Incomplete comparison", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("The calculation endpoint is awaiting API registration."),
  ).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath("simulator-live.png"),
    fullPage: true,
  });
  await page.getByLabel("Switch language").click();
  await expect(
    page.getByText("Eksik karşılaştırma", { exact: true }),
  ).toBeVisible();
});

test("live opportunity errors are explicit and retry does not substitute fixtures", async ({
  page,
}) => {
  await page.route("**/api/v1/opportunities?**", (route) =>
    route.fulfill({
      status: 503,
      json: { error: { code: "DATA_UNAVAILABLE" } },
    }),
  );
  await page.goto("/#2");
  await expect(page.getByRole("alert")).toContainText(
    "Opportunity service unavailable",
  );
  await expect(
    page.getByText("Development fixture", { exact: true }),
  ).toHaveCount(0);
  await page.unroute("**/api/v1/opportunities?**");
  await page
    .getByRole("button", { name: "Retry connection", exact: true })
    .click();
  await expect(
    page.getByText("620 research leads", { exact: true }),
  ).toBeVisible();
});

test("simulator uses configured road routes and explicit hypothetical costs without inventing emissions", async ({
  page,
  request,
}, testInfo) => {
  const facilities = (await (await request.get("/api/v1/facilities")).json())
    .data;
  await page.goto("/#3");
  await page.getByLabel("Material quantity (tonnes)").fill("10");
  await page
    .getByRole("combobox", { name: "Analysis period", exact: true })
    .selectOption("batch");
  await page
    .getByLabel("Common transport boundary")
    .fill(
      "One loaded leg, equal hypothetical input mass; integration reference only.",
    );
  for (const [name, value] of [
    ["baseline_origin", facilities[0].id],
    ["baseline_destination", facilities[10].id],
    ["proposed_origin", facilities[0].id],
    ["proposed_destination", facilities[20].id],
  ]) {
    await page.locator(`select[name=${name}]`).selectOption(value);
  }
  await page.getByLabel("Processing yield (0 to 1)").fill("0.8");
  await page.getByLabel("Substitution ratio", { exact: true }).fill("0.5");
  await page.getByLabel("Residual waste (tonnes)").fill("2");
  await page.getByText("Economic inputs", { exact: true }).click();
  await page
    .getByRole("combobox", { name: "Currency", exact: true })
    .selectOption("EUR");
  for (const [name, value] of [
    ["disposal_per_tonne", "12"],
    ["virgin_material_per_tonne", "40"],
    ["processing_per_tonne", "3"],
    ["transport_per_tonne_km", "0.5"],
    ["transfer_per_tonne", "2"],
    ["extra_cost", "4"],
  ]) {
    await page.locator(`input[name=${name}]`).fill(value);
  }
  await page
    .getByRole("combobox", { name: "Transport payer", exact: true })
    .selectOption("producer");
  await page
    .getByRole("combobox", { name: "Processing payer", exact: true })
    .selectOption("consumer");
  await page
    .getByLabel("Assumptions", { exact: true })
    .fill(
      "Hypothetical integration reference. Quantities and costs are user assumptions, not verified stock, prices, demand or savings. No emission factor supplied.",
    );
  const pending = page.waitForResponse((r) =>
    r.url().endsWith("/api/v1/scenarios/evaluate"),
  );
  await page
    .getByRole("button", { name: "Calculate scenario", exact: true })
    .click();
  const result = await (await pending).json();
  expect(result.data.route.status).toBe("complete");
  expect(result.data.baseline_route.status).toBe("complete");
  expect(result.data.economics.system_net).not.toBeNull();
  expect(Number(result.data.economics.system_net)).toBeCloseTo(
    Number(result.data.economics.producer_net) +
      Number(result.data.economics.consumer_net),
    8,
  );
  expect(result.data.environment.transport_delta_kg_co2e).toBeNull();
  expect(result.data.status).toBe("incomplete");
  await expect(
    page.getByText("Incomplete comparison", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("No dated emission factor supplied.", { exact: true }),
  ).toBeVisible();
  await page
    .getByText("Emission factor evidence", { exact: true })
    .filter({ hasNot: page.locator("h2") })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Use UBA reference estimate" })
    .click();
  await page
    .getByLabel("Commercial input evidence (optional)")
    .fill("Synthetic test costs only; no facility quotes supplied.");
  const withFactor = page.waitForResponse((r) =>
    r.url().endsWith("/api/v1/scenarios/evaluate"),
  );
  await page
    .getByRole("button", { name: "Calculate scenario", exact: true })
    .click();
  const calculated = (await (await withFactor).json()).data;
  expect(calculated.status).toBe("complete");
  expect(calculated.emission_factor.value).toBe("0.118");
  expect(calculated.emission_factor.scope).toContain("not publication date");
  expect(calculated.evidence[0].source_url).toContain("umweltbundesamt.de");
  expect(calculated.assumptions).toContain(
    "Synthetic test costs only; no facility quotes supplied.",
  );
  expect(Number(calculated.environment.transport_delta_kg_co2e)).toBeCloseTo(
    10 *
      0.118 *
      (Number(calculated.route.distance_km) -
        Number(calculated.baseline_route.distance_km)),
    8,
  );
  await expect(
    page.getByText("Modelled results", { exact: true }),
  ).toBeVisible();
  testInfo.annotations.push({
    type: "hypothetical-scenario-live-roads",
    description: JSON.stringify({
      quantity_tonnes: "10",
      factor_kg_co2e_per_tonne_km: calculated.emission_factor.value,
      baseline_road_km: calculated.baseline_route.distance_km,
      proposed_road_km: calculated.route.distance_km,
      economics: calculated.economics,
      environment: calculated.environment,
      warning:
        "User-assumed quantity and commercial rates, UBA fleet proxy, OSRM driving routes. Not verified inventory, truck suitability or realized benefits.",
    }),
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.screenshot({
    path: testInfo.outputPath("scenario-road-assumptions-mobile.png"),
    fullPage: true,
  });
});
