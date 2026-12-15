// Display projection only. No localization of canonical IDs, status or observation flags.
export const IT_LABELS=Object.freeze({
  "SANCTUS BELL": "Campanello del Sanctus",
  "WARNING BELL": "Campanello di avvertimento",
  "ELEVATION BELL": "Campanello dell’elevazione",
  "COMMUNION WARNING": "Campanello prima della Comunione",
  "Sanctus": "Sanctus",
  "Before Consecration": "Prima della Consacrazione",
  "Sacred Host": "Sacra Ostia",
  "Precious Blood": "Preziosissimo Sangue",
  "Before Communion of the faithful": "Prima della Comunione dei fedeli",
  "SANCTUS": "SANCTUS",
  "BEFORE CONSECRATION": "PRIMA DELLA CONSACRAZIONE",
  "ELEVATION": "ELEVAZIONE",
  "SACRED HOST": "SACRA OSTIA",
  "PRECIOUS BLOOD": "PREZIOSISSIMO SANGUE",
  "BEFORE COMMUNION OF THE FAITHFUL": "PRIMA DELLA COMUNIONE DEI FEDELI",
  "MINOR ELEVATION": "PICCOLA ELEVAZIONE",
  "CANON CONCLUSION": "CONCLUSIONE DEL CANONE",
  "ECCE AGNUS DEI": "ECCE AGNUS DEI",
  "BEHOLD THE LAMB OF GOD": "ECCO L’AGNELLO DI DIO",
  "BLESSING": "BENEDIZIONE",
  "FINAL BLESSING": "BENEDIZIONE FINALE",
  "POSITION NOT CONFIRMED": "Posizione non confermata",
  "PRIEST MOVING": "Il sacerdote si sposta",
  "AT EPISTLE-SIDE MISSAL": "Al messale, lato dell’Epistola",
  "AT EPISTLE-SIDE CHALICE PREPARATION": "Preparazione del calice, lato dell’Epistola",
  "AT CENTRE AFTER COMMUNION ANTIPHON": "Al centro dopo l’antifona di Comunione",
  "AT EPISTLE SIDE": "Al lato dell’Epistola",
  "—": "—",
  "STAND": "In piedi",
  "SIT": "Seduti",
  "KNEEL": "In ginocchio",
  "GENUFLECT": "Genuflessione",
  "BOW": "Inchino",
  "PROFOUND_BOW": "Inchino profondo",
  "HEAD_BOW": "Inchino del capo",
  "SILENT": "In silenzio",
  "LOW VOICE": "A bassa voce",
  "AUDIBLE": "A voce udibile",
  "SUNG": "Cantato",
  "ELEVATED VOICE": "A voce elevata",
  "MIXED": "Misto",
  "RESPOND": "Rispondere"
});
export function italianMissalTitle(card,doc){
 if(doc?.schema!=="AO_IT_MISSAL_TITLES_V1"||doc.locale!=="it"||doc.productionApproved!==false)return null;
 const hits=doc.rows.filter(r=>r.id===card?.sectionId&&r.en===card?.title&&r.status==="PROVISIONAL_EDITORIAL");
 if(hits.length!==1)return null;
 return Object.freeze({sectionId:card.sectionId,canonicalTitle:card.title,displayTitle:hits[0].it,productionApproved:false});
}
export function italianRailDisplay(channel){
 if(channel==null)return null;
 const display={};
 for(const field of ["label","detail","title","subtitle"]){
  if(channel[field]==null)continue;
  if(!Object.hasOwn(IT_LABELS,channel[field]))return null;
  display[field]=IT_LABELS[channel[field]];
 }
 if(!Object.keys(display).length)return null;
 return Object.freeze({source:channel,display:Object.freeze(display),productionApproved:false});
}
