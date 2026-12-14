# AO-I18N-005E3 — Fourth Sunday of Advent Proper composition

Review-only; no application release. Scope: December 20, 2026, identity tempora:Adv4-0:1:v, source path Tempora/Adv4-0, formulary index 0.

## Delivered

Scoped source composer, exact Latin source witnesses, donor paragraph contract, composed Proper review packet, separate Secret conclusion binding, and reproducible Node donor verification script. The actual 005C3 application archive was inspected locally. Its Advent IV JSON SHA-256 is 450d888098bfc0dd72ec83df3884e47886c9316d926f118c2f5e25b73cf3cf70. All 15 paragraph IDs, kind and Low/Sung speaker assignments were extracted from that exact file; the committed donor-paragraph-contract.json blob 6958eccf1140b8222bc424decb77f6a858f65c09 matches the local serialized extraction exactly.

All ten applicable Proper slots are represented by 15 reader paragraphs; the separate Alleluia/Tract/Sequence slot is not applicable in this donor, whose Alleluia is included in GRADUAL. Eleven paragraphs are source candidates and four held. Thirteen Latin paragraph anchors match the actual donor under case/accent/ligature/punctuation normalization; two are not resolved. This measures Latin text alignment only, not translation accuracy or approval.

Resolved exact Latin Gospel and Secret aliases to Adv3-6. Expanded the Introit Gloria Patri, Collect Qui vivis, and Secret/Postcommunion Per Dominum from pinned Ordo/Prayers sections. Preserved the antiphon repetition and separate responses, with the original source line references. Source role-marker case is meaningful: lowercase r is prayer text, uppercase R a response; initial test exposed this and final implementation corrected it. Secret's public conclusion and Amen are excluded from its quiet paragraph and independently bound to actual Ordinary block B041 cues C0135/C0136 in both LOW and SUNG. Existing reader rules and liturgical content remain unchanged.

## Explicit held paragraphs

- Epistle: final Spanish clause renders laus as what is deserved; source reading edition and semantic correspondence unresolved.
- Gradual: Spanish lacks the Latin universal/repeated invocation phrase; no manufactured insertion. No substitution of GradualeF.
- Preface: older 005C3 donor explicitly states SOURCE_CONFLICT, expected TRINITATE versus actual COMMUNIS. Both Spanish witnesses retained as alternatives; this localisation branch makes no liturgical choice. Reconcile with current canonical donor before selecting.
- Communion: Latin source redirects to Commune/C10a:Communio, absent in the pinned Latin inventory and direct fetch at the donor's Divinum Officium revision 126a07f91ede04664108abb6fb20ace3f4de14b9 returned 404. Spanish literal verse and donor Latin text exist; no invented source alias. Same-revision direct Advent IV file read matched the existing Latin blob.

## Qualification

197/197 executed structural checks for composition, exact witness ranges, donor identity/order/Latin matching, public conclusion separation, negative cases (bad source pin, new directive, different alias, duplicate section). Six further Secret conclusion checks passed against locally inspected C0135/C0136. Total 203/203. Reproducible Node verifier supplied; the full committed Node script itself was not executed against a local Git checkout in this increment. Actual donor extraction was executed locally in Python and compared by Git blob hash. The scoped composer was executed by evaluating the exact retrieved JS module in isolated V8. No real browser, native-language review, rights verification or production admission. No new application archive, dependencies, costs, or deployment.

Next: recover alternate authentic witnesses for the Epistle and Gradual, resolve the Communion source through the original canonical resolver, reconcile the Preface conflict with latest integration branch, and reuse the composition workflow for the other acquired Advent/Christmas Masses. A complete Spanish Mass additionally requires Ordinary, proper preface and seasonal variants and approved prayer/text release gates.
