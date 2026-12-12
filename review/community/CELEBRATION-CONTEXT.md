# AO-CONTEXT-004 — Celebration context (review only)

Refs #33, draft #34, 5 November blueprint. Reuses prior personal snapshot contract. Universal and particular source owners remain [Ordo #2581](https://github.com/Fulcanelli13/ad-orientem/issues/2581) and [independent source gate #2624](https://github.com/Fulcanelli13/ad-orientem/issues/2624). See existing donor manifest. No original source text or Mass reader code copied.

## Adapter proposal
- readPersonalContext: prior AO-CONTEXT-003 snapshot.
- lookupOccurrence: explicit occurrence ID, local community/venue/ministry/place, form, revision, local date, IANA zone, UTC start, schedule ID, owner-verified status and freshness window, evidence references. A start time is not inferred from a recurring schedule.
- verifyBinding: owner must independently check exact scope against directory and local identity; no client-provided registry or permission accepted.
- readGeneralOrdo: general Roman 1962 principal ID for local date only.
- readActualMass: same occurrence scope/revision with Proper source reference, source-attested status, independent rubric authorization and text readiness.
- readChantProgramme: optional scoped and Proper-specific programme reference, not Schola performance or proof of singing.

Exact scope includes localCommunityId, venueId, ministryId, placeId, date, form, revision and occurrenceId. The source owner must change revision for *every* underlying schedule, evidence, selection or authorization change, including start, timezone and expiry; the adapter is not a cryptographically authenticated snapshot. Timezone conversion uses Intl and a supplied UTC instant; no naive time-zone guessing, recurrence generation or DST ambiguity resolution. Source verification, authority, and allowed freshness are delegated to source owners; strings alone are not verified evidence. asOf is supplied by the caller only for review tests, not security decisions. Actual Mass holds never silently substitute universal calendar content. A held chant does not block a reviewed Mass reference; Low suppresses the chant request. No active selection after explicit clear. Failed attempted selection does not overwrite previous selection; caller must honor the returned hold, not relaunch prior context. All output remains nonpublishable and readerLaunchAllowed=false.

## Verification
33 fixture assertions executed in isolated JS runner against exact function before commit. Fixtures are fictional, not the November ICRSP Ordo itself. Prior 50 assertions from batches 002–003 were not rerun as a combined suite. Run node review/community/celebration-context.test.mjs. Still pending: actual owner adapters, authoritative freshness ledger, source witness verification, occurrence persistence, independent rubric review, integrated 65-card/Schola/Prayer and device regression, real online infrastructure. No site files, workflow or live deployment changed. No expenditure.
