// AO-INTEGRATION-006E: review-only validation. Never authorizes a Reader launch.
// Exact-path mode deliberately applies only to explicit, non-inherited recovery targets.
// A generic feria with an authorised inheritance needs a separate source contract.
export function assessExactRecovery(resolution, expected, {unresolvedRequests=[]}={}) {
  const errors=[];
  const p=resolution?.proper?.data;
  if (resolution?.date!==expected.date) errors.push("DATE_MISMATCH");
  if (resolution?.day?.main?.id!==expected.principalId) errors.push("PRINCIPAL_MISMATCH");
  if (resolution?.status!=="ready" || resolution?.proper?.status!=="ready" || !p) errors.push("PROPER_UNAVAILABLE");
  if (p?.sourcePath!==expected.path || p?.inheritedProper===true) errors.push("EXACT_SOURCE_REQUIRED");
  const expectedPaths=expected.commemorations ?? [];
  const actualPaths=(p?.calendarCommemorations??[]).map(c=>c.path);
  if (JSON.stringify(actualPaths)!==JSON.stringify(expectedPaths)) errors.push("COMMEMORATION_INCOMPLETE");
  if (unresolvedRequests.length || resolution?.diagnostic?.errors?.length ||
      resolution?.diagnostic?.warnings?.some(w=>/Batch request ceiling|Unpinned source request|Commemoration source failed/i.test(String(w))))
    errors.push("SOURCE_ACCESS_INCOMPLETE");
  return {sourceAccepted:errors.length===0,errors,publishable:false,readerLaunchAllowed:false};
}

export function assessHeldCandidate(record) {
  const errors=[];
  if (record?.publishable!==false || record?.readerLaunchAllowed!==false) errors.push("UNSAFE_PROMOTION");
  const slots=record?.candidate?.slots??{};
  const mandatory=["INTROIT","COLLECT_SET","EPISTLE_OR_LESSON","GRADUAL","GOSPEL","OFFERTORY","SECRET_SET","PREFACE","COMMUNION","POSTCOMMUNION_SET"];
  for (const name of [...mandatory,"ALLELUIA_TRACT_SEQUENCE"]) {
    const s=slots[name];
    if (!s || !["READY","NOT_APPLICABLE","MISSING"].includes(s.status?.en) || !["READY","NOT_APPLICABLE","MISSING"].includes(s.status?.fr)) {errors.push("INVALID_SLOT:"+name);continue;}
    if (mandatory.includes(name) && (s.status.en!=="READY" || s.status.fr!=="READY")) errors.push("TEXT_HOLD:"+name);
    if (s.status.en!==s.status.fr) errors.push("LANGUAGE_STATUS_MISMATCH:"+name);
    if (s.status.en==="READY" && s.status.fr==="READY") for (const form of ["LOW","SUNG"]) {
      const paragraphs=s.paras?.[form];
      if (!Array.isArray(paragraphs) || !paragraphs.length || paragraphs.some(p=>!["la","en","fr"].every(l=>typeof p[l]==="string"&&p[l].trim()))) errors.push("PARAGRAPH_GAP:"+name+":"+form);
    }
  }
  if(record?.review?.translationRights!=="PENDING" || record?.review?.editorial!=="PENDING") errors.push("UNREVIEWED_APPROVAL_STATE");
  return {structureComplete:!errors.length,errors,publishable:false,readerLaunchAllowed:false};
}
