# AO-I18N-005C2 — Spanish prayer-reader interface and source qualification

Review only, 14 December 2026.

## Integrated application

84 provisional interface labels added through the existing shared localisation resolver. Spanish UI preview is scoped to Angelus/Regina Caeli and Rosary routes; existing English/French content language is independent. Angelus stage titles, posture/gesture labels, settings and recitation controls translated. Rosary prayer captions, mystery set titles and all 15 mystery names translated, with explicit text-language notices. No source prayer text, Scripture, bead order, meditation, art or ceremonial data replaced. UI still partially bilingual, including some legacy auxiliary surfaces; no public Spanish prayer reader release.

524 files, 516 unchanged, eight modified. Exact base SHA256 7794bec991e749b51b86e84f8f3a5221de27779cceeb4e7f2d76f0fcc10aa185; candidate SHA256 3ad28fc5ad4b74bd8182cbe9fea96fed39ec5b95856e9c4e75624c7fd1cac47a. Rebuild byte-identical; zip integrity passed. Shared prayer-ui.js read back from GitHub matches local Git blob c514008bc8f75465cf4736aec159c8fc42994489. Local archive includes reproducible apply-prayer-ui.py (Git blob 267cc0879435dfa2f48d43115b150a88a0471484), prayer-test.mjs (Git blob 92499a53e575951dca96732786bb8b17059bf2a5), shell/calendar regression scripts and full result records. Full application and patch archives delivered in conversation, not committed in full here.

## Qualification

5432/5432 prayer checks; actual Angelus renderer in Node VM synthetic DOM, 576 combinations (8 dates x 3 occasions x 3 form choices x 2 content languages x 2 recitation modes x 2 conclusion settings); actual Rosary sequence and label function tests, not full DOM animation. Preserve all 78 existing Rosary steps, 53 Ave Maria steps, five decades, 15 mystery titles, original prayer and meditation corpus, Latin stage text, gesture, art and bells. 857/857 shell checks (58 routes x 3 new preview/language gate checks plus historical regression), 5888/5888 calendar checks. Total 12177/12177 executed assertions. No browser, physical device or real service-worker installation qualification. 467 offline file hashes/lengths checked.

## Spanish prayer sources

Four supplemental witnesses acquired, extending the 17 previous candidate slots to 21/22 known source mapping slots. Angelus Ecce and Verbum exchanges from Vilariño, Devocionario completo (Bilbao 1923), printed p. 10, parsed PDF lines 168–172 and parallel transcription. Sign of Cross from secondary transcription citing p. 9. Fatima prayer from the Sanctuary's official Spanish page, concise variant. All remain held for edition/rights/editorial qualification; no text release. PDF screenshots unavailable; parsed historical excerpts are not independently verified page images. Divinum auxilium Amen-only reply remains unresolved. Historical daily-prayer leads remain available; no full daily prayer package claimed.

## Bible

Emendatio edition identified as Torres Amat, Barcelona, Montaner y Simón 1883–1884, 73 books, Vulgate versification, CC0-1.0 indicated by provider. https://emendatio.reverdin.eu/en/bibles/es-torres-amat-1884/ ; license https://emendatio.reverdin.eu/en/licenza/. Full JSON acquisition attempted at https://emendatio.reverdin.eu/scarica/es-torres-amat-1884.json; web access failed and container DNS failed. No bytes acquired or validated. Do not substitute another edition or infer complete corpus from metadata.

Next: verify exact historical prayer edition and rights, resolve conclusion, native editorial review, wire reviewed prayer packages under authoritative content gate; recover actual Bible bytes and validate book/chapter/verse mappings. Reconcile latest liturgical integration donor. No production deployment, new dependencies or costs.
