# AO-I18N-007E — Advent, Christmas and Preface recovery

14 December 2026. Review only; no production or reader-launch approval.

## Completed
- Inspected all 30 path-present Italian identities in the 32-date window 13 December 2026–13 January 2027, and compared their corresponding Latin source files. Every Italian blob matched the pinned calendar inventory. Five identities have missing paths or unresolved mappings.
- Classified 17 identities with nine locally present core sections, eight metadata-only identities and five partial/redirect-dependent identities. These counts are source-section inventory, not qualified formularies. All 35 calendar identities retain their original dates and precedence.
- Prepared 38 independently translated editorial sections for four formularies: Gaudete (9), Christmas Midnight (9), Dawn (11 including two St Anastasia commemoration prayers), and Day (9). Five Latin section redirects independently inspected and pinned. The third St Anastasia prayer remains held. None is an approved Mass session.
- Prepared twelve Preface drafts from exact Latin sections. Eleven can be projected in review only once a caller supplies the already resolved matching canonical Preface and exact source lines. The Advent optional witness remains blocked; never substitute it for the actual selected 1962 Preface. Variable Paschal, Pentecost, Marian and Joseph forms remain pending.
- New review guard and reproducible qualification suite: 988/988 checks passed in isolated V8, including exact re-extraction from eight fetched Latin source files with matching blob SHAs, ordered source text/directive/reference matching, explicit locale selection, blocked held sections and blocked production access. Node reproduction runner has not been executed.

## Material blockers
- 14 December and other ferias have metadata-only Italian files. Latin sources indicate Sunday inheritance, but this review package does not authorize selecting the Sunday Mass or its Preface. The actual resolved-day engine must establish the correct text owner.
- Advent Ember Saturday Italian OratioL4 has a $Deo Gratias conclusion marker where the Latin witness has $Qui vivis. Preserve canonical authority, do not import Italian source directives blindly.
- Holy Innocents Italian Communion section has no local text. Christmas Day Italian redirects to January 1 for certain sections whereas Latin points to Nat30. Christmas Day historic Last Gospel directives also differ; the 1962 canonical suppression owns the decision.
- Christmas Dawn St Anastasia Postcommunion references Commune/C6b; exact path returned 404. No replacement inferred.
- Fourth Advent Latin Communion references Commune/C10a; exact path returned 404. This needs authorized alternate-source recovery.
- A comparison flag can reflect punctuation or biblical-reference abbreviation rather than substantive contradiction. Editorial comparison remains necessary.
- Original Italian drafts are not a certified historic translation. No third-party Italian liturgical text has been copied into these candidate packages. Historical edition comparison and rights review, source resolver integration, correct commemoration and Ember composition, and browser/phone/offline acceptance remain outstanding.

## Reproduction
node review/i18n/007e/it-proper-review.test.mjs <local Latin source root>

The root must contain the eight exact pinned files identified by the test. The current qualification was an isolated JavaScript execution using the retrieved sources, not a complete browser session. No dependency or deployment changes.

## Next
Finish December's remaining principal Masses and their exact commemorations, including the two Advent Ember structures and the missing Common witnesses. Bind the source-owned date/Preface selection to the Italian review projection only after verifying canonical resolved slots. Continue Epiphany and January, preserving the 65-family reader contract and no silent language fallback.
