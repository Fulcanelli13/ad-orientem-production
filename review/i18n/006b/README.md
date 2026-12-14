# Portuguese review milestones — AO-I18N-006B/C/D

Status: REVIEW ONLY. No live release, native-language signoff, or canonical text import.

## 006B — UI
162 provisional pt-BR labels across six packages. The shell (21) and Home/Calendar (24) match the existing Spanish preview key contracts; 117 additional labels are unmapped drafts for Mass, prayer, formation and Explore.
The adapter supports explicit Portuguese review selection and keeps legacy module routing EN/FR. No production language preference or authoritative content activation.
Qualification: 1139/1139 assertions passed in isolated V8 using exact GitHub-retrieved sources, with ES module imports/exports adapted for the harness. Node runner supplied but not independently executed; browser, actual donor, offline and device qualification remain outstanding.
Engine blob e7f12a8a19c3132bbfadf95841db662d8b6655c9
Adapter blob 5255f0f78bc37d7c3d37fb186f74cef0fd65e539
Packages blob 57dad7e0e57031dcb4a873fdab9ee07460d13787
Qualification blob 11354961f7a952daf0d21ea6f528d6c8f800b4ad
Reproduce: node review/i18n/006b/pt-qualification.test.mjs

## 006C — Ordinary
Four Portuguese Ordo source files retrieved at upstream commit 1766e470e44d124eca3079e84709862ee8dfc7e0 and compared to Latin. Ordinary text 31,307 characters; 32 preface/Canon sections vs 35 Latin; 44 shared prayer section keys (Portuguese has additional title keys); three suffrage keys vs 25 Latin. Missing preface/Canon file labels Adv_, Adv and Chrismatis need applicability review, not automatic supplementation. Ordinary headings are not the production 65-card identities. Comment.txt unresolved in both languages. Never import source rubrics as authoritative.

## 006D — Calendar
Twelve principal source files retrieved at the same upstream commit; all blob identifiers match the earlier Portuguese tree inventory. Source existence and raw headings are not complete Mass text qualification. Good Friday and Easter Vigil r-variants have three section headings each and require dedicated rite resolution. Larger initial scan did not complete; only the persisted twelve-file audit is claimed.

## Bible
Figueiredo remains the intake candidate. Provider public catalogue, method and general CC0 declaration checked; the actual full archive/index could not be retrieved in this pass. No payload, canon/verse validation or Scripture import.

## Next
Acquire the actual integrated application donor; connect and test Portuguese preview without changing shared production behavior. Map the Ordinary to exact canonical 65-card identities and preserve all variants, ceremony, responses, bells and posture. Expand the principal source audit in bounded batches, with explicit unresolved redirects and authoritative 1962 edition/rights gates.
