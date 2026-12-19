// ---- save slots and autosave ----
const NSLOTS=5,AUTO_MS=5*60*1000,slotKey=n=>KEY+'_slot'+n,AUTOKEY=KEY+'_auto';
let saveAsk=null,autoAt=Date.now();
const memStore={};let lsOK=true;
try{localStorage.setItem('_t','1');localStorage.removeItem('_t')}catch(e){lsOK=false}
function rdSave(k){try{return JSON.parse(lsOK?localStorage.getItem(k):memStore[k]||null)}catch(e){return null}}
function wrSave(k,v){try{const j=JSON.stringify(v);if(lsOK)localStorage.setItem(k,j);else memStore[k]=j;return true}catch(e){return false}}
function delSave(k){try{if(lsOK)localStorage.removeItem(k);else delete memStore[k]}catch(e){}}
function toCode(){return btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function fromCode(c){try{const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));return o&&o.ram?o:null}catch(e){return null}}
function snapSummary(s){const md=MODES[s.mode||'sandbox'].name+(s.mode&&s.mode!=='sandbox'?' · $'+Math.round(s.money||0):'')+' · ';const parts=['desk','case','mobo','cpu','gpu','psu','cooler','monitor','keyboard','mouse','router'].filter(k=>s[k]).length;const c=(s.cables||[]).length;return md+parts+(parts===1?' part, ':' parts, ')+c+(c===1?' cable':' cables')}
function snapNow(){return{t:Date.now(),s:JSON.parse(JSON.stringify(S))}}
function fmtT(t){try{return new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}catch(e){return new Date(t).toISOString()}}
function savesHTML(){
 const a=rdSave(AUTOKEY),mins=Math.max(0,Math.ceil((autoAt+AUTO_MS-Date.now())/60000));
 let h=lsOK?'':`<p style="color:var(--coral)"><b>Saving to the device is blocked on this page</b>, so saves only last until you close it. Use the save code at the bottom to keep your game.</p>`;
 h+=`<p>Your game also saves by itself every 5 minutes (next in about ${mins} min) and after every change you make. Slots below are your own copies.</p>`;
 h+=`<div class="item"><div class="t"><span>Autosave</span><span>${a?fmtT(a.t):'none yet'}</span></div>${a?`<small>${snapSummary(a.s)}</small><div class="row"><button data-save="load" data-slot="auto">Load</button></div>`:''}</div>`;
 for(let n=1;n<=NSLOTS;n++){const d=rdSave(slotKey(n));
  h+=`<div class="item"><div class="t"><span>Slot ${n}</span><span>${d?fmtT(d.t):'Empty'}</span></div>${d?`<small>${snapSummary(d.s)}</small>`:''}<div class="row"><button class="go" data-save="save" data-slot="${n}">${d?(saveAsk==='o'+n?'Sure? Overwrite':'Overwrite'):'Save here'}</button>${d?`<button data-save="load" data-slot="${n}">Load</button><button data-save="del" data-slot="${n}">${saveAsk==='d'+n?'Sure? Delete':'Delete'}</button>`:''}</div></div>`}
 h+=`<h3>New game</h3><small>Start over in another mode. Your current game is copied to the Autosave first.</small><div class="row">${Object.keys(MODES).map(k=>`<button data-save="new" data-slot="${k}">${saveAsk==='n'+k?'Sure? '+MODES[k].name:MODES[k].name}</button>`).join('')}</div><small>${MODES[S.mode||'sandbox'].desc}</small><h3>Save code</h3><small>A save code is your whole game as text. Copy it somewhere safe, paste it back later to restore it. It works on any device.</small><textarea id="saveCode" rows="3" style="width:100%;margin-top:6px;border-radius:10px;padding:8px;background:rgba(0,0,0,.3);color:inherit;border:1px solid rgba(255,255,255,.15);font:11px monospace" placeholder="Paste a save code here"></textarea><div class="row"><button data-save="export">Make code</button><button data-save="import">Load code</button></div>`;
 return h}
function saveAction(act,slot){
 const n=slot==='auto'||act==='new'?slot:+slot,k=n==='auto'?AUTOKEY:slotKey(n);
 if(act==='save'){const d=rdSave(k);if(d&&saveAsk!=='o'+n){saveAsk='o'+n;return renderSide()}saveAsk=null;
  if(wrSave(k,snapNow())){save();sfx('click');toast('Saved to slot '+n+(lsOK?'.':' (until you close this page).'))}else toast('Could not save here.',true);return renderSide()}
 if(act==='del'){if(saveAsk!=='d'+n){saveAsk='d'+n;return renderSide()}saveAsk=null;delSave(k);toast('Slot '+n+' deleted.');return renderSide()}
 if(act==='new'){if(saveAsk!=='n'+slot){saveAsk='n'+slot;return renderSide()}saveAsk=null;wrSave(AUTOKEY,snapNow());return newGame(slot)}
 if(act==='export'){const c=toCode(),t=$('#saveCode');t.value=c;t.focus();t.select();let ok=false;try{navigator.clipboard.writeText(c).then(()=>toast('Code copied. Keep it somewhere safe.'),()=>toast('Code is in the box. Select it and copy.'));ok=true}catch(e){}if(!ok)toast('Code is in the box. Select it and copy.');return}
 if(act==='import'){const o=fromCode($('#saveCode').value);if(!o)return toast('That code does not look right.',true);S=Object.assign(fresh(),o,{power:false});selInv=null;cableTool=null;cableFrom=null;socketMode=moveMode=false;shutdown();side=null;closeCard();commit();view('room');return toast('Game loaded from the code.')}
 if(act==='load'){const d=rdSave(k);if(!d||!d.s)return toast('That slot is empty.',true);saveAsk=null;S=Object.assign(fresh(),d.s,{power:false});selInv=null;cableTool=null;cableFrom=null;socketMode=moveMode=false;shutdown();side=null;closeCard();commit();view('room');toast('Loaded '+(n==='auto'?'the autosave':'slot '+n)+'.')}}
function autoSave(){autoAt=Date.now();if(wrSave(AUTOKEY,snapNow())){save();if(side==='saves')renderSide();toast('Autosaved.')}}
setInterval(autoSave,AUTO_MS);
addEventListener('beforeunload',save);
