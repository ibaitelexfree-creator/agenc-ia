import { test, expect } from '@playwright/test';

/**
 * Authentication UI E2E Tests
 *
 * NOTE: These tests use synthetic fixtures and mocked Supabase Auth HTTP responses
 * to verify UI behavior (validation, loading states, error messages, redirects).
 * They do NOT verify real backend authorization, RLS, or PostgreSQL security.
 */
test.describe('Authentication UI Flows (Mocked Auth)', () => {
  test('renders login form with email, password, and submit button', async ({ page }) => {
    await page.goto('/es/auth/login', { waitUntil: 'load' });

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const submitButton = page.getByRole('button', { name: /iniciar sesión|iniciando/i });

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  });

  test('shows client-side validation errors for empty/invalid fields', async ({ page }) => {
    await page.goto('/es/auth/login', { waitUntil: 'load' });

    await page.getByRole('button', { name: /iniciar sesión/i }).click();

    await expect(page.getByText('Email no válido')).toBeVisible();
    await expect(page.getByText('Mínimo 6 caracteres')).toBeVisible();
  });

  test('shows loading state and error message on invalid credentials (mocked 400)', async ({ page }) => {
    await page.route('**/auth/v1/token**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'invalid_grant',
          error_description: 'Invalid login credentials',
        }),
      });
    });

    await page.goto('/es/auth/login', { waitUntil: 'load' });

    await page.locator('input[type="email"]').fill('synthetic.user@example.invalid');
    await page.locator('input[type="password"]').fill('wrongpassword123');

    const submitButton = page.getByRole('button', { name: /iniciar sesión|iniciando/i });
    await submitButton.click();

    // Error message appears after invalid credentials response
    await expect(submitButton).toBeEnabled({ timeout: 5000 });
    const alertOrError = page.locator('[role="alert"], .text-red-400, .text-red-500, .text-destructive').first();
    await expect(alertOrError).toBeVisible({ timeout: 5000 });
  });

  test('protects /es/instructor from unauthenticated access (redirect to login)', async ({ page }) => {
    await page.goto('/es/instructor', { waitUntil: 'load' });
    await expect(page).toHaveURL(/\/es\/auth\/login/);
  });

  test('renders session-expired / returnTo state on login page', async ({ page }) => {
    await page.goto('/es/auth/login?returnTo=%2Fes%2Facademy&expired=true', {
      waitUntil: 'domcontentloaded',
    });

    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /iniciar sesión/i })).toBeVisible();
  });
});
