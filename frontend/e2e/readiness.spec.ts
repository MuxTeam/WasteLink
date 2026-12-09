import { test, expect } from "@playwright/test";
import turkish from "../src/tr.json" with { type: "json" };

test("keyboard bypass, named dialog, Escape and focus restoration", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.locator(".facility-marker")).toHaveCount(486);
  expect(
    (await page.locator(".map-container").boundingBox())!.height,
  ).toBeLessThan(900);
  await expect(page.locator(".facility-marker.selected")).toBeInViewport();
  const readyMs = await page.evaluate(() => performance.now());
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to main content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const trigger = page.getByRole("button", {
    name: "About this workspace",
    exact: true,
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Built on evidence." }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  testInfo.annotations.push({
    type: "local-map-ready-ms",
    description: String(Math.round(readyMs)),
  });
});

test("Turkish mobile screens, dark theme, translated controls and readable evidence", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("wastelink.locale", "tr"),
  );
  const headings = [
    "Sanayi Haritası",
    "Tesis Analizi",
    "Fırsat Keşfi",
    "Etki Simülatörü",
  ];
  for (let screen = 0; screen < 4; screen++) {
    await page.goto(`/#${screen}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      headings[screen],
    );
    if (screen === 0)
      await expect(page.locator(".facility-marker")).toHaveCount(486);
    if (screen === 1)
      await expect(
        page.getByText("Tarihsel toplam", { exact: true }).first(),
      ).toBeVisible();
    if (screen === 2)
      await expect(
        page.getByText("620 araştırma adayı", { exact: true }),
      ).toBeVisible();
    if (screen === 3) {
      await page
        .locator("summary")
        .filter({ hasText: "Ekonomik girdiler" })
        .click();
      await page
        .locator("summary")
        .filter({ hasText: "Emisyon faktörü ve kaynağı" })
        .click();
      await expect(
        page.getByRole("button", { name: "UBA referans tahminini kullan" }),
      ).toBeVisible();
      await expect(
        page.locator('input[name="transport_per_tonne_km"]'),
      ).toHaveValue("");
    }
    const untranslated = await page.evaluate((translations) => {
      const nodes = document.createTreeWalker(
        document.querySelector("main")!,
        NodeFilter.SHOW_TEXT,
      );
      const found = new Set<string>();
      while (nodes.nextNode()) {
        const node = nodes.currentNode;
        const parent = node.parentElement;
        if (!parent?.checkVisibility() || parent.closest('[lang="en"]'))
          continue;
        const text = node.textContent?.trim() ?? "";
        if (
          text in translations &&
          translations[text as keyof typeof translations] !== text
        )
          found.add(text);
      }
      return [...found];
    }, turkish);
    expect(untranslated).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    testInfo.annotations.push({
      type: `tr-screen-${screen}-ready-ms`,
      description: String(
        Math.round(await page.evaluate(() => performance.now())),
      ),
    });
  }
  await page.getByLabel("Koyu temaya geç").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: testInfo.outputPath("simulator-tr-dark-mobile.png"),
    fullPage: true,
  });
});
