# AO-I18N-007F — Advent Ember Days, Christmas octave and Epiphany

Review increment. No production enablement, release or reader launch.

## Delivery

- 130 additional original Italian Proper-section drafts across eleven additional principal formularies plus the Christmas Dawn commemoration supplement.
- 73 sections in the Advent/Ember/Epiphany package (Wednesday 12, Friday 9, Saturday 23, Advent IV 10, Christmas Vigil 9, Epiphany 9, St Anastasia Postcommunion 1).
- 57 sections in the Sanctoral/Christmas octave package (St Thomas 11, St Stephen 15, Sunday within the octave 9, St John 11, Holy Innocents 11).
- 26 direct source-section redirects re-extracted and checked against the exact Latin source; six require archived Common witnesses (C10a, C6b, C4a and C5). The archived files come from the pinned historical tree ad8783641455bae38a8eb5782b34241a7b3ff2ef. They are not production source aliases.
- Recovered the previously withheld St Anastasia Postcommunion witness, Advent IV and Ember Wednesday Communion witness, and Holy Innocents Communion Latin text. Italian renderings are original editorial drafts.
- Cumulative package: 15 principal formulary drafts, 168 Proper sections, twelve dates of the 32-date recovery window with all primary nine-section drafts, eight with the additional ledger-level secondary-three-prayer draft criterion. Neither date metric certifies complete Masses, seasonal selection, or commemorations. Zero reader-ready dates.
- Fourteen variable Preface drafts (three Paschal, eight Marian, two Joseph, one uninterpolated Holy Spirit witness). The Holy Spirit witness stays held. Thirteen candidates can be projected only with exact matching source data and an explicitly verified selection in review.
- Six seasonal Canon fragments (five Communicantes and one Hanc igitur insertion). All held pending exact existing cue composition; not complete Canon substitutions.

## Executed qualification

| Suite | Assertions |
| --- | ---: |
| Cumulative merge and fail-closed source preview | 3,129 |
| Advent/Ember/Epiphany raw Latin witness audit | 793 |
| Christmas octave raw Latin witness audit | 689 |
| Variable Preface source and preview audit | 280 |
| Total | 4,891 |

All executed checks passed in isolated V8. The source audits independently re-fetched the 25 pinned Latin files across both batches. Source span, exact redirect target, references, prayer conclusion directives and archive revision were verified. Structural checks are not a native Italian proofreading exercise or certification of the 1962 edition.

Reproduction: `node review/i18n/007f/it-cumulative-proper-review.test.mjs`; `node review/i18n/007f/it-raw-source-audit.test.mjs <package-json> <current-upstream-checkout> <archived-upstream-checkout>`; `node review/i18n/007f/it-variable-preface-review.test.mjs <pinned-Latin-Prefationes.txt>`. These Node runners were retained, not executed here.

## Explicit holds and editorial decisions

- Ember Wednesday/Saturday additional lessons, chants, collects and Daniel canticle retained as source-section drafts. Long/short forms and posture/ceremonial timing must remain selected by the original rite engine. The erroneous Italian source OratioL4 response is not imported; the Latin Qui vivis remains in the draft's directive metadata.
- Archived C10a, C6b, C4a and C5 sections require explicit archival-witness preview and cannot be projected as ordinary resolved candidates by default.
- St Thomas Communion inherited from the Paschal donor includes seasonal Alleluias in its raw witness; non-Paschal selected rendering requires exact canonical treatment. St John archived Common text has conditional Alleluias. These are not final public readings.
- St Eusebius, the octave-day commemoration identities, several ferias, Christmas octave weekdays and remaining January formularies still require source-owner resolution. The legacy St Stephen internal commemoration references of St John and Holy Innocents do not automatically determine the 1962 date's commemorations. St Anastasia's recovered archive witness does not by itself approve the Dawn Mass.
- No Italian text approved as a historical missal translation. Native editorial review, edition and redistribution review, canonical resolved-date/slot comparison, actual integrated app and browser/mobile/offline testing are still required. The packages contain original editorial translations of the Latin, not imported third-party Italian prose. No production writes or deployment.

## Next
Recover actual canonical day results for 29 December–13 January and metadata-only Advent ferias; resolve exact source identities for the commemorations, remaining January feasts and Marian Saturday. Compose the translated prayer conclusions and authorized seasonal Canon fragments against actual resolved cues, then exercise the 65-card family on real Low/Sung/Solemn date sessions, rather than structural fixtures alone.
