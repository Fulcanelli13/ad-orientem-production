import * as api from "./localisation-engine.mjs";
import {runQualification} from "./localisation-qualification.mjs";
import {readFileSync} from "node:fs";
const master=JSON.parse(readFileSync(new URL("./terminology-master.v1.json",import.meta.url),"utf8"));
const result=runQualification(api,master);
console.log(JSON.stringify(result,null,2));
if(result.failed.length)process.exitCode=1;
