import { expect, test } from '@playwright/test';

import { KONTO, anmelden, dialogBestaetigen, handlung } from './konten';

/**
 * Änderung nach Prüfung (Fachkonzept Kap. 5, F-02, F-05): Marschhof Agrar ist
 * festgesetzt (1.650,00 Euro). Nach der Auszahlung stellt der Prüfdienst fest,
 * dass 20.000 kWh Nutzenergie an ein anderes Unternehmen gingen: 75 MWh × 20 Euro
 * − 250 Euro = 1.250,00 Euro, Rückforderung 400,00 Euro. Die Rückzahlung am
 * selben Tag liegt vor der Fälligkeit — kein Säumniszuschlag, Vorgang beglichen.
 */
test('Änderung mit Rückforderung bis zur Begleichung', async ({ browser }) => {
  const az = 'HZA-N-9b-2025-000005';

  const wagner = await anmelden(browser, KONTO.wagner, `/antraege/${az}`);
  await handlung(wagner, 'AUSZAHLUNG');
  await dialogBestaetigen(wagner);
  await expect(wagner.locator('app-zustand .badge').first()).toHaveText('Ausgezahlt');
  await wagner.context().close();

  const roth = await anmelden(browser, KONTO.roth, `/antraege/${az}`);
  await handlung(roth, 'PRUEFVERMERK');
  await roth.getByRole('dialog').getByLabel('Text').fill('Außenprüfung: 20.000 kWh Wärme an den Nachbarbetrieb geliefert.');
  await dialogBestaetigen(roth);
  await handlung(roth, 'AENDERUNG');
  await roth.getByRole('dialog').getByLabel(/Nutzenergie/).fill('20000');
  await roth.getByRole('dialog').getByLabel('Begründung').fill('Nutzenergie an ein Unternehmen außerhalb der Land- und Forstwirtschaft.');
  await dialogBestaetigen(roth);
  await expect(roth.locator('app-zustand .badge').first()).toHaveText('In Änderung');
  await roth.context().close();

  const demir = await anmelden(browser, KONTO.demir, `/antraege/${az}`);
  await handlung(demir, 'AENDERUNG_ZEICHNEN');
  await expect(demir.locator('app-zustand .badge').first()).toHaveText('Änderung zur Freigabe');
  await demir.context().close();

  const becker = await anmelden(browser, KONTO.becker, `/antraege/${az}`);
  await handlung(becker, 'AENDERUNG_FREIGEBEN');
  await expect(becker.locator('app-zustand .badge').first()).toHaveText('Rückforderung offen');
  await expect(becker.getByText('Änderungsbescheid')).toBeVisible();
  await expect(becker.getByTestId('rueckstaendig')).toHaveText(/400,00/);
  await becker.context().close();

  const rueckzahlung = await anmelden(browser, KONTO.wagner, `/antraege/${az}`);
  await handlung(rueckzahlung, 'RUECKZAHLUNG');
  await dialogBestaetigen(rueckzahlung);
  await expect(rueckzahlung.locator('app-zustand .badge').first()).toHaveText('Beglichen');
  await expect(rueckzahlung.getByTestId('saeumnis-zuschlag')).toHaveText(/0,00/);
  await rueckzahlung.context().close();
});
