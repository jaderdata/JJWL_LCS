import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('unhappy path - invalid credentials', async ({ page }) => {
    await page.goto('/');

    // Ensure the page loaded correctly
    await expect(page.getByRole('heading', { name: 'JJWL-LCS' })).toBeVisible();

    // Fill in the form with invalid credentials
    await page.getByPlaceholder('email@jjworldleague.com').fill('invalid@example.com');
    await page.getByPlaceholder('********').fill('wrongpassword');

    // Click the submit button
    await page.getByRole('button', { name: /SIGN IN/i }).click();

    // The error alert should display on failed auth
    await expect(page.getByText(/ERROR:/i)).toBeVisible();
  });

  test('happy path - successful login page check', async ({ page }) => {
    await page.goto('/');
    
    const emailInput = page.getByPlaceholder('email@jjworldleague.com');
    const passwordInput = page.getByPlaceholder('********');
    
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
  });
});
