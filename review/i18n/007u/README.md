# AO-I18N-007U — Epiphany and pre-Lent

Native replay: 42 configurations, 84 presentation models, 12938 assertions, no faults. The Epiphany Gospel is split at the source rubric and resumes before the gifts; unrelated text is preserved and cross-mode segment anchors checked. Other five dates from 007T are unchanged. Four source recovery batches completed the next six dates with 38 new requests and no unresolved sources. Existing editorial drafts match 17 principal text slots plus six reused Prefaces; one Holy Family reading ending remains disputed and 36 new drafts are needed. The three pre-Lent source payloads combine Gradual and Tract in a single chant; this is recorded as a projection hold. Newly resolved dates were not run through the native reader. No deployment or editorial approval.

```json
{
  "schema": "AO_IT_007U_SUMMARY_V1",
  "native": {
    "checks": 12938,
    "configurations": 42,
    "models": 84,
    "faults": [],
    "epiphanyConfigurations": 7
  },
  "sourceRecovery": {
    "batches": 4,
    "requests": 38,
    "ready": 6,
    "unresolved": []
  },
  "slotCounts": {
    "LATIN_MATCH_EDITORIAL_DRAFT": 17,
    "LATIN_DIFFERENCE": 1,
    "EXACT_REUSED_DRAFT": 6,
    "NEW_EDITORIAL_DRAFT_REQUIRED": 36
  },
  "pins": {
    "native-qualification.json": "051e3721ac7a6e7e20646b2d1d5d3d080107b694",
    "it-epiphany-prelent-collation.v1.json": "139d54b793bc0b6435b8468cc7d2e4ad2fc70580",
    "source-cache-a.json": "66eed2ac11f7d32624a7e2eb4bda13b7e2611e66",
    "source-cache-b.json": "c2772a8f8d0b05213d2cf962c2e332fc8ef1c078",
    "source-cache-c.json": "54f6e0517afc8283b35f35ac7282b3d0427fc48c",
    "source-cache-d.json": "4cc28cda4511c0260ecce849f5d4369d908ef4c1"
  },
  "holds": [
    "No browser-mounted UI, canonical cue timing, icons, offline or editorial acceptance qualified.",
    "Holy Family Col 3:17 conclusion differs from retained Latin witness; exact 1962 edition adjudication required.",
    "Three pre-Lent graduals contain embedded Tractus marker but only one chant kind. Separate source-grounded tract presentation required; not yet qualified.",
    "36 new Italian Proper slots require drafts. The new six dates are resolved, not reader-qualified.",
    "Holy Family and Baptism ordinary Canon selection is a review candidate, not yet executed.",
    "No production deployment."
  ]
}
```
