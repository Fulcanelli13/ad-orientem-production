# AO-I18N-005B3 — Calendar recovery expansion

14 December 2026. Research-only extension of 005B2. No application or canonical data changes.

## Results

32 additional pinned Spanish source blobs acquired; 55 total distinct source witnesses. 27 additional single-heading candidates; 49 total. Five new files held: Latin heading (12-29), title/identity discrepancies (01-01 and 01-05), qualified section (01-13) and inline historical variant (01-14). The previously held St Eusebius remains held. The stricter extractor recognizes qualified Officium headers in new witness batches; earlier 005B2 witnesses are carried forward rather than independently re-extracted with the new parser. Supersede d/e witness batches with d2/e2. 399 matching paths remain unread; 15 paths absent and two special mappings remain. 70/735 dates have all primary source heading candidates; 62/735 have all primary and secondary heading candidates. These are source candidates, not approved translations.

## High-frequency display labels

Seven provisional editorial labels cover six previously unmapped or missing-path identities. Independent inspection of the actual 005B donor calendar compact snapshot matched all 148 occurrences against exact English title/rank and, where applicable, colour. This covers 118 generic feria dates (117 generic titles plus one after the fifth Sunday of Easter), six Christmas octave ferias and 24 BVM common formularies. Generic feria uses the existing day colour (80 green, 33 white, five violet); the colour embedded in its identity must not override the actual day. Latin incipits Vultum Tuum and Salve, Sancta Parens remain unchanged. 66 of those 148 dates also have secondary identities, which are not solved by these labels. 148 editorial candidates plus 70 source-heading-complete primary dates represent 218 potential primary display dates (29.66%); not all are fully translated days. No source alias or proper text created. Both C10 paths and Nat1-1 were absent in the inspected Spanish and Latin source trees; no nearby source substituted.

Donor home-calendar.data.js SHA-256 13ec03eda5d094636f1623c09971ad8d4c2b6917c7eaec3caa3f136b05872437. Donor canonical identity Git blob 51df3b3005004f22b3c37a127d065d1bafdedb00 matches the pinned 006K record. Python inspection verified 148/148 display label match occurrences, not browser rendering.

## Multilingual inventory

Portuguese: 427/471 matching paths; 560/735 dates have all primary paths present; 525/735 all primary and secondary. Italian: 451/471; 583/735; 566/735. Both are path inventory only; no translated headings extracted in this phase. Spanish: 454/471; 587/735; 573/735.

## Tests and gates

Read back exact GitHub module and data, executed 3664/3664 structural/behavioral assertions in isolated V8 (exports stripped for evaluation); test runner retained. All 471 identity keys/source pins and 735 date primary/secondary mappings preserved. Negative tests reject wrong witnesses, duplicates, conditional headers, invalid preview display bindings, and default non-preview access to editorial labels. Prior 3637 tests remain historical, not rerun. No Node test runner execution, browser, actual reader integration or physical-device qualification. No production release, licensing approval, canonical text change or new expense.

Next: recover remaining Spanish headings in larger batches, qualify edition-dependent and commemoration names, reconcile and connect a shared identity-based preview adapter to the latest donor. Start Spanish prayer sources in parallel when feasible.
