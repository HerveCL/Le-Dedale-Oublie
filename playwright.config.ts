import { defineConfig } from '@playwright/test';

// En local, si le navigateur de Playwright ne peut pas être téléchargé,
// on peut indiquer un Chrome déjà installé : PLAYWRIGHT_CHROME=/chemin/vers/chrome
const cheminChrome = process.env.PLAYWRIGHT_CHROME;

export default defineConfig({
  testDir: 'tests/parcours',
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    testIdAttribute: 'data-test',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    trace: 'off',
    launchOptions: cheminChrome ? { executablePath: cheminChrome } : {},
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
