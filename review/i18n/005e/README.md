# AO-I18N-005E — Spanish Mass Ordinary source recovery

14 December 2026. Review-only source recovery, not a production language activation.

## Acquired and retained

Seven Spanish Ordo source files (Ante, Communio, Ordo, Post, Prayers, Prefationes, Suffragium) and two Latin counterparts (Ordo, Prefationes), read by exact Git blob identifiers from the independently pinned locale trees. The JSON witnesses retain connector-returned content, original path and blob pin; this is not an independently recomputed upstream byte-level checksum. Rights remain unverified at section level.

## Actual donor alignment

Pinned integrated 005C3 archive SHA-256 f682f1a261a851c1732c678685fdc7ac1a8cfd570734bcc34e57e522a256ae90; mass-ordinary.data.js SHA-256 176b7e447e4a4643a303a2c8d0204f90ee141d43c7f00bf5cc975700011a0058, Git blob 9940dd11fb72d892b3ef0b8d2deb43adaba5cb1f. The actual donor LOW and SUNG forms each contain the same 96 block IDs; these are internal blocks, not 96 LIVE cards.

The complete block-level review contains 74 candidate blocks, 10 specifically held blocks, 11 dynamic proper slots and one sermon guide, with 108 inclusive source-range references. None is an approved cue package. 82 selected cue anchors extracted from both actual forms had identical normalized Latin across the two forms; the local anchor-input Git blob exactly matched the committed file (5a14d71ff1555b48e4963aeedb32954723d037ea). Against upstream Latin, 80/82 normalized anchors match and two orthographic disagreements are held (C0005 repulisti/reppulisti, C0015 caelum/coelum). Source witnesses preserve raw wording and speaker markup; a match does not establish Spanish translation accuracy, ritual alignment or release suitability. The initial prefix check failed for C0040 because its actual Spanish source lacks a speaker prefix; the corrected check explicitly permits that one identified unmarked witness, without inferring a new role.

Preface catalogue: 34 Spanish sections paired by exact key with 35 Latin sections; 21 paired preface sections, 12 Communicantes sections and one Hanc igitur section. Latin Adv is absent in Spanish (Adv_ is a distinct key; do not substitute). No edition selection or seasonal insertion activated.

## Specific defects requiring editorial review

Celebrant Confiteor Spanish uses server address; singular Misereatur tui is plural in Spanish; solemn Gospel blessing has inconsistent grammatical person; optional Communion Indulgentiam uses os versus nobis; Spanish Vidi aquam repeat is English. Seasonal Communicantes and Hanc igitur are dynamic directives; ordinary and seasonal forms must not be conflated. Consecration formulae are retained as held witnesses, not segmented or activated. Preserve existing Low/Sung/Solemn, Requiem, optional Communion Confiteor, posture, bell and ceremonial rules.

## Verification

531/531 block-ledger checks, 411/411 final cue-anchor checks, 174/174 preface range/pin checks = 1116/1116 executed structural checks in isolated JavaScript. Actual donor inspected locally with Python; 82 anchor inputs compared across LOW and SUNG and Git blob equality verified. The committed Node reproduction script is provided but the full script has not been executed against a local Git checkout in this increment. No browser, reader activation or linguistic approval test. No new app archive: 005C3 remains the most recent application candidate. No production deployment, canonical text modification, expense or runtime dependency.

Bible acquisition record: ../005d/README.md. Same-edition CrossWire SWORD distribution discovered, but DNS/web retrieval of full corpus remains blocked.

Next: qualify the 74 candidate blocks cue by cue, starting with 80 Latin-matched candidates; preserve the remaining Latin, rubrics, and explicit source variants; independently review rights/edition/Spanish wording before package admission. Resolve held blocks and extract actual proper formularies. Do not promote the older integration donor without reconciliation.
