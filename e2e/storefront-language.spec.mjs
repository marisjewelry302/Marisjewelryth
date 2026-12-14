import { expect, test } from "@playwright/test";

test("redirects Thai document requests and keeps their query string", async ({ request }) => {
  const response = await request.get("/product/sample-ring?utm_source=qa", {
    headers: { "Accept-Language": "en;q=0.7, th-TH;q=0.9" },
    maxRedirects: 0
  });

  expect(response.status()).toBe(307);
  expect(response.headers().location).toMatch(/\/th\/product\/sample-ring\?utm_source=qa$/);
  expect(response.headers()["cache-control"]).toContain("no-store");
});

test("keeps English as the fallback and honors explicit Thai URLs", async ({ request }) => {
  const headers = { "Accept-Language": "fr-FR, fr;q=0.9, th;q=0" };
  for (const path of ["/about-us", "/th/about-us"]) {
    const response = await request.get(path, { headers, maxRedirects: 0 });
    expect(response.status()).toBe(200);
  }
});

test.describe("Thai browser", () => {
  test.use({ locale: "th-TH" });

  test("remembers a manual language change across visits", async ({ page, isMobile }) => {
    await page.goto("/about-us?utm_source=qa#details");
    await expect(page).toHaveURL("/th/about-us?utm_source=qa#details");
    await expect(page.locator("html")).toHaveAttribute("lang", "th");
    await page.getByRole("button", { name: "เฉพาะที่จำเป็น", exact: true }).click();

    if (isMobile) await page.locator(".mobile-menu-toggle").click();
    await page.getByRole("link", { name: "English", exact: true }).click();
    await expect(page).toHaveURL("/about-us?utm_source=qa#details");

    await page.goto("/shipping");
    await expect(page).toHaveURL("/shipping");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    if (isMobile) await page.locator(".mobile-menu-toggle").click();
    await page.getByRole("link", { name: "ภาษาไทย", exact: true }).click();
    await expect(page).toHaveURL("/th/shipping");

    await page.setExtraHTTPHeaders({ "Accept-Language": "en-US" });
    await page.goto("/about-us");
    await expect(page).toHaveURL("/th/about-us");
  });
});
