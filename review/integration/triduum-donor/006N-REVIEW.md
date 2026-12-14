# AO-INTEGRATION-006N — Paschal and Triduum review composition

Base: 006M (1dc26b332581dd7e18a561ff492f1829b440730a). Donor revision 14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a. Isolated JavaScript execution: 1610/1610 checks passed, 48 Paschal day, 48 Holy Thursday and 32 Good Friday presentation scenarios. No actual browser/device qualification.

- Easter Sunday through Wednesday (28–31 March 2027): exact recovered owner gates, native day Preface, day Communicantes from [C-Pasc1962], Hanc igitur supplement cross-checked against [H-Pent], separate conclusions and double Alleluia dismissal. April 1–3 not recovered or admitted.
- Holy Thursday: existing native Mass model and optional Mandatum card, original curated LIVE and granular Missal composition, Judica and Lavabo doxology omissions, three miserere invocations, no peace prayer/exchange (Pax Domini retained), Benedicamus Domino and Placeat tibi, no blessing or Last Gospel, guarded following-rite navigation to six original HT_POST cards. Post rite is still Latin-only and Mandatum text is partial.
- Good Friday: distinct-rite adapter preserving native event identities, Latin text, three Passion voice labels and posture transitions, with explicit review-only translation gaps. Latin source rows are not fabricated translations; no actual form-specific rendering or full four-Passion qualification.
- French Holy Cross Preface: narrow editorial restoration of the missing defeat-by-the-wood clause, not a historical translation certification. Printed collation and translation rights remain pending.

Rubrical cross-check: 1962 General Rubrics and Ritus servandus, https://ordo.fsspx.org/en/missal/rubricae/missalis ; https://1962ordo.today/day/feria-v-cena-domini-2-2-2-2/ . French semantic comparison: https://icrspfrance.fr/textes-liturgiques.php?article=xffaa3453_lisible . Pinned source inputs and their inherited source IDs are preserved in paschal-triduum-source-inputs.json. Review only; no public reader launch allowed.

Native replay command: `node review/integration/triduum-donor/qualify-paschal-triduum.mjs`. This script checks donor blob hashes and replays the isolated qualification logic, but independent Node execution has not been performed here.

Remaining: full four-Passion collation and voices, bilingual GF and HT post-rite surfaces, Schola itinerary, colour and ministerial transitions, remaining Easter Octave dates, Super populum, additional lessons, application event routing and device tests. No calendar coverage expansion, dependency addition, deployment or merge.
