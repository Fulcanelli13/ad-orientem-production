# AO-I18N-007Q — Native Christmas octave qualification

The corrected 007P adapter was executed with the original session engine and direct curated LIVE/granular Missal reader. All 21 form/conventual configurations passed, producing 42 models and 6,357 assertions. The initial runner incorrectly required a split-card sourceSectionId on unsplit Missal cards: all 21 configurations failed that test after LIVE checks. Corrected the test identity lookup only, then repeated all configurations successfully.

The checks cover both elevations' cue identities, Gloria, Credo, Last Gospel, daytime Communicantes, all principal and selected secondary prayer paragraphs, intermediate Amen and Italian Oremus, final Amen, silent Secret boundaries, and next/previous visible navigation. St John is present in the four selected Sunday contexts (Low and three conventual forms), absent in the three non-conventual Sung/Solemn contexts. Native reader model output uses 63/64 LIVE cards and 66/67 Missal cards. Card counts are not visual acceptance.

`node review/i18n/007q/replay.mjs <006U-checkout> <Italian-checkout> <native-checkout>` verifies Git blobs and reruns the retained qualification function. This Node wrapper was authored after the V8 execution and has not been executed. See qualification.json for exact inputs, results and holds. No production writes or deployment.
