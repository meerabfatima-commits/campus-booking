import { expect, test } from "@playwright/test";

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("You have no loans yet.")).toBeVisible();

  await page.getByLabel("Equipment", { exact: true }).selectOption("1");
  await page.getByLabel("Quantity").fill("2");
  await page.getByLabel("Return date").fill(new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10));
  await page.getByRole("button", { name: "Reserve" }).click();

  // The loan ID only appears once the API has confirmed the booking.
  const loan = page.getByRole("list", { name: "Your loans" }).getByRole("listitem");
  await expect(loan).toHaveCount(1);
  await expect(loan).toContainText("Digital Oscilloscope");
  await expect(loan).toContainText("Loan ID:");
});
