import { CoverageReport } from 'monocart-coverage-reports';
import { coverageEnabled, coverageOptions } from './coverage';

// Rensar gammal coverage-data innan testerna körs
export default async function globalSetup() {
  if (coverageEnabled) new CoverageReport(coverageOptions).cleanCache();
}
