# AO-CONTEXT-002 — canonical identity backbone (review only)

Parent: #33; 5 November Master Blueprint. No site/ imports, runtime binding, hosted account service or deployment.

## Donor manifest
Pinned original repository head: [14cd9d3](https://github.com/Fulcanelli13/ad-orientem/tree/14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a).

| Source path | Git blob | Ownership / transfer status |
|---|---|---|
| src/find/contracts.js | d42608f1ceac47bbb5a5d31bca1e890dbd5064b5 | Directory venue, schedule and evidence validation; depends on geo-provenance.js; not transferred |
| src/find/geography-contracts.js | 57092554a9ed812d27a406647a7669d6b38fe2a3 | Shared Place, LOCATED_AT bridge, explicit confidence; not transferred |
| tools/directory/import-sspx.mjs | 9ae3bfa3a43e96e5ef36704a48b043fba41e727a | Actual venue_id, ministry_id, community_id, schedule_id and source_id spellings; not transferred |
| src/calendar/ordo-mass-facts.js | c310e086317221c772f390c9e3950c16b0c31030 | General Roman 1962 projection; not transferred |
| src/calendar/icrsp-france-ordo-evidence.js | 4ebaac1357181319586d5c2889c66387c712513b | Institute-scoped source-attested dated records, not universal permissions; not transferred |
| src/mass/reader-live-direct-curated.js | ec558eece3ca01a29ea6dfd914fff386b497f463 | Canonical 65-family projection; not transferred |

## Narrow contract
The adapter consumes source-owner records with existing identifiers, never manufactures IDs, and admits only one active ministry at the selected venue with explicit direct affiliation, unique known source references and a single confirmed LOCATED_AT bridge. Directory community IDs can denote whole institutes; a local user community is a separate unresolved identity, not inferred from the institute or venue. OTHER/UNKNOWN and weaker affiliation confidence are held rather than treated as groups. The DIRECT-only rule is an intentionally conservative review-pilot subset of the existing directory, not an editorial reclassification. Result carries no profile, role, attendance, rite permission or Mass selection; all results remain nonpublishable. No persistence or network calls.

The registry input is trusted-owner data, not a client payload. Actual owner-registry shape and rights, full schema validation, local-community mapping, source freshness, schedule/celebration authorization, Prayer/Schola adapters and a genuine site fixture remain unresolved. The tests use clearly fictional fixture IDs only; they are not a real community pilot or authorization tests. Do not use this module to allow account operations or treat directory identity as verified ecclesial status.

Run `node review/community/identity-backbone.test.mjs`. Twenty contract assertions were executed in the isolated JavaScript runner before committing the same functions; full Node, owner-registry, device and production tests remain unexecuted. No new workflow, provider, expense or user-visible UI. Revert the draft PR to remove this isolated candidate.
