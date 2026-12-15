# AO-I18N-007K — Native session plans and mode transitions

Review only. No production enablement or reader-launch authorization.

The six exact native session/mode/posture modules are retained in mode-session-donor.json at original commit 14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a. Nine configurations (13–15 December, Low, incensed Missa Cantata, Solemn) ran through the native makeResolvedMass, compileMassPlan and buildReaderModeModels functions with the 007I Italian review extension. Actual resolved date inputs and explicit ordinary Mass assumptions were used; no preceding/following rite was selected.

- Nine compiled ordinary Mass plans; direct 30-macro to 65-card LIVE graphs identical in card/paragraph/block projection to the established LIVE route.
- Legacy SIMPLE normalizes to LIVE, as explicitly implemented by the original session engine. It is not a third distinct mode in this donor.
- Granular Missal source graphs contain 66 pages (Low) or 67 pages (incensed Sung/Solemn). All source paragraph IDs retained in order.
- 2,100 exact active-cue LIVE-to-Missal-to-LIVE round trips across the nine configurations; 2,166 total mode/plan assertions passed, no configuration faults. (Counts include repeated source cues across configurations.)
- 67 exact Missal titles mapped, 56 new entries and 11 reused macro entries. 42 rail/cinematic/posture/voice display label candidates, with exact lookup and unknown-label rejection. 438 display-projection assertions passed. These are not yet mounted in the browser.

## Important discovered difference

The original optional second Confiteor filter is specifically restricted to curated LIVE cards. In the granular Missal projection, the optional prayer remains visible even with the default preference off, in all nine scenarios. This is recorded, not silently changed; whether Missal study pages should retain it or follow the active Mass customary preference requires product adjudication. LIVE still respects the preference. Missal page counts here use the extracted visibility closure and do not establish complete mounted UI behavior.

Sung Mass has no native LOW/SOLEMN objectiveContext by design. The original form-specific path is preserved, not replaced by a fabricated objective traversal.

## Limits and next

The full prepared browser session, cue-state posture/gesture registry, mounted Italian rails, mode-switch UX, offline/phone acceptance, and original Italian editorial/rights verification remain outstanding. These checks executed in isolated V8. The mode replay report pins all inputs; a dedicated retained Node replay runner was not created in this increment. The underlying 007I runner and review modules remain available. No source donor modification or deployment.

Next: resolve actual Advent IV and Christmas dates; match Italian Proper slots, including actual seasonal Canon variants and Dawn commemorations. Preserve the optional-prayer distinction pending explicit product decision. Prioritize date coverage and usable reader acceptance rather than assertion counts alone.
