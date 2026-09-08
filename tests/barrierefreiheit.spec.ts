import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { KONTO, anmelden } from './konten';

/** BITV 2.0 als WCAG 2.1 AA (Fachkonzept Kap. 10): keine schweren Verstöße auf den Kernansichten. */
const ANSICHTEN: Array<[string, string]> = [
  [KONTO.nordfeld, '/'],
  [KONTO.nordfeld, '/antraege/neu'],
  [KONTO.nordfeld, '/postfach'],
  [KONTO.wagner, '/antraege/HZA-N-9b-2025-000001'],
  [KONTO.wagner, '/zuordnungen'],
  [KONTO.becker, '/freigabe'],
];

for (const [konto, pfad] of ANSICHTEN) {
  test(`${pfad} ist ohne schwere Verstöße (${konto.split('@')[0]})`, async ({ browser }) => {
    const page = await anmelden(browser, konto, pfad);
    await page.waitForLoadState('networkidle');
    const ergebnis = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const schwer = ergebnis.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(schwer.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    await page.context().close();
  });
}
