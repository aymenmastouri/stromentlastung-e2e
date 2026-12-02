import { defineConfig } from '@playwright/test';

/**
 * Läuft gegen den lokalen Stapel (scripts/stromentlastung.sh start): Keycloak
 * auf 9091, die vier Dienste, die Oberfläche auf 4202. Die Tests melden sich
 * mit den gesäten Konten an; ein frischer Start ist die einzige Vorbereitung.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 180_000,
  retries: 0,
  workers: 1,
  // Die JUnit-Datei liest die Prüfung eines Laufs (Runbook-Schritt E2E, `result`).
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'reports/junit.xml' }]],
  use: {
    // Das installierte Google Chrome statt eines Playwright-Builds: kein Download nötig.
    channel: 'chrome',
    baseURL: 'http://localhost:4202',
    screenshot: 'only-on-failure',
    locale: 'de-DE',
  },
});
