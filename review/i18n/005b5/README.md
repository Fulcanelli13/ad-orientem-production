# AO-I18N-005B5 + 005C — cumulative Spanish Calendar and prayer witness review

14 December 2026. Research and review-only build. Production approval remains false.

## Calendar ledger
All 73 previously unread *matched* Class I/II identity source files were inspected by pinned Git blob (principal-01 through principal-10). 65 new simple heading candidates, eight held (five no Officium, three conditional). Cumulative v4 ledger: 735 dates, 471 identities, 454 matched paths, 168 source witnesses, 150 heading candidates, 286 matched paths unread, 18 witnessed holds, 15 absent paths, two unresolved mappings. No unread matched Class I/II identity remains; not a claim that every principal celebration is approved. All primary candidate headings available on 256 dates; all primary and secondary candidates on 222 dates. Ledger checks: 2453 + 2446 = 4899 passed.

## Integrated review archive
Exact baseline SHA256 8795aeb1fec749fb19c57daec0a45512fce3870447a9eb3c49fdea906c381aed.
Candidate SHA256 7794bec991e749b51b86e84f8f3a5221de27779cceeb4e7f2d76f0fcc10aa185.
Patch-and-qualification archive SHA256 023dfbf35a599a22f30e741d81d242c111a6caff058487e6ba4e9d11010d8fbf.
Both archives delivered separately in conversation, not committed in full. The source-candidates.tsv in this branch matches the local builder input, Git blob ac80a5a79790fe6204fa4eab5859ff0bcf7016d2. Local reproducible builder apply-calendar.py Git blob 770be45395759dcd48cdd859f8b1f9cddb8b3559 and calendar-test.mjs Git blob 825aa1329c3028f95f89325605660243bb4e4ca8 are in the patch archive, not committed here.

79 prior source preview dates +173 new source-heading dates +152 separately classified editorial dates =404/735 dates with provisional primary title preview (54.97%). The 152 comprise 118 generic ferias, 30 Christmas octave and BVM common display dates, four Christmas/All Souls aggregate dates. Contextual feria details are preserved and aggregate dates never select a Mass formulary. These are display labels, not translations of Mass propers. No approval inferred from a match. Actual donor title/rank/colour, detailed records and canonical identity snapshot are guarded. 524 files, 520 byte-identical; four modified.

Modified SHA256:
- assets/ao-i18n-shell-review.js: 212661e0e0161e8a1457ce3c2c108f068b480224b9e4ba1ef9cb1ec9701a2aac
- index.html: 89766ca199b08ea267ce77549a6a4edfd2ee54dc3595294cfd34b8646575991d
- home.html: e1e66e202676917d79d019ee63572f7dc0ae4379365cd24cc7aba9626bdf8991
- offline-worker.js: 3bafb181bd09c046614833eced669286189f8402c75faf33050a1c348446170f

Actual Node VM synthetic-DOM execution: 5888/5888 Calendar checks and 683/683 shell checks (including 467 offline inventory checks). Rebuild from exact baseline reproduced byte-identical candidate. Archive integrity checked. No browser, physical-device or real service-worker installation testing. No canonical liturgical text, rule, prayer, Scripture or identity modification. Newer liturgical integration donor reconciliation pending.

## Prayer acquisition (005C)
26 exact source sections recovered from two pinned Divinum Officium Spanish Psalterium files; stored under ../005c/es-prayer-witnesses.v1.json. Source line ranges and Git blob IDs retained, rights unverified at section level. ../005c/es-prayer-stage-map.v1.json maps 17 provisional candidate slots for Rosary, Angelus and Regina Caeli and identifies five missing/incompatible slots. 72/72 structural assertions passed. No runtime activation. Historical parallel witnesses: Catecismo Mayor de San Pio X, Madrid 1906, printed pp. 212–215 (morning, evening, work/meal offerings and devotional practice); Remigio Vilariño Ugarte, Devocionario completo, 5th ed., Bilbao 1923, printed p. 10 Angelus and pp. 9, 11–12 daily prayer leads. The latter's page images could not be verified because the host blocked rendering; not imported. Complete Angelus sequence and exact endings, sign of cross, Fatima prayer and daily prayer editions require qualification. Office variants must not silently overwrite approved prayer text.

Total current executed assertions: 4899 ledger +6571 application +72 prayer-stage structural =11542; not independent browser or liturgical approval tests. No additional expenses or deployment.