import { expect, test } from '@playwright/test';

import { KONTO, anmelden } from './konten';

/** Deutsch führt, Englisch ist zur Laufzeit zuschaltbar und bleibt erhalten (Fachkonzept Kap. 10). */
test('die Oberfläche wechselt die Sprache ohne Neuladen und merkt sie sich', async ({ browser }) => {
  const page = await anmelden(browser, KONTO.wagner, '/vorgaenge');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vorgänge der Dienststelle');
  await page.getByRole('button', { name: 'Sprache wechseln' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cases of the office');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cases of the office');
  await page.getByRole('button', { name: 'Switch language' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vorgänge der Dienststelle');
  await page.context().close();
});
