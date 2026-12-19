import { test, expect } from "@playwright/test";
const url =
  "https://github.com/tsenta/desktop-releases/releases/download/v0.1.7/";
test("homepage and anchor without analytics", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await page.getByText("Get the interview recorder").click();
  await expect(page.locator("#download")).toBeInViewport();
  expect(errors).toEqual([]);
});
for (const [ua, chip, file] of [
  ["Macintosh", "Apple Silicon", "Tsenta-mac-arm64.dmg"],
  ["Macintosh", "Intel", "Tsenta-mac-x64.dmg"],
  ["Windows NT 10.0", "", "Tsenta-Setup-x64.exe"],
]) {
  test(file, async ({ browser }) => {
    const page = await browser.newPage({ userAgent: ua });
    await page.goto("/");
    if (chip) {
      await expect(page.getByText("Download for")).toHaveCount(0);
      await page.getByRole("button", { name: chip }).click();
    }
    await expect(page.getByText("Download for")).toHaveAttribute(
      "href",
      url + file,
    );
    await page.close();
  });
}
for (const ua of ["Linux", "Android Mobile"])
  test(ua, async ({ browser }) => {
    const page = await browser.newPage({
      userAgent: ua,
      viewport: { width: 360, height: 800 },
    });
    await page.goto("/");
    await page.getByText("Get the interview recorder").click();
    await expect(page.getByText(/unsupported/)).toBeVisible();
    await page.getByRole("button", { name: "Windows" }).click();
    await expect(page.getByText("Download for")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
    await page.close();
  });
for (const hash of ["setup", "download"])
  test(hash + " entry and refresh", async ({ page }) => {
    await page.goto("/#" + hash);
    for (let i = 0; i < 2; i++) {
      if (i) await page.reload();
      await expect(page.locator("#" + hash + " h2")).toBeInViewport();
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(100);
    }
  });
test("selection, links, errors and responsive layout", async ({ browser }) => {
  const page = await browser.newPage({ userAgent: "Macintosh" });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "work/local.png" });
  expect(await page.locator("h1").textContent()).toBe(
    "Your interview shouldn't be a blur.",
  );
  await page.getByText("Get the interview recorder").click();
  await page.getByRole("button", { name: "Intel" }).click();
  await expect(page.locator("[aria-pressed=true]")).toHaveCount(2);
  await expect(page.locator("#setup")).toContainText(".dmg");
  const win = page.getByRole("button", { name: "Windows" });
  await win.hover();
  await expect(win).toHaveCSS("background-color", "rgb(246, 245, 244)");
  await win.click();
  await expect(page.locator("[aria-pressed=true]")).toHaveCount(1);
  await expect(page.locator("#setup")).toContainText(".exe");
  await expect(page.locator("footer")).toBeVisible();
  for (const a of await page.locator("a[href^=http]").all()) {
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", "noopener noreferrer");
  }
  for (const width of [320, 360, 375, 390, 414, 768]) {
    await page.setViewportSize({ width, height: 812 });
    for (const label of ["Download", "How it works"])
      await expect(page.locator("nav").getByText(label)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  expect(errors).toEqual([]);
  await page.close();
});
