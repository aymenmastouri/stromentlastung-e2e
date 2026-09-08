import { expect, test } from '@playwright/test';

import { KONTO, anmelden, dialogBestaetigen, handlung, zustand } from './konten';

/**
 * Der volle Bogen (Fachkonzept Kap. 5): Wattenmeer Ziegelei stellt für 2025 einen
 * neuen Antrag (ihr gesäter war zurückgenommen), das Hauptzollamt bestätigt die
 * Zuordnung, zeichnet, die Zeichnung gibt frei, der Bescheid liegt im Postfach,
 * die Auszahlung wird erfasst. 180.000 kWh × 20 Euro − 250 Euro = 3.350,00 Euro.
 * Braucht einen frisch gesäten Stapel (stromentlastung.sh reset && start).
 */
test('vom Antrag bis zur Auszahlung', async ({ browser }) => {
  const ziegelei = await anmelden(browser, KONTO.ziegelei, '/antraege/neu');
  await ziegelei.getByLabel(/versteuert entnommener Strom/).fill('180000');
  await ziegelei.getByLabel(/keine unerfüllte Verpflichtung/).check();
  await ziegelei.getByLabel(/kein Unternehmen in Schwierigkeiten/).check();
  await expect(ziegelei.getByTestId('festgesetzt')).toHaveText(/3\.350,00/);
  await ziegelei.getByRole('button', { name: 'Speichern' }).click();
  await expect(ziegelei).toHaveURL(/\/antraege\/HZA-N-9b-2025-\d{6}\/bearbeiten/);
  const aktenzeichen = ziegelei.url().match(/HZA-N-9b-2025-\d{6}/)![0];

  await ziegelei.getByLabel('Versorger').fill('EWE');
  await ziegelei.getByLabel('Zeitraum von').fill('2025-01-01');
  await ziegelei.getByLabel('Zeitraum bis').fill('2025-12-31');
  await ziegelei.getByLabel('Menge (kWh)').fill('180000');
  await ziegelei.getByLabel('Verwendungszweck').fill('Brennofen');
  await ziegelei.getByRole('button', { name: 'Nachweis hinzufügen' }).click();
  await expect(ziegelei.locator('table.daten').last().getByText('EWE')).toBeVisible();

  await ziegelei.goto(`/antraege/${aktenzeichen}`);
  await handlung(ziegelei, 'EINREICHEN');
  await expect(ziegelei.locator('app-zustand .badge').first()).toHaveText('Eingereicht');
  await ziegelei.context().close();

  // Sachbearbeitung: Zuordnung bestätigen, übernehmen, Festsetzung zeichnen.
  const wagner = await anmelden(browser, KONTO.wagner, '/zuordnungen');
  const karte = wagner.locator('section.card').filter({ hasText: 'U-013 · 2025' });
  await karte.getByLabel('Begründung').fill('Verarbeitendes Gewerbe, Herstellung von Ziegeln');
  await karte.getByRole('button', { name: 'Bestätigen' }).click();
  await expect(karte).toHaveCount(0);

  await wagner.goto(`/antraege/${aktenzeichen}`);
  await handlung(wagner, 'UEBERNEHMEN');
  await expect(wagner.locator('app-zustand .badge').first()).toHaveText('In Bearbeitung');
  await handlung(wagner, 'ZEICHNEN');
  await wagner.getByRole('dialog').getByLabel('Begründung').fill('Zuordnung bestätigt, Nachweise vollständig.');
  await dialogBestaetigen(wagner);
  await expect(wagner.locator('app-zustand .badge').first()).toHaveText('Zur Freigabe');
  await wagner.context().close();

  // Zeichnung: Vier-Augen-Freigabe erlässt den Bescheid.
  const becker = await anmelden(browser, KONTO.becker, '/freigabe');
  await becker.getByRole('link', { name: aktenzeichen }).click();
  await handlung(becker, 'FREIGEBEN');
  await expect(becker.locator('app-zustand .badge').first()).toHaveText('Festgesetzt');
  await expect(becker.getByText('Entlastungsbescheid')).toBeVisible();
  await expect(becker.getByTestId('festgesetzt-cent')).toHaveText(/3\.350,00/);
  await becker.context().close();

  // Antragsteller: der Bescheid liegt ungelesen im Postfach, die PDF-Datei ist abrufbar.
  const postfach = await anmelden(browser, KONTO.ziegelei, '/postfach');
  const zeile = postfach.locator('tr').filter({ hasText: `${aktenzeichen}-B1` });
  await expect(zeile.getByText('ungelesen')).toBeVisible();
  const pdf = postfach.waitForResponse((r) => r.url().includes(`/api/bescheide/${aktenzeichen}-B1/pdf`) && r.status() === 200);
  await zeile.getByRole('button', { name: 'PDF öffnen' }).click();
  expect((await pdf).headers()['content-type']).toContain('application/pdf');
  await expect(postfach.locator('tr').filter({ hasText: `${aktenzeichen}-B1` }).getByText('gelesen', { exact: true })).toBeVisible();
  await postfach.context().close();

  // Sachbearbeitung: Auszahlung erfassen.
  const auszahlung = await anmelden(browser, KONTO.wagner, `/antraege/${aktenzeichen}`);
  await handlung(auszahlung, 'AUSZAHLUNG');
  await dialogBestaetigen(auszahlung);
  await expect(auszahlung.locator('app-zustand .badge').first()).toHaveText('Ausgezahlt');
  await expect(auszahlung.locator('table.daten').filter({ hasText: 'Auszahlung' }).getByText('3.350,00')).toBeVisible();
  expect(await zustand(auszahlung)).toBe('Ausgezahlt');
  await auszahlung.context().close();
});
