import {readFileSync} from "node:fs";
import {createPortuguesePreview} from "./pt-preview-adapter.mjs";
import {createLanguageRegistry,createLocaliser,createPreferenceStore} from "../localisation-engine.mjs";
import {qualifyPT} from "./pt-qualification.mjs";
const doc=JSON.parse(readFileSync(new URL("./pt-ui-packages.json",import.meta.url),"utf8"));
const result=qualifyPT(doc,createPortuguesePreview,createLanguageRegistry,createLocaliser,createPreferenceStore);
console.log(JSON.stringify(result,null,2));
if(result.failures.length)process.exitCode=1;
