import type { CoverageReportOptions } from 'monocart-coverage-reports';

// Inställningar för coverage-rapporten (används av fixtures.ts, setup och teardown)
export const coverageOptions: CoverageReportOptions = {
  name: 'Questlog – E2E coverage',
  outputDir: './coverage',
  reports: ['v8', 'console-details'],
  entryFilter: (entry) => entry.url.includes('/src/') && !entry.url.endsWith('.css'),
  sourcePath: (filePath, info) => {
    if (!filePath.includes('/') && info.distFile) {
      return info.distFile.slice(info.distFile.indexOf('src/'));
    }
    return filePath;
  },
};

// Coverage samlas bara in när man kör `npm run test:coverage`
export const coverageEnabled = !!process.env.COVERAGE;
