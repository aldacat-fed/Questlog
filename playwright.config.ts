import { defineConfig, devices } from '@playwright/test';

/**
 * E2E-tester för Questlog.
 * Se https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  // Coverage: rensas före och rapport skapas efter testerna (bara med `npm run test:coverage`)
  globalSetup: './tests/global-setup.ts',
  globalTeardown: './tests/global-teardown.ts',
  fullyParallel: true,
  // Stoppa CI om någon råkat lämna kvar test.only
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Max 2 tester samtidigt lokalt, så att Vite-servern hinner med
  workers: process.env.CI ? 1 : 2,
  // Ge sidan lite mer tid att ladda (standard är 5 sekunder)
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  // Bara Chromium: snabbare körning, och appen använder inget webbläsarspecifikt
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Startar Vite automatiskt innan testerna körs
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
