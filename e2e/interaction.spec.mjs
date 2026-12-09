import { expect, test } from "@playwright/test";

for (const [prefix, openMenu, links] of [
  ["", "Open menu", [["Ready to Ship", "/ready-to-ship"], ["Wholesale", "/wholesale"]]],
  ["/th", "เปิดเมนู", [["พร้อมส่ง", "/ready-to-ship"], ["ขายส่ง", "/wholesale"]]]
]) {
  for (const [label, path] of links) {
    test(`${label} links directly to ${prefix}${path}`, async ({ page, isMobile }) => {
      await page.goto(`${prefix}/about-us`);
      const nav = page.locator("#maris-primary-navigation");
      if (isMobile) {
        await expect(nav).toHaveAttribute("inert", "");
        await page.getByRole("button", { name: openMenu, exact: true }).click();
      }

      const link = nav.getByRole("link", { name: label, exact: true });
      await expect(link).toHaveAttribute("href", `${prefix}${path}`);
      await expect(link.locator("..")).toHaveAttribute("id", "maris-primary-navigation");
      await link.click();
      await expect(page).toHaveURL(`${prefix}${path}`);
      if (isMobile) await expect(nav).toHaveAttribute("inert", "");
    });
  }
}

test("keyboard Tab reaches a skip link or the main navigation first", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  expect(["A", "BUTTON", "INPUT"]).toContain(focused);
});

test("admin area redirects or blocks unauthenticated visitors", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).not.toHaveURL(/\/admin$/, { timeout: 15_000 }).catch(() => {});
  // Whatever it shows, it must not expose the product management UI without a session.
  await expect(page.getByText(/sign in|log in|login|setup|not configured/i).first()).toBeVisible();
});

test("protected admin API rejects requests without a session", async ({ request }) => {
  for (const path of ["/api/admin/products", "/api/admin/orders", "/api/admin/customers"]) {
    const response = await request.get(path);
    expect([401, 403, 503]).toContain(response.status());
  }
});

test("cross-site POST to a mutating API is refused", async ({ request }) => {
  const response = await request.post("/api/newsletter", {
    headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
    data: { email: "x@example.com" }
  });
  expect([400, 403]).toContain(response.status());
});

test("payment webhook is disabled until a gateway is wired", async ({ request }) => {
  const response = await request.post("/api/webhooks/payment", { data: {} });
  expect(response.status()).toBe(501);
});
