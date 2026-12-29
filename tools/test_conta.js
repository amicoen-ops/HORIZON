// Consenso al conteggio dei campi: il tempo scaduto non è un «no». Prova il codice vero, estratto da www/index.html.
const fs=require('fs'), path=require('path'), vm=require('vm');
const T=fs.readFileSync(path.join(__dirname,'..','www','index.html'),'utf8');
const pezzo=(a,b)=>{ const i=T.indexOf(a), j=T.indexOf(b,i); if(i<0||j<0) throw new Error('non trovo: '+a); return T.slice(i,j); };
const CODICE=pezzo('function askShow(','\n')+'\n'+pezzo('function promptAnswer(','function offerRoute(')+'\nfunction ask(t,y,s,n){ askShow(t,y,s,n); }\n'+pezzo('PH.domande=[];','setInterval(')+pezzo('PH.contaOk=','// una volta alla settimana');
if(!/promptAnswer\(false,true\)/.test(T)) throw new Error('il tempo scaduto non è distinto dal no');
function app(mem){ const o={}; const c={ PH:{}, FIELDS:[{id:'X',kind:'ulm'}], S:{gpsReal:true,gs:0}, PROMPT:null, performance:{now:()=>0}, el:()=>o, toast(){}, console, Date, PH_air:()=>c.aria, aria:false, distBrg:()=>({d:10}),
    lsGet:(k,d)=>k in mem?JSON.parse(mem[k])??d:d, lsSet:(k,v)=>{ mem[k]=JSON.stringify(v); } };
  vm.createContext(c); vm.runInContext(CODICE.replace('let PROMPT=null;',''),c); return c; }
let bad=0; const s=(n,ok)=>{ if(!ok) bad++; console.log((ok?'ok   ':'NO   ')+n); };
const volo=c=>{ c.aria=true; c.PH.contaCampo('d'); c.PH.domandeVia(); const inVolo=!!c.PROMPT; c.aria=false; c.PH.domandeVia(); c.PH.contaCampo('a'); return inVolo; };
let m={}, c=app(m); s('mai in volo',volo(c)===false); s('a terra chiede',!!c.PROMPT);
vm.runInContext('promptAnswer(false,true)',c); s('nessuna risposta: non è un no',c.PH.contaOk()===null); s('non insiste subito',!c.PROMPT);
volo(c); s('dopo un altro volo richiede',!!c.PROMPT); vm.runInContext('promptAnswer(false)',c); s('no premuto: resta no',c.PH.contaOk()===false);
c=app(m); volo(c); s('dopo il no non chiede più, neanche riavviando',!c.PROMPT&&c.PH.contaOk()===false);
m={}; let n=0; for(let i=0;i<8;i++){ c=app(m); volo(c); if(c.PROMPT){ n++; vm.runInContext('promptAnswer(false,true)',c); } } s('al massimo 3 domande senza risposta (fatte '+n+')',n===3);
m={ia517p_conta:'false'}; n=0; for(let i=0;i<6;i++){ c=app(m); volo(c); if(c.PROMPT){ n++; vm.runInContext('promptAnswer(false,true)',c); } } s('chi era escluso la rivede una volta sola (fatte '+n+')',n===1);
m={ia517p_conta:'false'}; c=app(m); volo(c); vm.runInContext('promptAnswer(true)',c); s('sì: consenso e primo conteggio',c.PH.contaOk()===true&&JSON.parse(m.ia517p_conta_dati).campi.X.d===1);
m={ia517p_conta:'true'}; c=app(m); volo(c); s('chi aveva detto sì resta sì, senza domande',!c.PROMPT&&c.PH.contaOk()===true);
s('senza consenso non si conta niente',(()=>{ const q={}; const a=app(q); volo(a); return !('ia517p_conta_dati' in q); })());
console.log(bad?bad+' errori':'tutto a posto'); process.exit(bad?1:0);
