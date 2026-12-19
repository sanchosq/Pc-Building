// ---- save slots and autosave ----
const NSLOTS=5,AUTO_MS=5*60*1000,slotKey=n=>KEY+'_slot'+n,AUTOKEY=KEY+'_auto';
let saveAsk=null,autoAt=Date.now();
function rdSave(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function wrSave(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function snapSummary(s){const parts=['desk','case','mobo','cpu','gpu','psu','cooler','monitor','keyboard','mouse','router'].filter(k=>s[k]).length;const c=(s.cables||[]).length;return parts+(parts===1?' part, ':' parts, ')+c+(c===1?' cable':' cables')}
function snapNow(){return{t:Date.now(),s:JSON.parse(JSON.stringify(S))}}
function fmtT(t){try{return new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}catch(e){return new Date(t).toISOString()}}
function savesHTML(){
 const a=rdSave(AUTOKEY),mins=Math.max(0,Math.ceil((autoAt+AUTO_MS-Date.now())/60000));
 let h=`<p>Your game also saves by itself every 5 minutes (next in about ${mins} min) and after every change you make. Slots below are your own copies.</p>`;
 h+=`<div class="item"><div class="t"><span>Autosave</span><span>${a?fmtT(a.t):'none yet'}</span></div>${a?`<small>${snapSummary(a.s)}</small><div class="row"><button data-save="load" data-slot="auto">Load</button></div>`:''}</div>`;
 for(let n=1;n<=NSLOTS;n++){const d=rdSave(slotKey(n));
  h+=`<div class="item"><div class="t"><span>Slot ${n}</span><span>${d?fmtT(d.t):'Empty'}</span></div>${d?`<small>${snapSummary(d.s)}</small>`:''}<div class="row"><button class="go" data-save="save" data-slot="${n}">${d?(saveAsk==='o'+n?'Sure? Overwrite':'Overwrite'):'Save here'}</button>${d?`<button data-save="load" data-slot="${n}">Load</button><button data-save="del" data-slot="${n}">${saveAsk==='d'+n?'Sure? Delete':'Delete'}</button>`:''}</div></div>`}
 return h}
function saveAction(act,slot){
 const n=slot==='auto'?'auto':+slot,k=n==='auto'?AUTOKEY:slotKey(n);
 if(act==='save'){const d=rdSave(k);if(d&&saveAsk!=='o'+n){saveAsk='o'+n;return renderSide()}saveAsk=null;
  if(wrSave(k,snapNow())){save();sfx('click');toast('Saved to slot '+n+'.')}else toast('Could not save. The browser storage may be full.',true);return renderSide()}
 if(act==='del'){if(saveAsk!=='d'+n){saveAsk='d'+n;return renderSide()}saveAsk=null;try{localStorage.removeItem(k)}catch(e){}toast('Slot '+n+' deleted.');return renderSide()}
 if(act==='load'){const d=rdSave(k);if(!d||!d.s)return toast('That slot is empty.',true);saveAsk=null;S=Object.assign(fresh(),d.s,{power:false});selInv=null;cableTool=null;cableFrom=null;socketMode=moveMode=false;shutdown();side=null;closeCard();commit();view('room');toast('Loaded '+(n==='auto'?'the autosave':'slot '+n)+'.')}}
function autoSave(){autoAt=Date.now();if(wrSave(AUTOKEY,snapNow())){save();if(side==='saves')renderSide();toast('Autosaved.')}}
setInterval(autoSave,AUTO_MS);
addEventListener('beforeunload',save);
