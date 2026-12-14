# AO-I18N-005C3 — Spanish prayer package admission and Rosary correction

Review only. Cumulative from 005C2.

## Witness coverage

22/22 identified slots now have candidate witnesses (17 pinned Office extracts plus five supplemental historical/parallel witnesses). Added the Amen-only Divinum auxilium pair from Gubianas, Breviario Romano I (1936), parsed lines 4494–4499, with parallel itheca devotional antiphon appendix. PDF screenshot access failed; the text is an Office parallel, not an independently verified Angelus edition. Source rights, ritual alignment, textual and linguistic approval remain pending. All 22 slots held; zero approved. The new v2 supplemental witness and review ledger supersede their previous versions.

## Admission gate

prayer-contract.mjs and prayer-package-gate.mjs define the 22 candidate slots, exact line roles, complete Rosary/Angelus/Regina forms and optional historical conclusion group. Review compiler emits no prayer text. The future static package gate requires externally trusted SHA-256 pin, edition and approval identifiers, rights/editorial/ritual approval flags, per-entry references, intact roles and complete selected form. No automatic fallback or partially admitted form. The default review trust manifest is null. This is not signature verification and cannot establish truth of rights/approval flags; the host must establish the trusted manifest independently. The gate is not wired into the live reader. Node 22 WebCrypto tests used synthetic fixture text only, no actual prayer approval.

## Actual Rosary correction

Detected and reproduced duplicate closing versicle/response in both EN and FR: the Salve Regina corpus embeds them and the renderer separately appends a second pair. The patch splits the embedded body and pair for presentation and displays each once, retaining the existing English Amen. If a source has an unrecognised embedded exchange, preserve its text and do not append a new pair. No original Rosary data changed; 78-stage sequence preserved.

Baseline archive SHA256 3ad28fc5ad4b74bd8182cbe9fea96fed39ec5b95856e9c4e75624c7fd1cac47a.
Candidate SHA256 f682f1a261a851c1732c678685fdc7ac1a8cfd570734bcc34e57e522a256ae90.
524 files, 522 unchanged; only src/pray/rosary-player.js and offline-worker.js modified. Rebuilt byte-identical. Zip integrity passed. GitHub patch blob 8b0f07cd4ab143b26528e470c52f430cd74f80d1 equals locally executed builder.

## Qualification

Latest review ledger 163/163 assertions (isolated JS); actual WebCrypto gate 293/293 (Node 22); actual Rosary closing-stage VM renderer 21/21; prayer regression 5432/5432; shell 857/857 (467 offline byte/hash checks); Calendar 5888/5888. Total 12654/12654, counting the latest ledger and each final suite once. Calendar initial invocation used the wrong manifest; corrected to the 005B5 test/manifest and 005B4 baseline, then passed. No real browser, device or service-worker installation qualification. Gate and Salve test runners and result records supplied in the patch archive; not full GitHub uploads. No new runtime dependency, production deployment or expense.

Next: independently verify editions and redistribution permissions, native editorial alignment, Spanish group recitation segmentation (Ave, Gloria, Amen), connect approved content only after actual host admission and reader regression. Bible corpus acquisition and newer integrated donor reconciliation remain outstanding.
