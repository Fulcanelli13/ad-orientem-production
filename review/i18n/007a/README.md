# AO-I18N-007A — Italiano

14 December 2026. Independent review branch from the shared Spanish/calendar/prayer workstream; no production files modified. Italian standard interface (it, region hint IT) is an editorial candidate. Latin source identity and the 1962 calendar remain unchanged.

- 162 provisional UI entries in six packages; 45 share shell/Home-Calendar keys, 117 are unmapped reader/prayer/formation/Explore drafts.
- 120 provisional Italian terminology entries inherited from the shared master. 1698/1698 assertions passed in isolated V8 by evaluating the shared engine and qualification logic; not a Node or browser execution. Reproduce with `node review/i18n/007a/it-ui-qualification.test.mjs`.
- 943 upstream Mass text files; 936 Latin path matches. Prior canonical inventory: 451/471 identities have exact source paths, 18 absent, 2 mapping review; 583/735 dates have primary source paths, 566/735 have all paths. Presence is not translated content coverage.
- 21 upstream file probes retained as metadata, including the four exact canonical Holy Week r variants, all matching inventory blob identities. No text redistribution or imported rules.
- Martini Bible historic source leads (Emendatio collated NT/Lamentations; DBS full Catholic Bible metadata), original Italian 1905 catechism leads; no payload or rights approval.

## Next
1. Integrate the mapped Italian UI into the actual shared shell review adapter with explicit locale preview, EN/FR unaffected and per-module readiness gates.
2. Recover calendar headings from exact Italian source witnesses; address 20 unresolved identities, distinguish variants and commemorations.
3. Enumerate and qualify Ordinarium and Propers, acquire independently verified Scripture corpus and prayer sources. Preserve LAT/IT layout, stable card identifiers, and no implicit fallback.
4. Native editorial review, rights review, offline and mobile browser testing before production approval.
