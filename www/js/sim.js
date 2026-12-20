// Beta physics: heat soak, boost and throttling, dust, fan curves, PSU efficiency, VRM heat.
// These definitions replace the simpler ones in game.js and os.js (they load later).
const SIM=3;                       // the stress test runs three times faster than real time
const PSUEFF={u1:.82,u2:.86,u3:.90,u4:.91,u5:.92,u6:.945};
const lotOf=o=>(o&&o.lot)||1;
function gpuBase(g){return Math.round(1400+g.perf*3)}
function fanAir(){return Object.values(S.fans).reduce((a,f)=>a+P[f.id].air,0)}
// how much air moves through the case: intake in front, exhaust at the back and top
function airflow(){let inn=0,out=0;
 Object.entries(S.fans).forEach(([k,f])=>{const a=P[f.id].air;if(k[0]==='f')inn+=a;else out+=a});
 if(S.cooler&&P[S.cooler.id].type==='aio')out+=P[S.cooler.id].size*.7;
 if(isBlock())Object.values(rads()).forEach(o=>{if(o)out+=P[o.id].size*.5});
 let fl=.5*(inn+out)+.5*Math.min(inn,out);
 const c=S.case&&P[S.case.id];if(c&&c.look==='open')fl+=1.6;if(!S.panel)fl+=.7;
 return fl}
function cpuInfo(){const c=P[S.cpu.id],ok=c.unl&&P[S.mobo.id].oc;const mult=ok?S.oc.mult:0,volt=ok?S.oc.volt:1.2;const ghz=+(c.ghz+mult*.1).toFixed(1);
 const L=lotOf(S.cpu),w=c.w*(ghz/c.ghz)*Math.pow(volt/1.2,2);const limit=(c.ghz+c.hr*.5+(volt-1.2)*3.2)*(.97+(L-.9)*.3);return{c,ok,ghz,volt,w,limit}}
function totalPower(load=1){const a=cpuInfo().w*load,g=S.gpu?P[S.gpu.id].w*(1+S.oc.core/1500)*load:0;return Math.round(a+g+45+Object.keys(S.fans).length*3)}
function psuEff(id,frac){const peak=PSUEFF[id]||.85;let e=peak-.45*Math.pow(frac-.5,2);if(frac<.1)e-= (.1-frac)*1.1;return Math.max(.6,Math.min(peak,e))}
function fps(){const i=cpuInfo(),cpuf=i.c.spd*((OS.cpuGHz||i.ghz)/i.c.ghz);if(!S.gpu)return 14+Math.round(cpuf/40);
 const g=P[S.gpu.id],base=gpuBase(g),mhz=OS.gpuMHz||base+S.oc.core;const ch=S.ram.filter(x=>x).length>=2?1:.82;const x=S.oc.xmp?1.07:1;
 const rams=S.ram.filter(r=>r),mt=rams.length?rams.reduce((a,r)=>a+P[r.id].mt,0)/rams.length:3200;
 let f=g.perf*(mhz/(base+0))*(1+S.oc.mem/15000)*ch*x*Math.pow(mt/5200,.1)*(.75+Math.min(.35,cpuf/900));if(!S.driver)f*=.25;return Math.max(3,Math.round(f))}
function instability(cl,gl){const i=cpuInfo(),r=[];const m=OS.m;
 if(cl&&i.ghz>i.limit+.001)r.push(['CLOCK_WATCHDOG_TIMEOUT',(i.ghz-i.limit)*.6,'CPU clock too high for this voltage']);
 if(cl&&i.ghz>i.c.ghz&&m&&m.die>96)r.push(['CLOCK_WATCHDOG_TIMEOUT',.12,'The overclocked CPU got too hot to stay stable']);
 if(cl&&i.w>P[S.mobo.id].vrm*1.15)r.push(['WHEA_UNCORRECTABLE_ERROR',.2,'The motherboard power stages are overloaded']);
 if(S.gpu&&gl){const g=P[S.gpu.id],L=lotOf(S.gpu),hr=g.hr*(.9+L*.1);if(S.oc.core>hr)r.push(['VIDEO_TDR_FAILURE',(S.oc.core-hr)/250,'GPU core overclock too high']);if(S.oc.mem>hr*6)r.push(['VIDEO_MEMORY_MANAGEMENT',(S.oc.mem-hr*6)/1500,'GPU memory overclock too high'])}
 if(S.oc.xmp){const rams=S.ram.filter(x=>x);if(rams.length){const mt=Math.max(...rams.map(q=>P[q.id].mt)),vrm=P[S.mobo.id].vrm,cap=vrm>=300?7400:vrm>=200?6600:5800;if(mt>cap)r.push(['MEMORY_MANAGEMENT',(mt-cap)/3000,'The memory profile is too fast for this motherboard'])}}
 return r}
// ---- fan sound: filtered noise, louder as the fans speed up ----
let hum=null;
function fanSound(frac){if(!S.sound||!frac){if(hum)hum.g.gain.value=0;return}
 try{if(!hum){const ac=actx||(actx=new (window.AudioContext||window.webkitAudioContext)());const len=ac.sampleRate*2,b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
  const src=ac.createBufferSource();src.buffer=b;src.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;const g=ac.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(ac.destination);src.start();hum={g,f}}
  hum.g.gain.value=.02+.09*frac*frac;hum.f.frequency.value=400+frac*900}catch(e){hum=null}}
// ---- the heat model, run twice a second ----
let stressAcc=0;
function tickHeat(dt){
 if(!S.power||!S.cpu||!S.cooler){fanSound(0);return}
 stressAcc+=dt;if(stressAcc<.5)return;const step=stressAcc;stressAcc=0;const ds=step*SIM;
 if(isBlock()&&S.air>0&&loopState().ok)S.air=Math.max(0,S.air-step*.01);
 OS.fan=OS.fan||.3;
 const s=OS.stress,cl=s&&s.mode!=='gpu'?1:.08,gl=s&&s.mode!=='cpu'?1:.05;
 const amb=S.ambient||22,i=cpuInfo(),k=P[S.cooler.id],mb=P[S.mobo.id],g=S.gpu&&P[S.gpu.id],dust=S.dust||0;
 const m=OS.m||(OS.m={cs:amb+1,hs:amb+6,die:amb+8,gpu:amb+8,vrm:amb+6});
 // clocks: boost when cool, throttle when hot or when the board's power stages overheat
 let f=1;if(m.die>93)f-=(m.die-93)*.035;if(m.vrm>100)f-=(m.vrm-100)*.04;f=Math.max(.45,f);
 const boost=cl>.5?(m.die<62?.12:m.die<78?.05:0):0;
 OS.cpuGHz=+(i.ghz*f+boost).toFixed(2);OS.throttle=f<.99;
 const base=g?gpuBase(g):0;
 if(g)OS.gpuMHz=Math.round(base+S.oc.core-Math.max(0,(m.gpu-62)/6)*15-Math.max(0,m.gpu-88)*25);
 // power
 const leak=1+Math.max(0,m.die-50)*.004;
 const pc=i.w*(.1+.9*cl)*(OS.cpuGHz/i.ghz)*leak;
 const vg=1+S.oc.core/2500,pg=g?g.w*gl*vg*vg*(1+S.oc.mem/12000)*(OS.gpuMHz/(base+S.oc.core||1)):0;
 const total=pc+pg+45+Object.keys(S.fans).length*3+OS.fan*10;
 const psuW=P[S.psu.id].w,frac=total/psuW,eff=psuEff(S.psu.id,frac);
 OS.dc=total;OS.wall=total/eff;OS.eff=eff;
 // case air, heatsink, die: three thermal masses with different speeds
 const fl=airflow(),caseT=amb+2+(total/100)*(4.6/(1+fl*.9));
 m.cs+=(caseT-m.cs)*Math.min(1,ds/90);
 const hot=Math.max(m.die-55,(m.gpu-45)*.9);OS.fan=Math.max(.3,Math.min(1,.3+hot/38));
 const Rc=(52/coolerCap())/(.45+.55*OS.fan)*(1+dust*.5);
 m.hs+=((m.cs+pc*Rc)-m.hs)*Math.min(1,ds/28);
 const amt=S.paste?S.paste.amt:0;
 const paste=!S.paste||amt<.08?28:P[S.paste.id].d+(amt<.35?8:amt>.85?5:0);
 const dieT=m.hs+paste*Math.max(.15,pc/i.w)+(i.volt-1.2)*30*cl;
 m.die+=(dieT-m.die)*Math.min(1,ds/4);
 if(g){const rise=(30+24/g.fans)+Math.max(0,g.w-350)/12,gT=m.cs+rise*(pg/g.w||0)*(1+dust*.3)+gl*(S.oc.core/14+S.oc.mem/120);m.gpu+=(gT-m.gpu)*Math.min(1,ds/10)}else m.gpu=m.cs;
 const vT=m.cs+(pc/mb.vrm)*52*(1+dust*.2);m.vrm+=(vT-m.vrm)*Math.min(1,ds/20);
 OS.temp=[m.die,g?m.gpu:0];OS.vrm=m.vrm;
 // dust arrives with the intake air and stays until you clean it
 let intake=0;Object.entries(S.fans).forEach(([kk,ff])=>{if(kk[0]==='f')intake+=P[ff.id].air});
 S.dust=Math.min(1,dust+step*.0004*(.4+intake*.3));
 if((OS.saveAcc=(OS.saveAcc||0)+step)>10){OS.saveAcc=0;save()}
 fanSound(OS.fan);
 const live=$('#live');if(live)live.innerHTML=`CPU ${Math.round(m.die)}°C · ${OS.cpuGHz} GHz${g?`<br>GPU ${Math.round(m.gpu)}°C · ${OS.gpuMHz} MHz`:''}<br>Fans ${Math.round(OS.fan*100)}% · ${Math.round(OS.dc)} W`;
 // protection
 if(m.die>=105||m.gpu>=105||m.vrm>=125){shutdown();$('#screen').hidden=true;sfx('err');const hot=m.die>=105?'cpu':m.gpu>=105?'gpu':null;m.die=Math.min(m.die,100);if(S.mode==='extreme'&&hot&&S[hot]&&Math.random()<.4){const nm=P[S[hot].id].name;S[hot]=null;if(hot==='cpu')S.lever=false;commit();return toast(`Thermal shutdown, and the ${nm} burnt out! It is gone for good.`,true)}commit();return toast('Thermal shutdown! The PC overheated. Check paste, cooler, fans and dust.',true)}
 if(!OS.warned&&(m.die>=90||m.gpu>=88||m.vrm>=105)){OS.warned=true;toast('<b>Getting hot.</b> The CPU slows itself down above 93°C. Check paste, cooler, fans and dust.',true)}
 if(m.die<80&&m.gpu<78&&m.vrm<95)OS.warned=false;
 if(s&&OS.stage==='desk'){s.t+=step;s.peak=Math.max(s.peak||0,m.die);s.thr=s.thr||OS.throttle;OS.hist.push([m.die,m.gpu,m.vrm]);if(OS.hist.length>120)OS.hist.shift();
  if(total>psuW*1.05){shutdown();$('#screen').hidden=true;commit();return toast('The power supply tripped under load.',true)}
  if(s.t>3)for(const r of instability(s.mode!=='gpu',s.mode!=='cpu'))if(Math.random()<r[1]*step*.5)return bsod(r[0],r[2]);
  if(s.t>=40){const cf=s.mode!=='gpu'?i.c.spd*(OS.cpuGHz/i.c.ghz)*10:0,gf=s.mode!=='cpu'?fps()*30:0;OS.result=`<b>Passed. Score ${Math.round(cf+gf)}.</b> Hottest CPU ${Math.round(s.peak)}°C.${s.thr?' The CPU had to slow down to stay cool, so the score is lower than it could be.':' No throttling.'}`;OS.stress=null;sfx('chime')}}
 if(OS.stage==='desk')refreshScreen()}
function statsHTML(s){const m=OS.m||{},g=S.gpu&&P[S.gpu.id];const db=Math.round(21+(OS.fan||.3)*22+Object.keys(S.fans).length*1.2);
 const t=(a,b)=>`<div>${a}<b>${b}</b></div>`;
 return`<div class="stats">${t('CPU temp',Math.round(OS.temp[0])+'°C')}${t('GPU temp',g?Math.round(OS.temp[1])+'°C':'–')}${t('Board power stages',Math.round(OS.vrm||0)+'°C')}${t('CPU clock',(OS.cpuGHz||cpuInfo().ghz)+' GHz')}${t('GPU clock',g?(OS.gpuMHz||gpuBase(g)+S.oc.core)+' MHz':'–')}${t('Fans',Math.round((OS.fan||.3)*100)+'%')}${t('Noise','about '+db+' dB')}${t('Power (PC)',Math.round(OS.dc||totalPower(s?1:.15))+' W / '+P[S.psu.id].w+' W')}${t('From the wall',Math.round(OS.wall||0)+' W · '+Math.round((OS.eff||0)*100)+'%')}${t('FPS',s&&s.mode!=='cpu'?fps():'–')}${t('Room',(S.ambient||22)+'°C')}${t('Dust in case',Math.round((S.dust||0)*100)+'%')}${t('Time',(s?Math.floor(s.t):0)+' / 40 s')}</div>`}
