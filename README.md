# stromentlastung-e2e – Ende-zu-Ende-Tests

Playwright-Tests gegen den laufenden Stapel des Referenzverfahrens Stromentlastung: der volle Bogen vom Antrag bis zur Auszahlung, die Änderung mit Rückforderung bis zur Begleichung, die Zuordnungsentscheidung, der Sprachwechsel und die Barrierefreiheitsprüfung der Kernansichten mit axe (WCAG 2.1 AA). Die Tests melden sich mit den gesäten Konten über die echte Keycloak-Maske an.

```bash
# im Plattform-Repository: scripts/stromentlastung.sh reset && scripts/stromentlastung.sh start
npm ci
npm test
```

Die Tests verändern die Saat (sie stellen Anträge, entscheiden Zuordnungen, erfassen Zahlungen); vor einem erneuten Lauf sät `reset` neu.
