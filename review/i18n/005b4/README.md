# AO-I18N-005B4 — Principal celebration recovery and actual preview

14 December 2026. Review-only. No production promotion.

## Recovery

40 new pinned source blobs, 36 additional simple heading candidates. 95 total distinct source witnesses, 85 heading candidates, 359 matching paths unread, 10 witnessed identities held, 15 absent paths, two special mappings. All 471 identities and 735 date records retained; all primary heading candidates available on 142 dates, all primary and secondary candidates on 130 dates. The source ledger v3 retains previous holds. Holy Monday/Tuesday/Wednesday held due to multiple qualified Officium sections (even though the displayed strings agree); restored Holy Thursday has no extracted Officium section. The initial es-witnesses-lent.json records a failed call argument and is superseded by es-witnesses-lent-v2.json; it is not counted as a source witness.

3705/3705 ledger qualification assertions passed in isolated V8. No edition or rights approval.

## Actual integrated application candidate

Baseline: Ad-Orientem-AO-I18N-005B-review.zip, SHA256 a1db10dff887a0bfd79aecd122e60e6e2127aabbbe1372d8f028b104eb78a443.
Candidate: Ad-Orientem-AO-I18N-005B4-review.zip, SHA256 8795aeb1fec749fb19c57daec0a45512fce3870447a9eb3c49fdea906c381aed.

Builder apply-principal.py and principal-headings.tsv read back from GitHub and matched the local Git blob hashes cc36a022a6342713b8bc55ff06a48d36bac7d49d and 5fb935eb9b2b396a53476c182b9f71a9343e234f respectively. Reproduction: python apply-principal.py BASELINE.zip OUTPUT.zip. The build verifies the exact archive, calendar data and canonical identity snapshot. All 36 newly recovered candidates matched exact single-primary identity, English title, rank and colour on 72 dates; detailed records checked where present. Existing seven preview dates remain, giving 79 date-specific entries. Other earlier recovered headings and editorial candidates remain staged, not wired into this build. Preview continues to use the existing guarded date-title overlay and shared resolver. No canonical liturgical source, rule, prayer, or Scripture modified.

Archive 524 files, 520 unchanged by byte comparison. Only four modified: assets/ao-i18n-shell-review.js (new SHA256 f6810b9969dd3da8c3183277191ab51228b15df0967f2111068557948b73d085), index.html (bdd599c5a73290e1723a1d5429f843a12fc9202f14b99f68c3eb5abe69070776), home.html (08373d68b18e5325bc6f1b71746585b2ef88d69a96dcbfa7b817faf16febad9d), offline-worker.js (27e7f4e3989eb4f9f458267771bc56e8728712bb2cfbfef01259c03c50d2fd8c).

Actual Node 22 VM synthetic-DOM qualification: 724/724 calendar assertions (including 59 prior calendar regression assertions) and 683/683 shell assertions (including 467 offline byte/hash checks). 1407/1407 application checks plus 3705 ledger assertions = 5112/5112 executed assertions, counting the calendar suite only once. Real browser, physical devices and service worker installation not executed. Candidate and reproducible patch/test archives delivered in conversation, not uploaded in full to GitHub.

## Next

Recover remaining principal Class I/II and Sundays and apply separately reviewed existing editorial labels and recovered Advent/January headings. In parallel begin Spanish prayer source acquisition and qualification, preserving Latin and prayer stages. Reconcile with the newer integration donor before production activation. No new dependencies, deployment or expenditure.
