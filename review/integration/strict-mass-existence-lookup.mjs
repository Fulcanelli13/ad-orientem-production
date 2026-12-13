// AO 006F review candidate; not installed in production.
// Keep the original CalendarEngine lookup contract, but only cache actual
// positive/negative observations. The fetcher's tryGet must return null
// exclusively for a confirmed HTTP 404 and reject other failures.
export function installStrictMassExistenceLookup(engine, sourceConfig) {
  if (!engine || typeof engine.missaExists !== "function" ||
      !(engine.existenceCache instanceof Map) ||
      typeof engine.fetcher?.tryGet !== "function") throw new TypeError("Original CalendarEngine required");
  const {MISSAL_BASE,DIVINUM_MISSA_BASE,LANGUAGE_DIR}=sourceConfig;
  if (!MISSAL_BASE || !DIVINUM_MISSA_BASE || !LANGUAGE_DIR?.la) throw new TypeError("Pinned source configuration required");
  engine.existenceCache.clear();
  engine.missaExists=async function(path,diagnostic) {
    if (this.existenceCache.has(path)) return this.existenceCache.get(path);
    const local=await this.fetcher.tryGet(`${MISSAL_BASE}/${LANGUAGE_DIR.la}/${path}.txt`,diagnostic);
    const exists=local!=null || (await this.fetcher.tryGet(`${DIVINUM_MISSA_BASE}/${LANGUAGE_DIR.la}/${path}.txt`,diagnostic))!=null;
    this.existenceCache.set(path,exists);
    return exists;
  };
  return engine;
}
