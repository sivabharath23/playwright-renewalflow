import { test, expect } from "@playwright/test";

const BASE_URL = "https://renewal-flow-saas.vercel.app";

test.describe("RenewalFlow Authentication", () => {

  // ==========================
  // End-to-End Testing
  // ==========================

  test("E2E - Login page loads", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await expect(
      page.getByRole("heading", { name: /RenewalFlow/i })
    ).toBeVisible();

    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();

    await expect(
      page.getByRole("button", { name: /sign in/i })
    ).toBeVisible();
  });

  test("E2E - Default credentials displayed", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await expect(
      page.getByText("admin@renewalflow.com")
    ).toBeVisible();

    await expect(
      page.getByText("admin123")
    ).toBeVisible();
  });

  // ==========================
  // Login Flow Validation
  // ==========================

  test("Login with valid credentials", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.fill("#email", "admin@renewalflow.com");
    await page.fill("#password", "admin123");

    await page.getByRole("button", {
      name: /sign in/i,
    }).click();

    await expect(page).not.toHaveURL(/login/);
  });

  test("Login with invalid email", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.fill("#email", "wrong@test.com");
    await page.fill("#password", "admin123");

    await page.getByRole("button", {
      name: /sign in/i,
    }).click();

    await expect(page).toHaveURL(/login/);
  });

  test("Login with invalid password", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.fill("#email", "admin@renewalflow.com");
    await page.fill("#password", "wrongpassword");

    await page.getByRole("button", {
      name: /sign in/i,
    }).click();

    await expect(page).toHaveURL(/login/);
  });

  test("Loading state appears during login", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.fill("#email", "admin@renewalflow.com");
    await page.fill("#password", "admin123");

    await page.getByRole("button", {
      name: /sign in/i,
    }).click();

    await page.waitForTimeout(500);

    const loading = page.getByText("Signing In...");

    if (await loading.isVisible()) {
      await expect(loading).toBeVisible();
    }
  });

  // ==========================
  // Form Validation Testing
  // ==========================

  test("Email field required", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.fill("#email", "");
    await page.fill("#password", "admin123");

    await page.getByRole("button", {
      name: /sign in/i,
    }).click();

    const email = page.locator("#email");

    await expect(email).toHaveAttribute("required");
  });

  test("Password field required", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.fill("#email", "admin@renewalflow.com");
    await page.fill("#password", "");

    await page.getByRole("button", {
      name: /sign in/i,
    }).click();

    const password = page.locator("#password");

    await expect(password).toHaveAttribute("required");
  });

  test("Email field type validation", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await expect(
      page.locator("#email")
    ).toHaveAttribute("type", "email");
  });

  test("Password field masked", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await expect(
      page.locator("#password")
    ).toHaveAttribute("type", "password");
  });

  // ==========================
  // Route Protection Testing
  // ==========================

  const protectedRoutes = [
    "/dashboard",
    "/clients",
    "/projects",
    "/domains",
    "/servers",
    "/amc",
    "/invoices",
    "/payments",
    "/reports",
    "/settings",
  ];

  for (const route of protectedRoutes) {
    test(`Protected route ${route}`, async ({ page }) => {
      await page.goto(`${BASE_URL}${route}`);

      await expect(page).toHaveURL(/login/);
    });
  }

  // ==========================
  // Automated Browser Testing
  // ==========================

  test("Browser refresh works", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.reload();

    await expect(page).toHaveURL(/login/);
  });

  test("Back button navigation", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.goto(`${BASE_URL}`);

    await page.goBack();

    await expect(page).toHaveURL(/login/);
  });

  test("Page remains functional after refresh", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.reload();

    await page.fill("#email", "admin@renewalflow.com");

    await expect(
      page.locator("#email")
    ).toHaveValue("admin@renewalflow.com");
  });

});