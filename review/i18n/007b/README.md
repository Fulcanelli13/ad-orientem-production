# AO-I18N-007B — Italian calendar and review adapter

14 December 2026. Review only. No production change.

- All 735 date rows and 471 celebration identities reconstructed from the common pinned canonical date map, matched exactly by identity to the Italian source inventory. 451 exact paths, 18 missing paths, two unresolved identity mappings. Primary paths available on 583 dates; all paths on 566.
- 16 inspected Italian files match pinned inventory blobs. Their headers are Latin metadata, not Italian translations. January 1 uses the canonical 1962 Octave of Christmas display wording, not the older Circumcision source heading.
- 139 provisional Italian editorial labels for the 142 Class I/II identities; the three withheld are Nat1-1, 05-11r and Pasc6-6 (absent exact paths). 252 dates have all primary identity labels, 212 dates have both primary and secondary labels. No claim of translated Mass propers. Canonical rank, colour, precedence, and source texts unchanged.
- Additive Italian preview adapter consumes the existing 45 mapped shell/Home-Calendar UI labels and the date ledger. Requires explicit locale query, matching trusted canonical snapshot and exact ordered primary/secondary identities. Missing labels remain unavailable; no implied translation or automatic fallback. Legacy readers remain unavailable in Italian. No modifications to existing Spanish adapter.
- 9969/9969 assertions passed in isolated V8 executing the engine and adapter with the qualification logic (not Node or browser); covers 735 date guards, exact output, locale isolation and mismatched identities. Reproduce with node review/i18n/007b/it-preview-adapter.test.mjs.
- The integrated donor archive was not recovered from the available file search; adapter is implemented and tested independently, not wired into the integrated HTML or offline worker. No release, deployment or rights approval.

Next: expand Class III/IV Italian labels with exact identity review, resolve missing paths, inspect Ordinary source variants, then integrate into a verified cumulative donor archive. Do not treat provisional editorial titles as source translations.
