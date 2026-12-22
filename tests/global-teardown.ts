import { CoverageReport } from 'monocart-coverage-reports';
import { coverageEnabled, coverageOptions } from './coverage';

// Slår ihop coverage från alla tester och skapar rapporten i ./coverage
export default async function globalTeardown() {
  if (coverageEnabled) await new CoverageReport(coverageOptions).generate();
}
