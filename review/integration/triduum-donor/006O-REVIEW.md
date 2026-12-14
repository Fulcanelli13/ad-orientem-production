# AO-INTEGRATION-006O — Bilingual ceremonial source review

Base: 006N (5b3e6b8c065e5045adac03bb1a82e24deb83b3d5). Original donor revision 14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a. Review-only; no deployment, merge, added dependencies or calendar coverage expansion.

## Executed qualification
- 7,150/7,150 bilingual composition assertions, 32 Good Friday controller scenarios, 24 Holy Thursday native Mass presentation scenarios, 2 post-Mass language scenarios. Native modules executed in an isolated JavaScript linker, not the production browser.
- 65/65 separate four-Passion source extraction checks (retained in ../coverage-candidates/march-006o-four-passions-review.json).
- 69 unique Good Friday Latin rows have EN/FR witness candidates and are consumed by the actual review adapter. Per full branch: 128 mapped row occurrences, of which 101 are aligned-source-review and 27 carry conclusion-difference review flags. 307–420 row occurrences remain Latin-only, depending on participation. These are occurrence counts, not a unique prayer count. Full parallel John Passion witnesses are displayed separately at the passage level, without inferred translated vocal turns.
- The 1962 and 2008 prayer alternatives are not silently conflated. Neither alternative's intention or prayer is automatically translated in this review adapter.
- Holy Thursday: 8 Mandatum antiphon groups plus closing dialogue/oration witness, attached to the original optional native card; not a replacement of the incomplete native spoken/chanted text. Pater source reference and missing translated final Pater responses remain unresolved; English antiphon 4 has a repeat embedded in the verse.
- Six hymn stanzas aligned to the actual HT_POST controller. The 15 stripping rows remain Latin-only: the alternate source uses Vulgate Psalm 21, the native donor uses Pian Psalm 21, and the retained French stripping section is blank. No cross-version substitution.
- Four Passion narratives in 12 passage-level language candidates, with death-pause boundaries and source provenance. Latin Matthew, Mark, Luke roles split on explicit J/C/S markers, with untagged narrator review; Good Friday original native three-voice graph remains authoritative. English and French vocal-turn collation, printed verse-by-verse collation, source transcription defects and rights remain unresolved. French Mark death pause is an editorial boundary at the exact death sentence, not a printed rubric.

## Replay
Run `node review/integration/triduum-donor/qualify-bilingual-rites.mjs` to verify the pinned donor blobs and replay the bilingual qualification logic. The Node harness is provided but was not independently executed in this session.

## Remaining
Complete translated Good Friday cross/Communion/prayer variants and conclusion expansions; complete Mandatum Pater and chant repetition decisions; find aligned Pian Psalm 21 witnesses; connect verified Passion role rows to native renderer; recover schola itinerary, colours, bells and ministerial transitions; recover April 1–3; production event router, browser/device testing and editorial/source rights approval.
