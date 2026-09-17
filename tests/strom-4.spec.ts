import { expect, test } from '@playwright/test';

import { KONTO, anmelden } from './konten';

/**
 * STROM-4: Der Säumniszuschlag der offenen Rückforderung der Ostsee Werft
 * (6.230,00 Euro, fällig am 13.03.2026) wird nach § 240 Abs. 1 Satz 1 AO auf
 * den nächsten durch 50 Euro teilbaren Betrag abgerundet (6.200,00 Euro) und
 * mit 1 Prozent je angefangenem Monat berechnet.
 */
test('[AC1] der Säumniszuschlag der Ostsee Werft ist auf 50-Euro-Schritte abgerundet', async ({ browser }) => {
  const az = 'HZA-N-9b-2024-000002';
  const wagner = await anmelden(browser, KONTO.wagner, `/antraege/${az}`);

  await expect(wagner.locator('app-zustand .badge').first()).toHaveText('Rückforderung offen');
  await expect(wagner.getByText('Änderungsbescheid')).toBeVisible();
  await expect(wagner.getByTestId('rueckstaendig')).toHaveText(/6\.230,00/);

  const faellig = new Date(2026, 2, 13);
  const heute = new Date();
  heute.setHours(0, 0, 0, 0);

  let monate = 0;
  let grenze = new Date(faellig);
  while (grenze < heute) {
    monate++;
    grenze = new Date(grenze.getFullYear(), grenze.getMonth() + 1, grenze.getDate());
  }

  const forderungCent = 623000;
  const schrittCent = 5000;
  const bemessungsgrundlageCent = Math.floor(forderungCent / schrittCent) * schrittCent;
  const zuschlagCent = Math.floor((monate * bemessungsgrundlageCent) / 100);
  const erwartet = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(zuschlagCent / 100);
  const muster = erwartet.replace(/\./g, '\\.');

  await expect(wagner.getByTestId('saeumnis-zuschlag')).toHaveText(new RegExp(muster));
  await wagner.context().close();
});
