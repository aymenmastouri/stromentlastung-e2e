import { Browser, Page, expect } from '@playwright/test';

/** Die gesäten Konten (Architektur Kap. 4); das Passwort ist Saatdatum, kein Geheimnis. */
export const KONTO = {
  ziegelei: 'ziegelei@stromentlastung.dev',
  marschhof: 'marschhof@stromentlastung.dev',
  fischwerk: 'fischwerk@stromentlastung.dev',
  weserland: 'weserland@stromentlastung.dev',
  nordfeld: 'nordfeld@stromentlastung.dev',
  wagner: 'wagner@stromentlastung.dev',
  demir: 'demir@stromentlastung.dev',
  becker: 'becker@stromentlastung.dev',
  roth: 'roth@stromentlastung.dev',
} as const;

/** Meldet ein Konto in einem frischen Kontext über die echte Keycloak-Maske an. */
export async function anmelden(browser: Browser, konto: string, pfad = '/'): Promise<Page> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(pfad);
  await page.locator('#username').fill(konto);
  await page.locator('#password').fill('stromentlastung');
  await page.locator('#kc-login').click();
  await expect(page.getByRole('link', { name: /Stromentlastung/ })).toBeVisible();
  return page;
}

export async function zustand(page: Page): Promise<string> {
  return (await page.locator('app-zustand .badge').first().innerText()).trim();
}

export async function handlung(page: Page, aktion: string): Promise<void> {
  await page.locator(`button[data-aktion="${aktion}"]`).click();
}

export async function dialogBestaetigen(page: Page): Promise<void> {
  await page.getByRole('dialog').getByRole('button', { name: 'Bestätigen' }).click();
}
