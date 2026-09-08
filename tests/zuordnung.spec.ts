import { expect, test } from '@playwright/test';

import { KONTO, anmelden } from './konten';

/** Zuordnung nach § 15 StromStV (Fachkonzept R-02): nur begünstigte Abschnitte lassen sich bestätigen. */
test('ein Handelsabschnitt kann nicht bestätigt, aber abgelehnt werden', async ({ browser }) => {
  const wagner = await anmelden(browser, KONTO.wagner, '/zuordnungen');
  const karte = wagner.locator('section.card').filter({ hasText: 'U-005 · 2026' });
  await karte.getByLabel('Entschiedener Abschnitt').selectOption('G');
  await karte.getByLabel('Begründung').fill('Schwerpunkt im Handel');
  await karte.getByRole('button', { name: 'Bestätigen' }).click();
  await expect(wagner.getByRole('status')).toHaveText(/nicht begünstigt/);
  await karte.getByRole('button', { name: 'Ablehnen' }).click();
  await expect(karte).toHaveCount(0);
  await wagner.getByLabel('Zustand').selectOption('ABGELEHNT');
  await expect(wagner.locator('section.card').filter({ hasText: 'U-005 · 2026' }).getByText('Abgelehnt')).toBeVisible();
  await wagner.context().close();

  const weserland = await anmelden(browser, KONTO.weserland, '/unternehmen');
  await expect(weserland.locator('tr').filter({ hasText: '2026' }).getByText('nicht begünstigt')).toBeVisible();
  await weserland.context().close();
});

test('das Fischwerk wird dem Verarbeitenden Gewerbe zugeordnet', async ({ browser }) => {
  const demir = await anmelden(browser, KONTO.demir, '/zuordnungen');
  const karte = demir.locator('section.card').filter({ hasText: 'U-012 · 2025' });
  await karte.getByLabel('Begründung').fill('Fischverarbeitung ist Verarbeitendes Gewerbe');
  await karte.getByRole('button', { name: 'Bestätigen' }).click();
  await expect(karte).toHaveCount(0);
  await demir.context().close();

  const fischwerk = await anmelden(browser, KONTO.fischwerk, '/unternehmen');
  await expect(fischwerk.locator('tr').filter({ hasText: '2025' }).getByText('begünstigt', { exact: true })).toBeVisible();
  await fischwerk.context().close();
});
