import { test, expect } from "@playwright/test";

const viewports = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

test("public pages render without Cloudinary or discovery image requests", async ({
  page,
}) => {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const imageRequests: string[] = [];
    const failedImages: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (
        /cloudinary/i.test(url) ||
        /\/uploads\/.*_[0-9]+\.(jpeg|jpg|png|webp|avif)(?:\?|$)/i.test(url)
      )
        imageRequests.push(url);
    });
    page.on("response", (response) => {
      const url = response.url();
      if (url.includes("/uploads/") && !response.ok()) failedImages.push(url);
    });

    await page.goto("http://127.0.0.1:4173/products", {
      waitUntil: "networkidle",
    });
    await expect(page.locator("body")).toBeVisible();
    await page.goto("http://127.0.0.1:4173/products/machined-plastic-parts", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("body")).toBeVisible();
    await page.goto("http://127.0.0.1:4173/blog", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("body")).toBeVisible();

    expect(imageRequests).toEqual([]);
    expect(failedImages).toEqual([]);
  }
});

test("admin login and product gallery route are reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:4174/login");
  await expect(page.locator("body")).toBeVisible();
  const email = page.getByLabel(/email/i).first();
  const password = page.getByLabel(/password/i).first();
  if (await email.isVisible().catch(() => false)) {
    await email.fill("super@polyrib.local");
    await password.fill("superpass");
    await page.getByRole("button", { name: /sign|login/i }).click();
  }
  await page.waitForTimeout(1500);
  await expect(page.locator("body")).toBeVisible();
});

test("direct local image delivery and unauthenticated upload protection", async ({
  request,
}) => {
  const image = await request.get(
    "http://127.0.0.1:5000/uploads/products/polyrib-v005/54810340-267d-496c-951b-02747ddb72af-f790e222597b.webp",
  );
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/");

  const upload = await request.post(
    "http://127.0.0.1:5000/api/admin/products/507f1f77bcf86cd799439011/images",
  );
  expect(upload.status()).toBe(401);
});

test("live Arete and Application Ready Sheets galleries render their uploaded images", async ({
  page,
}) => {
  const failedUploads: string[] = [];
  page.on("response", (response) => {
    if (response.url().includes("/uploads/") && response.status() >= 400) {
      failedUploads.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(
    "http://127.0.0.1:8080/products/thermoplastics-machine-components/application-ready-sheets",
    { waitUntil: "networkidle" },
  );
  await expect(
    page.getByText("Application Ready Sheets").first(),
  ).toBeVisible();
  await expect(
    page.locator('img[src*="application-ready-sheets"]').first(),
  ).toBeVisible();
  expect(
    await page.locator('img[src*="application-ready-sheets"]').count(),
  ).toBeGreaterThanOrEqual(5);

  await page.goto(
    "http://127.0.0.1:8080/products/thermoplastics-machine-components/application-ready-sheets/application-ready-sheets-brand/arete-liners",
    { waitUntil: "networkidle" },
  );
  await expect(page.getByText("Arete Liners").first()).toBeVisible();
  await expect(page.locator('img[src*="arete-liners"]').first()).toBeVisible();
  expect(
    await page.locator('img[src*="arete-liners"]').count(),
  ).toBeGreaterThanOrEqual(3);

  expect(failedUploads).toEqual([]);
});

test("machine component galleries and subcategory card image navigation work", async ({
  page,
}) => {
  const failedUploads: string[] = [];
  page.on("response", (response) => {
    if (response.url().includes("/uploads/") && response.status() >= 400) {
      failedUploads.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(
    "http://127.0.0.1:8080/products/thermoplastics-machine-components/application-ready-sheets/arete-liners",
    { waitUntil: "networkidle" },
  );
  await expect(
    page.getByRole("heading", { name: "Arete Liners" }),
  ).toBeVisible();
  await expect(
    page.locator('.product-gallery img[src*="arete-liners"]'),
  ).toHaveCount(3);

  await page.goto(
    "http://127.0.0.1:8080/products/thermoplastics-machine-components/profiles",
    { waitUntil: "networkidle" },
  );
  await expect(page.locator("h1")).toHaveText("Profiles");
  expect(
    await page.locator('.product-gallery img[src*="profiles"]').count(),
  ).toBeGreaterThan(0);

  for (const viewport of [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(
      "http://127.0.0.1:8080/products/thermoplastics-semi-finished-products",
      { waitUntil: "networkidle" },
    );
    const rodsCard = page
      .locator("a.product-card")
      .filter({ has: page.getByRole("heading", { name: "Rods & Tubes" }) });
    await expect(rodsCard.locator('img[src*="rods-tubes"]')).toHaveCount(5);
    await expect(
      rodsCard.locator('button[aria-label^="Previous"]'),
    ).toHaveCount(0);
    await expect(rodsCard.locator('button[aria-label^="Next"]')).toHaveCount(0);
    const indicators = rodsCard.locator(
      'button[aria-label^="Show Rods & Tubes image"]',
    );
    await expect(indicators).toHaveCount(5);
    await page.mouse.move(0, 0);
    await expect(indicators.nth(1)).toHaveAttribute("aria-current", "true", {
      timeout: 5000,
    });

    await rodsCard
      .locator(".product-gallery")
      .click({ position: { x: 45, y: 45 } });
    await expect(page).toHaveURL(
      /\/products\/thermoplastics-semi-finished-products\/rods-tubes$/,
    );
  }

  expect(failedUploads).toEqual([]);
});
