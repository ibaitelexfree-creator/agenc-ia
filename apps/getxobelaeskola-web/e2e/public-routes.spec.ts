import { test, expect } from '@playwright/test';

const PUBLIC_ROUTES = [
  { path: '/es', name: 'Home (ES)' },
  { path: '/eu', name: 'Home (EU)' },
  { path: '/es/courses', name: 'Courses' },
  { path: '/es/experiences', name: 'Experiences' },
  { path: '/es/rental', name: 'Rental' },
  { path: '/es/club', name: 'Club' },
  { path: '/es/contact', name: 'Contact' },
  { path: '/es/auth/login', name: 'Login' },
  { path: '/es/auth/register', name: 'Register' },
];

test.describe('Public Routes Smoke & Navigation', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route.name} (${route.path}) renders without server error`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });

      const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' });
      expect(response, `Expected response for ${route.path}`).not.toBeNull();
      expect(response!.status(), `Expected < 500 for ${route.path}`).toBeLessThan(500);

      await expect(page.locator('body')).toBeVisible();
      const title = await page.title();
      expect(title.length, `Expected non-empty title for ${route.path}`).toBeGreaterThan(0);
      expect(pageErrors, `Uncaught page errors on ${route.path}`).toEqual([]);
    });
  }
});
