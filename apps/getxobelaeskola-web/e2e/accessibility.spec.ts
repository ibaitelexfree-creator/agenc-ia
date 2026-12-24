import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'fs';
import path from 'path';

const REPRESENTATIVE_ROUTES = [
  { path: '/es', name: 'Home (ES)' },
  { path: '/es/courses', name: 'Courses' },
  { path: '/es/contact', name: 'Contact' },
  { path: '/es/auth/login', name: 'Login' },
];

const REPORT_PATH = path.join(process.cwd(), 'playwright-report', 'accessibility-results.json');

interface RouteA11yResult {
  route: string;
  name: string;
  violationsCount: number;
  criticalOrSeriousCount: number;
  violations: Array<{
    id: string;
    impact: string | null | undefined;
    description: string;
    nodesCount: number;
  }>;
  keyboardTabMovedFocus: boolean;
}

const collectedResults: RouteA11yResult[] = [];

test.describe('Automated Accessibility (axe-core)', () => {
  test.afterAll(() => {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(
      REPORT_PATH,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          tool: '@axe-core/playwright',
          tags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
          disclaimer: 'Automated checks cover ~30-40% of WCAG criteria; manual review is still required.',
          routes: collectedResults,
        },
        null,
        2
      )
    );
  });

  for (const route of REPRESENTATIVE_ROUTES) {
    test(`axe-core + keyboard check on ${route.name} (${route.path})`, async ({ page }) => {
      await page.goto(route.path, { waitUntil: 'load' });
      await expect(page.locator('body')).toBeVisible();

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      await page.keyboard.press('Tab');
      const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? 'BODY');
      const keyboardTabMovedFocus = activeTag !== 'BODY';

      const criticalOrSerious = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );

      collectedResults.push({
        route: route.path,
        name: route.name,
        violationsCount: results.violations.length,
        criticalOrSeriousCount: criticalOrSerious.length,
        violations: results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodesCount: v.nodes.length,
        })),
        keyboardTabMovedFocus,
      });

      expect(keyboardTabMovedFocus, `Tab should move focus on ${route.path}`).toBe(true);
    });
  }
});
