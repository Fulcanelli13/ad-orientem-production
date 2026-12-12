import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const suites=['identity-backbone','personal-context','celebration-context','noticeboard','event-participation','prayer-session','editorial-review','review-gateway','loopback-service','domain-persistence','directory-registry-adapter','retained-pilot','liturgical-references','community-review','local-prayer-handoff','production-entrances','prayer-donor','church-navigation','community-browser-service'];
for(const suite of suites){
 const result=spawnSync(process.execPath,[fileURLToPath(new URL(suite+'.test.mjs',import.meta.url))],{stdio:'inherit',timeout:suite==='community-browser-service'?120000:30000});
 if(result.error||result.status!==0){console.error('FAIL',suite,result.error??result.status);process.exit(1);}
}
console.log('PASS: all nineteen review suites (including Church navigation and Marian donor)');
