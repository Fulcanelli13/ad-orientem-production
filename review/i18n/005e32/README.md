# AO-I18N-005E32 — Holy Week source intake and Triduum scene comparisons

## Holy Week native Mass inventory
The stabilization monthly Mass packs do not contain individual formularies for 22–27 March 2027. Six exact pinned upstream Latin/Spanish files recovered for Holy Monday–Wednesday, including 33 paired section identities (10, 10, 13). They retain raw sources, references, aliases, and conditional rubrics. This is unbound source intake, not approved Spanish Proper text. Wednesday's first Lesson, Gradual and Collect remain separate. Holy Tuesday and Wednesday Passion preparation references require alias resolution.

The Holy Thursday upstream file Quad6-4 is a selection stub (Chrism Mass or Mass of the Lord's Supper); Quad6-4r redirects to it. Revised Latin Good Friday and Easter Vigil files Quad6-5r and Quad6-6r exist, but a complete native liturgical import and edition collation are not performed here. The non-revised Spanish files Quad6-4, Quad6-5 and Quad6-6 returned 404 at the pinned upstream revision. Do not infer that no other Spanish source exists.

## Native ceremonial guide
The actual R4 cinematic reader has 19 Triduum scenes: Holy Thursday post-Mass 5, Good Friday 7, Easter Vigil 7. All 19 now have Spanish guide/title drafts, with 10 Latin-response comparisons and three complete native prayer comparisons (Tantum ergo, Vexilla Regis, Pater noster). These are comparisons of existing guide material, including its abbreviated baptismal question; not complete rite texts, approved rubrics, or authority for the historical accuracy of the animations. Holy Thursday Mass and Mandatum, full Good Friday lessons/Passion/solemn prayers and chants, full Easter Vigil prophecies/Exsultet/baptismal rite and Mass remain outstanding. Original EN/FR, Latin, cue timing and choreography untouched.

Opt-in dialog patch anchored to exact r4-stage.js and r4-stage.data.js blobs. Exact stage order, title, who, posture, callback and prayer/guide donor checks. 64 source assertions, 292 adapter/patch assertions, 38 simulated HTML renders. Patched script syntax compiled without executing native application; actual dialog DOM, playback, browser and accessibility not qualified.

## Palm Sunday supplement
Four Passion preparation prayer units, six existing rubric units and four Gospel heading/response units now have Spanish editorial drafts. 19 source checks, 283 simulated adapter/patch checks and 28 simulated block renders. Cumulative Mass reader patch delegates E29–E31, whose regressions have not been rerun. The Cum Angelis transcription hold and all Scripture edition holds remain. Native Mass reader and ceremonial reader patches are separate, with their exact source anchors recorded.

Total newly executed assertions: 691 (33 Holy Week source, 356 Triduum, 302 Palm supplement). No complete native runtime or browser execution, no offline manifest regeneration, no source rights or independent historical/linguistic clearance. Patches are retained in isolated review branch only, not applied to stabilization or E27 archive. No deployment, expenditure, dependency addition or canonical source modification.

Next: acquire actual Holy Thursday Mass/Mandatum, Good Friday and Easter Vigil native full-text structures and source evidence; avoid using cinematic summaries as substitutes. Recover Torres Amat Bible; consolidate earlier review modules and qualify an isolated full checkout before considering release.
