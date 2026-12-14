# AO-I18N-005B2 — Systematic calendar source recovery

14 December 2026. Review-only. No application or canonical corpus changes.

## Delivered

Reusable calendar decoder and pinned source planner, a full Spanish identity/date ledger, and three complete heading-section witness batches (a2, b, c; a is superseded). The canonical input is the 006K review file at commit 71ddf08c5f359e37cb39ebe644960750a55c6463, blob 51df3b3005004f22b3c37a127d065d1bafdedb00. The Spanish source tree is pinned to 3c854c95df80b3b28d650a790d369929ffa32a09. Upstream source: https://github.com/DivinumOfficium/divinum-officium/tree/master/web/www/missa/Espanol

The planner preserves all 735 dates from 2025-11-30 to 2027-12-04 and all 471 distinct canonical identities. It round-trips compact rows, preserving separate primary and secondary groups and multiple primary formularies. It derives direct path candidates only for recognized identity forms or an explicit canonical source path. It never substitutes nearby dates, similar names or alternative editions. Generic ferias and inseparable identities are held for explicit mapping. Exact filename matches are research candidates, not proof of liturgical equivalence.

## Measured coverage

- 454 identities have a matching path in the pinned Spanish tree.
- 431 matching identities remain unread; 23 source blobs have been retrieved, yielding 22 simple single-line heading candidates and one complex held heading.
- 15 direct paths are absent; 2 identities need a different mapping.
- 587/735 dates have all primary paths present; 573/735 have all primary and secondary paths present.
- 36/735 dates have candidate headings for all primary formularies; 30/735 have them for all primary and secondary identities.
- No new headings activated in the application. No textual, edition, rights or editorial approval implied.

December 14–26, 2026: all 13 dates have primary heading candidates, including all three distinct Christmas Masses. December 16 secondary St Eusebius is held because its source Officium contains a conditional rubric and two heading variants. December 26 secondary identity lacks the direct path. December 27 Sunday primary remains unread.

## Gap priority

Generic feria (:feria:4:w) affects 118 primary date occurrences; common C10t affects 15; Nat1-1 affects 6; C10b and C10Pasc affect 4 each; C10c affects 1. Do not treat common formularies as unique saint names. Other absent paths affect secondary identities; review exact underlying source rules and explicit mappings. Source name mapping is distinct from resolving proper prayers.

## Qualification

Actual engine read-back and pinned source data executed in an isolated JavaScript harness (module exports stripped for evaluation). 3637/3637 assertions passed: global counts, 3 checks per identity, 3 checks per date including exact row round-trip, Christmas form distinction, held mappings and negative extraction/tree/witness tests. No browser, physical-device or application integration test performed. The ledger retains the summary, qualification result and original blob references; the test script is separately retained. Heading-only witnesses are excerpts of Officium sections, not complete Missal text or independently verified full-blob digests. Tree membership and pinned connector reads do not constitute licensing verification.

## Next

Recover remaining 431 matching heading files in bounded batches, resolve the high-frequency generic feria/common and Christmas-octave mappings, and qualify conditional headings against the selected 1962 resolver. Only then create an identity-based calendar overlay and independently test it against the newest integrated calendar donor. Reuse this pipeline for pt/it/de/pl, with independent pinned trees and editorial review. No production deployment, new dependency or expenditure.
