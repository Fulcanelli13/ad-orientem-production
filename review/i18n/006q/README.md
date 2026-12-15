# AO-I18N-006Q — recover native reader baseline

Review only. The entire current integrated shell archive is still unavailable: Library searches did not return the named ZIP donors. The original application index is accessible in Fulcanelli13/ad-orientem (blob fb7778e809f727212ee64d5fdbc262e0b58bcded), but it is the older monolithic application, not the current integrated production donor. Do not conflate them.

## Executed native baseline

Recovered the source-owned reader modules from the existing 006U integration review donor packs A–E (source revision 14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a) and the three Holy Thursday dependencies from its donor manifest. The unmodified native createMassReaderModel, projectCuratedOrdinaryLiveCards and projectGranularMissalCards functions executed in isolated V8 using the source-resolved Quinquagesima fixture (2027-02-07, Tempora/Quadp3-0; batch blob 6cca5fc8db08b2b10b11ea3d555ee77f8988a842). This is one retained source fixture, not an independently authenticated new calendar resolver run. 49 JS modules evaluated; native ESM imports/exports and import.meta.url adapted by the isolated loader. No DOM, browser, or physical-device run.

16 scenarios: four actual forms (LOW, MISSA_CANTATA_SIMPLE, MISSA_CANTATA_INCENSE, SOLEMN), two presentation modes, two original languages. All executed. All eight matching EN/FR pairs have identical card/paragraph ownership, speaker and display-language shape. LIVE 65 nominal cards; MISSAL 66 or 67. The structural snapshots contain the donor's paragraph identities and metadata, not the full rendered text. 65 is the underlying nominal inventory, not the visible count for every celebration or optional setting.

## Portuguese sidecar

pt-native-reader-preflight.mjs reads actual native paragraph identities and calls the existing localisation release gate. It cannot render Portuguese authoritative text. It classifies 202 direct candidate paragraphs in the Low/simple fixture, 206 in incense/Solemn; 22/23 editorial holds, 13 variant-dependent paragraphs, 10 dynamic Proper source paragraphs, one dynamic Gospel heading, and 13/15 canonical action paragraphs. These are paragraph occurrences in this fixture, not a universal translation completion percentage. The title mapping is editorial evidence only; low-form openings and special omission states still require exact donor title selection. Missal-specific titles not mapped. No native paragraphs, roles or card identities mutated. 14,848/14,848 structural and non-activation assertions passed, not independent textual accuracy tests.

## Next integration

006R: native shell settings/Home/nav preview. Recover the exact integrated shell archive or its source bytes, then reuse the shared shell adapter with distinct UI preview and authoritative reading language. Update only owned labels, preserve route and icon ownership, no DOM-wide text replacement. Verify integrity/offline inventory and unchanged EN/FR. Do not put Portuguese in legacy reader language preferences before the native language path is implemented.

006S: connect the Portuguese source gate at native reader projection, not after rendering. Map dynamic Proper IDs, explicit canonical variants and headings, Latin-first public invitations and existing composites. Preserve all source IDs, roles, clocks, omissions and posture. Obtain text/rights approval before any authoritative PT rendering. No new 65-card reconstruction.

No merge, production change, deployment or expenditure. The original reader baseline is recovered; the complete newest shell donor, browser test, full Bible archive, and editorial release remain blockers.
