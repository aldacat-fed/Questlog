import { test as base, expect } from '@playwright/test';
import { CoverageReport } from 'monocart-coverage-reports';
import { coverageEnabled, coverageOptions } from './coverage';

// Egen version av `test`: mäter vilken JavaScript som körs i webbläsaren under varje test
export const test = base.extend({
  page: async ({ page, browserName }, runTest) => {
    const collect = coverageEnabled && browserName === 'chromium';

    if (collect) await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await runTest(page);
    if (collect) {
      const coverage = await page.coverage.stopJSCoverage();
      await new CoverageReport(coverageOptions).add(coverage);
    }
  },
});

export { expect };
