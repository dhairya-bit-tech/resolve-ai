import { test, expect } from "@playwright/test";

test.describe("ResolveAI Complete Consumer Dispute Journey", () => {
  test("1. Landing page renders branding, features, and statutory disclaimers", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=ResolveAI")).toBeVisible();
    await expect(page.locator("text=India Consumer Rights")).toBeVisible();
    await expect(
      page.locator("text=Resolve consumer disputes with confidence and statutory backing")
    ).toBeVisible();
    await expect(page.locator("text=Document Intelligence")).toBeVisible();
    await expect(page.locator("text=Grounded Statutory RAG")).toBeVisible();
    await expect(page.locator("text=Formal Notice Generator")).toBeVisible();
  });

  test("2. Consumer can login via 1-click demo and reach the dashboard", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("text=Sign in to ResolveAI")).toBeVisible();

    // Click demo login button for Consumer
    await page.click("button:has-text('Consumer Demo')");
    await page.click("button[type='submit']");

    // Expect navigation to Dashboard
    await page.waitForURL("**/dashboard");
    await expect(page.locator("text=Active Disputes")).toBeVisible();
    await expect(page.locator("text=Resolved Disputes")).toBeVisible();
  });

  test("3. Consumer can register a new dispute grievance", async ({ page }) => {
    await page.goto("/login");
    await page.click("button:has-text('Consumer Demo')");
    await page.click("button[type='submit']");
    await page.waitForURL("**/dashboard");

    // Navigate to new complaint
    await page.click("a:has-text('File Complaint'), a:has-text('Start New Dispute')");
    await page.waitForURL("**/complaints/new");

    await page.fill("input[name='title']", "Defective Washing Machine Drum Breakdown");
    await page.fill("input[name='companyName']", "Apex Home Appliances Pvt Ltd");
    await page.selectOption("select[name='category']", "ELECTRONICS_AND_APPLIANCES");
    await page.fill("input[name='productName']", "Apex UltraWash 8kg");
    await page.fill("input[name='purchaseAmount']", "32990");
    await page.fill(
      "textarea[name='description']",
      "The washing machine drum motor completely seized within 2 weeks of purchase. Authorized technician verified manufacturing defect but merchant refuses refund."
    );

    // Check mandatory user verification checkbox
    await page.check("input[name='confirmStatutory']");
    await page.click("button[type='submit']");

    // Expect redirect to complaint details
    await expect(page.locator("text=Apex Home Appliances Pvt Ltd")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("text=Supporting Evidence")).toBeVisible();
  });

  test("4. Grounded AI Assistant returns statutory citations for consumer queries", async ({ page }) => {
    await page.goto("/assistant");
    await expect(page.locator("text=Consumer Rights AI Assistant")).toBeVisible();

    // Fill consumer rights inquiry
    const input = page.locator("input[placeholder*='Ask anything about consumer protection']");
    await input.fill("What is the statutory limitation period to file a consumer complaint?");
    await page.click("button:has-text('Ask Grounded AI')");

    // Verify grounded answer and statutory citation
    await expect(page.locator("text=Consumer Protection Act, 2019")).toBeVisible({ timeout: 15000 });
    await expect(page.locator("text=Section 35 / Section 69")).toBeVisible();
  });

  test("5. Administrator can access oversight analytics and knowledge sources", async ({ page }) => {
    await page.goto("/login");
    await page.click("button:has-text('Admin Demo')");
    await page.click("button[type='submit']");
    await page.waitForURL("**/dashboard");

    // Click Admin Portal link
    await page.click("a:has-text('Admin Portal')");
    await page.waitForURL("**/admin");

    await expect(page.locator("text=Administrative Oversight")).toBeVisible();
    await expect(page.locator("text=Statutory Knowledge Base")).toBeVisible();
    await expect(page.locator("text=Consumer Protection Act, 2019 (Act No. 35 of 2019)")).toBeVisible();
  });
});
