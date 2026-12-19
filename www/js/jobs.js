// ---- BETA 3: game modes, money, jobs and upgrades ----
const MODES={
 sandbox:{name:'Sandbox',start:0,price:0,sell:0,pay:0,desc:'Every part is free. No money, no jobs. Build anything.'},
 normal:{name:'Normal',start:650,price:1,sell:.6,pay:1,desc:'Start with $650. Earn more with jobs, sell old parts for 60%.'},
 extreme:{name:'Extreme',start:250,price:1.3,sell:.4,pay:.8,desc:'Start with $250, parts cost 30% more, jobs pay 20% less, trade-ins pay 40%. Overheating can burn out your CPU or GPU.'}};
const mode=()=>MODES[S.mode||'sandbox'];
const isFree=()=>(S.mode||'sandbox')==='sandbox';
const priceOf=id=>isFree()?0:Math.round(P[id].price*mode().price);
const sellOf=it=>isFree()?0:Math.round(P[it.id].price*mode().sell/(P[it.id].cat==='ram'?2:1));
const level=()=>Math.min(8,1+Math.floor((S.done||0)/4));
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
const afford=id=>isFree()||(S.money||0)>=priceOf(id);
function moneyLine(){return isFree()?'Sandbox: every part is free.':`Balance <b>${fmt(S.money||0)}</b> · Level ${level()}`}
function pay(base){const a=Math.round(base*mode().pay*(1+.08*(level()-1)));S.money=(S.money||0)+a;S.done=(S.done||0)+1;S.earned=(S.earned||0)+a;sfx('cash');save();ui();return a}
// buying takes money now
function get(id,color){const p=P[id],c=priceOf(id);
 if(!isFree()&&(S.money||0)<c)return toast(`Not enough money. ${p.name} costs ${fmt(c)} and you have ${fmt(S.money||0)}. Try a job.`,true);
 S.money=(S.money||0)-c;
 const it={id,color:color||p.color,uid:S.uid++,lot:lottery()};S.inv.push(it);
 if(p.cat==='ram')S.inv.push({id,color:it.color,uid:S.uid++,lot:lottery()});
 sfx('click');toast(`${p.name} is in your parts tray.${p.cat==='ram'?' Two sticks.':''}${isFree()?'':' Paid '+fmt(c)+'.'}`);save();ui()}
function sellItem(uid){const it=S.inv.find(i=>i.uid===uid);if(!it)return;if(isFree())return toast('Parts are free in Sandbox, nothing to sell.');const v=sellOf(it);S.inv=S.inv.filter(i=>i.uid!==uid);S.money=(S.money||0)+v;sfx('cash');toast(`Sold ${P[it.id].name} for ${fmt(v)}.`);save();ui();renderSide()}
// ---- which jobs exist and what they need ----
const pcUp=()=>S.power&&OS.stage==='desk';
const JOBDEF={
 parcels:{name:'Parcel sorting',pay:'about $60',pc:false,desc:'Quick shift at the warehouse. Match each parcel to the bin of the same colour for 30 seconds.'},
 typing:{name:'Data entry',pay:'about $70',pc:true,desc:'Type the codes you are shown. Needs a working PC with keyboard.'},
 render:{name:'Video render',pay:'$140 and up',pc:true,desc:'Render a client video. A faster PC finishes sooner and earns a bonus. If the PC crashes the render is lost.'},
 support:{name:'Online support tickets',pay:'up to $175',pc:true,net:true,desc:'Answer five PC questions for a client. Needs the internet.'},
 cup:{name:'Gaming cup',pay:'up to $500',pc:true,net:true,fee:25,desc:'Entry $25. Your frame rate decides the prize. Needs the internet and at least 45 fps.'}};
function jobReason(k){const j=JOBDEF[k];if(isFree())return 'Sandbox has no jobs.';if(j.pc){if(!S.monitor||!S.keyboard)return 'Needs a monitor and keyboard.';if(!pcUp())return 'Turn the PC on and boot to the desktop first.'}
 if(j.net&&!linked())return 'Needs internet: wall jack to router, router to PC.';if(j.fee&&(S.money||0)<j.fee)return 'Entry fee '+fmt(j.fee)+'.';if(k==='cup'&&fps()<45)return 'Your PC needs at least 45 fps.';return ''}
function jobList(onlyPc){return Object.keys(JOBDEF).filter(k=>!onlyPc||JOBDEF[k].pc).map(k=>{const j=JOBDEF[k],r=jobReason(k);return`<div class="item"><div class="t"><span>${j.name}</span><span>${j.pay}</span></div><small>${j.desc}</small>${r?`<small style="color:var(--coral)">${r}</small>`:''}<button class="go" data-job="start" data-arg="${k}" ${r?'disabled':''}>Start</button></div>`}).join('')}
function workHTML(){return`<h2>Work</h2><p>${moneyLine()}</p>${jobList(true)}`}
// ---- the jobs and money panel ----
function upgradeTips(){const cats=[['cpu','cpu'],['gpu','gpu'],['cooler','cooler'],['psu','psu'],['monitor','monitor'],['keyboard','keyboard'],['mouse','mouse'],['router','router']],o=[];
 cats.forEach(([k,c])=>{const cur=S[k];if(!cur||!CAT[c])return;const cp=P[cur.id].price,nx=CAT[c].filter(p=>p.price>cp).sort((a,b)=>a.price-b.price)[0];if(nx)o.push([k,nx,P[cur.id]])});return o.slice(0,6)}
function jobsHTML(){
 let h=`<p>${moneyLine()}</p><p>${isFree()?'You are in Sandbox mode. Start a Normal or Extreme game from the Saves panel to earn and spend money.':`Jobs done: ${S.done||0}. Every 4 jobs raises your level and the pay by 8%.`}</p><h3>Jobs</h3>`+jobList(false);
 if(!isFree()){
  const inv=S.inv.filter(i=>true);h+=`<h3>Sell parts from your tray</h3>`+(inv.length?inv.map(i=>`<div class="row" style="justify-content:space-between"><span><i class="dot" style="background:${i.color}"></i> ${P[i.id].name}</span><button data-job="sell" data-arg="${i.uid}">Sell ${fmt(sellOf(i))}</button></div>`).join(''):'<p>Nothing in the tray. Take a part out of your PC to sell it.</p>');
  const t=upgradeTips();h+=`<h3>Upgrade ideas</h3>`+(t.length?t.map(([k,nx,cur])=>`<div class="item"><div class="t"><span>${k.toUpperCase()}: ${nx.name}</span><span>${fmt(priceOf(nx.id))}</span></div><small>${spec(nx)}<br>You have: ${cur.name}. Check it fits your board and PSU.</small><button data-get="${nx.id}" ${afford(nx.id)?'':'disabled'}>Buy it</button></div>`).join(''):'<p>Build a PC first and ideas for better parts show up here.</p>')}
 return h}
// ---- the job window: one overlay for every minigame ----
let jw=null,jt=null;
function jobWin(html,onclose){if(!jw){jw=document.createElement('div');jw.id='jobwin';jw.className='glass';jw.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(520px,92vw);padding:18px;border-radius:18px;max-height:86vh;overflow:auto';document.body.appendChild(jw)}jw.hidden=false;jw.innerHTML=html;jw._close=onclose}
function jobClose(){clearInterval(jt);jt=null;if(jw){jw.hidden=true;jw.innerHTML=''}}
function jobAction(a,arg){
 if(a==='sell')return sellItem(+arg);
 if(a==='start'){const r=jobReason(arg);if(r)return toast(r,true);closeSide();return({parcels:jParcels,typing:jTyping,render:jRender,support:jSupport,cup:jCup})[arg]()}
 if(a==='close')return jobClose()}
const jhead=(t,r='')=>`<div class="row" style="justify-content:space-between;margin:0 0 10px"><h2 style="margin:0">${t}</h2><button data-job="close">Quit</button></div>${r}`;
const bar=p=>`<div style="height:10px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden;margin:10px 0"><div id="jbar" style="height:100%;width:${p}%;background:var(--mint,#3ee6a8)"></div></div>`;
function jDone(title,msg,amt){clearInterval(jt);jobWin(jhead(title)+`<p style="font-size:16px">${msg}</p>${amt!=null?`<p><b>${amt>0?'+'+fmt(amt):'Nothing earned'}</b> · Balance ${fmt(S.money||0)}</p>`:''}<div class="row"><button class="go" data-job="close">Done</button></div>`)}
function jParcels(){
 const cols=[['Red','#e5383b'],['Blue','#2563eb'],['Green','#18b45a'],['Yellow','#ffc21a']];let ok=0,bad=0,streak=0,t=30,cur=0;
 const draw=()=>{cur=Math.floor(Math.random()*4);jobWin(jhead('Parcel sorting',`<p>Time left <b>${t}</b>s · Sorted <b>${ok}</b></p>`)+`<div style="height:90px;border-radius:14px;background:${cols[cur][1]};display:grid;place-items:center;font:700 22px var(--disp);color:#fff;margin:6px 0 12px;box-shadow:inset 0 -8px 0 rgba(0,0,0,.2)">PARCEL</div><div class="row">${cols.map((c,i)=>`<button data-pc="${i}" style="flex:1;background:${c[1]};color:#fff;font-weight:700;min-height:48px">${c[0]}</button>`).join('')}</div>`)};
 jw&&(jw.onclick=null);draw();
 jw.onclick=e=>{const b=e.target.closest('[data-pc]');if(!b)return;if(+b.dataset.pc===cur){ok++;streak++;sfx('click')}else{bad++;streak=0;sfx('err')}draw()};
 jt=setInterval(()=>{t--;if(t<=0){clearInterval(jt);jw.onclick=null;const a=pay(Math.max(0,ok*3-bad*2)+(ok>=15?10:0));jDone('Shift over',`${ok} parcels sorted, ${bad} wrong.`,a)}else{const s=jw.querySelector('p b');if(s)s.textContent=t}},1000)}
function jTyping(){
 const w=['SSD-4821','NVME-77','RAM-DDR5','PSU-850W','GPU-RTX9','CPU-LGA17','FAN-120','BIOS-F31','PCIE-5.0','HDMI-2.1','AIO-360','VRM-12+2'].sort(()=>Math.random()-.5).slice(0,6);let i=0,ok=0,t=45;
 const draw=()=>{jobWin(jhead('Data entry',`<p>Time left <b id="jt">${t}</b>s · Done ${ok}/${w.length}</p>`)+`<div style="font:700 28px monospace;text-align:center;margin:14px 0;letter-spacing:.08em">${w[i]}</div><input id="jin" autocomplete="off" autocapitalize="characters" style="width:100%;padding:12px;border-radius:12px;font:600 18px monospace;background:rgba(0,0,0,.3);color:inherit;border:1px solid rgba(255,255,255,.2)" placeholder="Type it here and press Enter">`);const el=jw.querySelector('#jin');el.focus();
  el.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){if(el.value.trim().toUpperCase()===w[i]){ok++;sfx('click')}else sfx('err');i++;if(i>=w.length)return fin();draw()}}};
 const fin=()=>{clearInterval(jt);const a=pay(ok*12+(t>15?6:0));jDone('Batch sent',`${ok} of ${w.length} codes correct.`,a)};
 draw();jt=setInterval(()=>{t--;const e=jw.querySelector('#jt');if(e)e.textContent=t;if(t<=0)fin()},1000)}
function jRender(){
 const f=Math.max(10,fps()),secs=Math.round(Math.max(12,Math.min(90,70/(f/40)))),bonus=Math.min(100,Math.round(f/2));let t=0;
 jobWin(jhead('Video render',`<p>Your PC makes about <b>${Math.round(f)} fps</b>, so this render takes <b>${secs}</b> seconds. Faster parts finish sooner and pay a bonus. Keep the PC on and cool.</p>`)+bar(0)+`<p id="jmsg">Rendering...</p>`);
 jt=setInterval(()=>{t+=.5;if(!pcUp()){clearInterval(jt);return jDone('Render lost','The PC went down before the render finished.',0)}const b=jw.querySelector('#jbar');if(b)b.style.width=Math.min(100,t/secs*100)+'%';if(t>=secs){clearInterval(jt);const a=pay(140+bonus);jDone('Render finished','The client loved it.',a)}},500)}
const SUPQ=[['A PC turns on but shows nothing on the monitor. What do you check first?',['The cable from the monitor to the graphics card','Reinstall the sound driver','Buy more RAM'],0],
 ['The CPU runs at 95°C idle right after a build. Most likely cause?',['Too much RAM','No thermal paste or cooler not tight','The keyboard'],1],
 ['Which cable gives a monitor the highest refresh rate here?',['VGA','DVI','DisplayPort'],2],
 ['The PC restarts under heavy load only. What is suspicious?',['A weak power supply','The mouse','The wallpaper'],0],
 ['What does dust in a case do?',['Makes the PC quieter','Traps heat so parts run hotter','Nothing at all'],1],
 ['The internet works on the router but not in the PC. What is missing?',['A LAN cable from router to PC','A bigger case','RGB lighting'],0],
 ['Why add thermal paste?',['It fills tiny gaps so heat moves into the cooler','It glues the CPU in','It cleans the socket'],0],
 ['More overclock voltage causes what?',['Less heat','More heat','No change'],1]];
function jSupport(){
 const q=SUPQ.slice().sort(()=>Math.random()-.5).slice(0,5);let i=0,ok=0;
 const draw=()=>{const [t,o,c]=q[i];jobWin(jhead('Support tickets',`<p>Ticket ${i+1} of 5 · Correct ${ok}</p>`)+`<p style="font-size:16px"><b>${t}</b></p><div class="row" style="flex-direction:column;align-items:stretch">${o.map((x,k)=>`<button data-sq="${k}" style="text-align:left;min-height:44px">${x}</button>`).join('')}</div>`);
  jw.onclick=e=>{const b=e.target.closest('[data-sq]');if(!b)return;if(+b.dataset.sq===c){ok++;sfx('click')}else sfx('err');i++;if(i>=5){jw.onclick=null;const a=pay(ok*35);jDone('Tickets closed',`${ok} of 5 answers right.`,a)}else draw()}};
 draw()}
function jCup(){
 S.money-=25;save();ui();const f=fps(),secs=20;let t=0;
 jobWin(jhead('Gaming cup',`<p>Your PC pushes <b>${Math.round(f)} fps</b>. Playing the final...</p>`)+bar(0));
 jt=setInterval(()=>{t+=.5;if(!pcUp()){clearInterval(jt);return jDone('Disqualified','The PC went down mid match. Entry fee lost.',0)}const b=jw.querySelector('#jbar');if(b)b.style.width=Math.min(100,t/secs*100)+'%';if(t>=secs){clearInterval(jt);const prize=Math.max(0,Math.min(500,Math.round((f-40)*4.5)));const a=prize?pay(prize):0;jDone('Final over',prize?'You placed on the podium.':'Not fast enough this time.',a)}},500)}
// ---- game mode picker and new games ----
function newGame(m){S=fresh();S.mode=m;S.money=MODES[m].start;S.done=0;selInv=null;cableTool=null;cableFrom=null;socketMode=moveMode=false;shutdown();side=null;closeCard();jobClose();const mp=document.getElementById('modewin');if(mp)mp.hidden=true;commit();view('room');toast(`${MODES[m].name} game started.`)}
function modePicker(){let mw=document.getElementById('modewin');if(!mw){mw=document.createElement('div');mw.id='modewin';mw.className='glass';mw.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(560px,92vw);padding:20px;border-radius:18px;max-height:90vh;overflow:auto';document.body.appendChild(mw)}
 mw.hidden=false;mw.innerHTML=`<h2 style="margin:0 0 6px">Choose a game mode</h2><p style="color:var(--mute)">You can start another mode any time from the Saves panel. Each save remembers its mode.</p>`+Object.keys(MODES).map(k=>`<div class="item"><div class="t"><span>${MODES[k].name}</span></div><small>${MODES[k].desc}</small><button class="go" data-newgame="${k}">Start ${MODES[k].name}</button></div>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-newgame]');if(b)newGame(b.dataset.newgame)});
function initMode(){if(!S.mode){if(S.desk||S.inv.length||S.case){S.mode='sandbox'}else{modePicker()}}if(S.money==null)S.money=0}
initMode();
