import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {qualifyItalianRitualChannels} from './it-ritual-channel-qualification.mjs';
const pins=[
  {
    "path": "data/mass/mc-events-01.v1.json",
    "blob": "4f60bf12b96d1bf771d090786f3406c330690d40"
  },
  {
    "path": "data/mass/mc-events-02.v1.json",
    "blob": "8404dc42878c5c089d07e5273d9066a068ccbb94"
  },
  {
    "path": "data/mass/mc-events-03.v1.json",
    "blob": "91bfc34bb187ec93ac902e11225fee76641c4410"
  },
  {
    "path": "data/mass/mc-events-04.v1.json",
    "blob": "91059785707c70aeff0c0e3d1f8a0fa097d92382"
  },
  {
    "path": "data/mass/mc-events-05.v1.json",
    "blob": "e01acec9bd15946d6022df08124df1c04a29f2c6"
  },
  {
    "path": "data/mass/mc-events-06.v1.json",
    "blob": "27c1c8ac92243b1242595422bc45d087e2379cb8"
  },
  {
    "path": "src/mass/reader-transients.js",
    "blob": "e0200b0a2c82f882aaf104b7655f310ebf6a7264"
  },
  {
    "path": "src/mass/reader-low-communion-bell.js",
    "blob": "554d6781647cc3a4f6bd9555644c5cd4cace7bc3"
  },
  {
    "path": "src/mass/reader-cinematic-scenes.js",
    "blob": "93e5b5019d13440ccc342b495493629aa5061dee"
  },
  {
    "path": "src/mass/reader-priest-station65.js",
    "blob": "4acc5136df23a5b4cb45b2151c409e6724bce488"
  }
];
const files=pins.map(p=>{const b=readFileSync(resolve(process.argv[2],p.path));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==p.blob)throw Error('Pin '+p.path);return {...p,content:b.toString('utf8')}});
console.log(JSON.stringify(qualifyItalianRitualChannels(files),null,2));
