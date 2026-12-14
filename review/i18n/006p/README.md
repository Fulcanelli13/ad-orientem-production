# Portuguese workstream — 006M–006P review handoff

## Delivered
- 006M: 209 editorial Portuguese calendar-title candidates, including all 142 class I/II identities and 134 Temporale identities. The exact calendar ledger has 735 dates and 471 identities; 472 primary date groups and 356 complete date groups have title coverage. 262 identities remain held. These are editorial labels, not certified liturgical texts.
- 006N: 28 additional pinned Proper witnesses, bringing the retained review corpus to 40. Explicit engineering scenarios compose 414 slots, with one conditional Gradual slot held. 21 exact section references resolved with source ownership. Eight scenarios retain special-section review; all retain production release holds.
- 006O: standalone offline editorial workbench with 65 nominal cards, 280 canonical cue/guide entries, 245 witnessed cue identities, 40 Proper records, 23 devotional stages, 209 titles and 735 calendar dates. Side-by-side text, provenance, search, local review decisions and JSON export. Open pt-editorial-workbench.html from 006o after downloading the raw file. It is not a production Mass reader.
- 006P: Figueiredo 73-book USFM intake and synthetic qualification, including two documented Vulgate verse bridges. No actual Bible corpus imported.

## Source acquisition
Preferred candidate: Emendatio, Figueiredo, Portuguese, Lisbon 1791–1803 edition family, provider-stated CC0 and Vulgate numbering.
- https://emendatio.reverdin.eu/api/v1/bibles/pt-figueiredo-1791/index.json
- https://emendatio.reverdin.eu/scarica/pt-figueiredo-1791.usfm.zip
Actual index/archive retrieval remains blocked. Verify edition, archive digest, licence and independent verse counts before release. The intake is based on documented format and must be checked against actual downloaded bytes. It intentionally rejects unsupported USFM markers rather than silently deleting them.
Alternative source: https://scriptura.fsspx.org/pt/downloads — separate Figueiredo/Farinha edition candidate. Preserve edition identity and attribution, and distinguish third-party annotations from scripture reuse rights. Do not merge the editions.

## Qualification
- Calendar identity/date checks: 7,356/7,356
- Proper reference/composition checks: 4,969/4,969
- Workbench embedded data and simulated DOM checks: 23/23
- Synthetic Bible intake checks: 171/171
Total: 12,519/12,519 isolated assertions. No physical-device or actual browser rendering qualification, no independent liturgical or theological certification.

## Release constraints
No production deployment or changes to the integrated app, Spanish or Italian branches. Portuguese historical text and Brazilian-style interface spelling remain provisional. The latest integrated application donor remains unavailable. Holy Thursday special Canon variants, Ember Saturday conditional chants, commemorations, explicit feast-specific Prefaces, missing calendar identities, grouped Ordinary text, devotional source gaps, and the actual Bible payload remain outstanding. Workbench decisions are local review evidence, not approval signatures.

Next integration should use the real native reader and shared localisation engine after the above sources are qualified. Never silently substitute another language or edition. Preserve canonical posture, ceremonial and card boundaries.
