# AO-I18N-007D — Italian Ordinary and native reader composition review

14 December 2026. Review only. No production enablement or deployment.

## Delivered

- 240 original Italian editorial prayer translations against the frozen Latin Low and Sung Ordinary, identified by exact cue and block IDs and both donor blob pins. All eligible fixed prayer cues have a draft. 40 unique other cues are withheld from this baseline map: 19 Proper-owned cues, 15 ceremonial/action cues, 5 source-only/no-fixed-Latin cues, and 1 variable Gospel heading. These are not missing prayers to be synthesized.
- 65 ordinary curated LIVE display titles, 30 Simple/Missal macro titles and 11 title variants. Internal English canonical title is not overwritten; exact card ID and canonical title both required. Sanctus/Benedictus remains one card; the optional second Confiteor and separate Host and Chalice Consecrations retain their source identities.
- 15 additional editorial variant entries: six Requiem outputs (five prayer texts, one action label), four Holy Thursday Canon substitutions, four resolved Gospel headings plus the neutral unresolved heading. The actual existing resolver must own variant selection. No automatic feast inference or reintroduction of suppressed prayers.
- Twelve upstream files indexed: Latin, English, French and Italian Ordo/Prefationes/Prayers, with Git blob and line references. Italian Ordinary and Latin Ordinary each have 20 exact standalone dynamic directive occurrences; their directive sequences match. Italian Prefationes has 34 section headings, Latin 35; counts are not evidence of exact preface coverage. No upstream Italian translation text has been copied into the editorial candidate corpus; edition, redistribution rights and historical textual collation remain pending.
- Review-only Italian composition for three presentation modes. The actual pinned speaker and dialogue projection functions were reused in qualification. Public invitations and Consecration words retain Latin with Italian beneath; private prayers and chanted text respect the source policy; Simple/Missal review surfaces carry left Latin/right Italian. Three source-composite prayers retain both original cue IDs. Each family has 236 projected baseline fixed-prayer paragraphs in 83 blocks (one variable Gospel-heading block remains withheld from baseline). This is not a complete day-specific Mass.

## Executed qualification

| Suite | Assertions |
| --- | ---: |
| Ordinary exact cue and title guard | 7,676 |
| Requiem / Holy Thursday / Gospel variants | 148 |
| Actual pinned source-first and curated projector on structural fixtures | 2,160 |
| Latin–Italian surface composition against actual pinned source projection / speaker functions | 2,574 |
| Total | 12,558 |

Eight structural scenarios: Low and Sung x baseline, sequence, separated Alleluia+Sequence, and Tract. Actual donor projector produced 65/66/67/66 cards respectively, with every title resolved. Fixture Proper anchors are explicitly structural, not real prayer text. No complete canonical resolved Mass, actual browser, physical device, offline service worker or real liturgical execution tested.

All executed suites ran in isolated JavaScript V8. Node reproduction scripts are retained. For donor-dependent tests, use a local checkout of Fulcanelli13/ad-orientem at 14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a:
- node review/i18n/007d/it-ordinary-review.test.mjs <checkout>/data/presentation/reader-text-low.v1.json <checkout>/data/presentation/reader-text-sung.v1.json
- node review/i18n/007d/it-ordinary-variants.test.mjs
- node review/i18n/007d/it-curated-structure.test.mjs <checkout>
- node review/i18n/007d/it-bilingual-surfaces.test.mjs <checkout>

Those scripts were not executed in Node here; qualification used the equivalent test logic and fetched pinned donor files. The Italian text is an independent provisional translation, not a historical or ecclesiastically approved Italian edition. Native Italian editorial review, historic source comparison, rights clearance, remaining calendar identity decisions, approved Italian Propers, preface variants, dynamic responses, source-owned ritual label localisation, actual integrated donor recovery and runtime qualification remain outstanding.

## Next — 007E

Recover source-owned Italian Propers and Prefaces by exact celebration, slot and variant; compare against approved Latin and retain rights/edition evidence. Start with Advent/Christmas and the current liturgical period, then the full date ledger. Wire an Italian reader only after the appropriate date/form text package and integration gates pass. No automatic EN/FR fallback and no separate production Mass renderer.
