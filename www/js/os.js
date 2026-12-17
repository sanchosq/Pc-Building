const OS={stage:'off',app:null,temp:[30,30],stress:null,code:'',why:'',prog:0,drive:null,hist:[],t:0,net:''};
const osName=()=>({os1:'NovaOS 11',os2:'Penguin Linux',os3:'RetroOS 98'})[S.os.id];
function drives(){const d=[];S.nvme.forEach((x,i)=>x&&d.push(['n'+i,x]));S.drives.forEach((x,i)=>x&&d.push(['d'+i,x]));return d}
function bsod(code,why){OS.stage='bsod';OS.code=code;OS.why=why;OS.stress=null;OS.app=null;sfx('err');refreshScreen();if($('#screen').hidden)toast('Blue screen: '+why,true)}
function drawScreen(g,W,H){
 const txt=(s,y,size,col='#fff')=>{g.fillStyle=col;g.font=`700 ${size}px sans-serif`;g.textAlign='center';g.fillText(s,W/2,y)};
 g.fillStyle='#05060a';g.fillRect(0,0,W,H);
 if(!S.power){return}
 if(!hasSignal()){txt('NO SIGNAL',H/2,36,'#8d93a5');return}
 if(OS.stage==='bsod'){g.fillStyle='#0a57c2';g.fillRect(0,0,W,H);txt(':(',H*.38,80);txt('Your PC ran into a problem',H*.62,26);txt(OS.code,H*.78,18);return}
 if(OS.stage==='desk'){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#2338a8');gr.addColorStop(.6,'#7a2fb5');gr.addColorStop(1,'#f0607a');g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(OS.stress){txt('STRESS TEST',40,24);txt(Math.round(OS.temp[0])+'°C CPU'+(S.gpu?'   '+Math.round(OS.temp[1])+'°C GPU':''),H/2,34,'#3ee6a8');txt(fps()+' FPS',H*.75,40,'#ffbc2e')}else{txt(osName(),H/2,40);g.fillStyle='#0008';g.fillRect(0,H-26,W,26)}return}
 g.fillStyle='#0a1a6b';g.fillRect(0,0,W,H);txt(OS.stage==='install'?'Installing... '+Math.round(OS.prog)+'%':OS.stage==='post'?'WORKSHOP BIOS':'BIOS',H/2,32)}
function openScreen(){
 if(!S.monitor)return toast('There is no monitor yet.',true);
 if(!S.power)return toast('The screen is dark. Press the power button on the PC.');
 if(!hasSignal())return toast(powered('mon:ac')?'No signal. Check the video cable and which port it is in.':'The monitor has no power.',true);
 closeSide();closeCard();$('#screen').hidden=false;renderScreen()}
function refreshScreen(){if(screenMesh){const c=screenMesh.material.map.image;drawScreen(c.getContext('2d'),c.width,c.height);screenMesh.material.map.needsUpdate=true}if(!$('#screen').hidden)renderScreen()}
const barHTML=`<div class="head" style="background:#090b18"><span id="osTitle"></span><span><button data-os="off">Shut down</button> <button data-os="close">Step back</button></span></div>`;
function renderScreen(){
 if(!S.power||!hasSignal()){$('#screen').hidden=true;return}
 const mouse=hasDevice('mouse:lead'),kb=hasDevice('kb:lead');let h='',cls='bios',title='';
 if(OS.stage==='bsod'){cls='bsod';title='Stopped';h=`<div class="face">:(</div><h2>Your PC ran into a problem and needs to restart.</h2><p>${OS.why}.</p><p>Stop code: <b>${OS.code}</b></p><p><button class="go" data-os="restart">Restart</button></p>`}
 else if(OS.stage==='post'){title='Power-on self test';h=`<h2>WORKSHOP BIOS</h2><p>CPU: ${P[S.cpu.id].name} @ ${cpuInfo().ghz} GHz<br>Memory: ${S.ram.filter(x=>x).reduce((a,r)=>a+P[r.id].gb/2,0)} GB<br>Graphics: ${S.gpu?P[S.gpu.id].name:'built into CPU'}<br>Drives: ${drives().map(d=>P[d[1].id].name).join(', ')||'none'}<br>USB: ${S.usb?P[S.usbStick.id].name:'no installer'}<br>Keyboard: ${kb?'detected':'NOT DETECTED'}</p><p>Starting…</p>`}
 else if(OS.stage==='bios'){title='Boot menu';
  if(!kb&&!mouse)h='<h2>No keyboard or mouse</h2><p>Plug one into a USB port on the back of the PC.</p>';
  else if(S.usb){const d=drives();h=`<h2>Install ${P[S.usbStick.id].name.replace(' installer USB','').replace(' USB','')}</h2><p>Choose the drive to install on:</p>`+(d.length?d.map(a=>`<div class="row"><button data-os="install" data-v="${a[0]}">${P[a[1].id].name} · ${P[a[1].id].mbs} MB/s</button></div>`).join(''):'<p>No drive found. Install an NVMe, SSD or hard drive.</p>')+(S.os?'<p><button data-os="boot">Keep my current system and start it</button></p>':'')}
  else h='<h2>No bootable drive</h2><p>Get an operating system USB stick from the shop and plug it into a USB port.</p>'}
 else if(OS.stage==='install'){title='Setup';h=`<h2>Installing…</h2><p>Do not turn off your PC.</p><div class="bar"><span style="width:${OS.prog}%"></span></div><p>${Math.round(OS.prog)}%</p>`}
 else if(OS.stage==='desk'){cls='wall';title=`${osName()} · ${S.hz} Hz · ${linked()?'online':'no internet'}`;
  h=`<div class="row">${[['display','Display'],['tune','Overclock'],['stress','Stress test'],['net','Internet'],['sys','My PC']].map(a=>`<button class="${OS.app===a[0]?'on':''}" data-os="app" data-v="${a[0]}">${a[1]}</button>`).join('')}</div>`+(mouse?'':'<div class="win">No mouse found. Plug one into a USB port to use this system.</div>')+(OS.app&&mouse?`<div class="win">${appHTML()}</div>`:'')}
 const m=$('#mon'),sc=$('#os')?$('#os').scrollTop:0;m.innerHTML=barHTML+`<div id="os" class="${cls}">${h}</div>`;$('#osTitle').textContent=title;$('#os').scrollTop=sc;if(OS.app==='stress')drawGraph()}
function appHTML(){
 const m=P[S.monitor.id];
 if(OS.app==='display'){const v=videoLink();return`<h2>Display</h2><p>${m.name} over ${CABLES[v.type][0]}. The monitor handles up to ${m.hz} Hz and this cable up to ${CABLEHZ[v.type]} Hz. Going higher will crash the PC.</p><div class="row">${[30,60,75,120,144,165,240,360].map(z=>`<button class="${S.hz===z?'on':''}" data-os="hz" data-v="${z}">${z} Hz</button>`).join('')}</div>`}
 if(OS.app==='tune'){const i=cpuInfo(),r=(k,l,min,max,st,v,dis)=>`<label>${l}: <b id="v_${k}">${v}</b><input type="range" id="oc_${k}" data-oc="${k}" min="${min}" max="${max}" step="${st}" value="${v}" ${dis?'disabled':''}></label>`;
  return`<h2>Overclock</h2><p>${i.ok?'CPU unlocked. More clock needs more voltage, and more voltage makes more heat.':'CPU overclocking is locked. You need an unlocked processor and a board that allows it.'}</p>${r('mult','CPU boost (×100 MHz)',0,14,1,S.oc.mult,!i.ok)}${r('volt','CPU voltage (V)',1.1,1.5,.01,S.oc.volt,!i.ok)}<p>Now ${i.ghz} GHz, about ${Math.round(i.w)} W</p>${S.gpu?r('core','GPU core offset (MHz)',0,500,10,S.oc.core)+r('mem','GPU memory offset (MHz)',0,2500,50,S.oc.mem):'<p>No graphics card installed.</p>'}<div class="row"><button class="${S.oc.xmp?'on':''}" data-os="xmp">RAM XMP profile ${S.oc.xmp?'on':'off'}</button><button data-os="reset">Reset to stock</button></div>`}
 if(OS.app==='stress'){const s=OS.stress;return`<h2>Stress test</h2><div class="row">${[['cpu','CPU'],['gpu','GPU'],['both','Everything']].map(a=>`<button class="${s&&s.mode===a[0]?'on':'go'}" data-os="stress" data-v="${a[0]}" ${a[0]!=='cpu'&&!S.gpu?'disabled':''}>Test ${a[1]}</button>`).join('')}<button data-os="stop" ${s?'':'disabled'}>Stop</button></div>
 <div class="stats"><div>CPU temp<b>${Math.round(OS.temp[0])}°C</b></div><div>GPU temp<b>${S.gpu?Math.round(OS.temp[1])+'°C':'–'}</b></div><div>Power<b>${totalPower(s?1:.15)} W</b></div><div>PSU<b>${P[S.psu.id].w} W</b></div><div>FPS<b>${s&&s.mode!=='cpu'?fps():'–'}</b></div><div>Time<b>${s?Math.floor(s.t):0} / 40 s</b></div></div><canvas id="graph" width="600" height="110"></canvas><p>${OS.result||'Orange is CPU, blue is GPU. A 40 second run without a crash counts as stable.'}${OS.temp[0]>=94?' <b>CPU is throttling.</b>':''}</p>`}
 if(OS.app==='net'){if(!linked())return`<h2>No internet</h2><p>Put a router in the room, give it power from a wall socket, then run an Ethernet cable from the router to the PC.</p>`;const r=P[S.router.id];return`<h2>Connected</h2><p>${r.name}</p><div class="row"><button data-os="speed">Run speed test</button>${S.gpu?`<button class="go" data-os="driver" ${S.driver?'disabled':''}>${S.driver?'Graphics driver installed':'Download graphics driver'}</button>`:''}</div><p>${OS.net}</p>`}
 const d=drives();return`<h2>My PC</h2><p>${osName()} on ${(d.find(a=>a[0]===S.os.drive)||[0,{id:''}])[1].id?P[d.find(a=>a[0]===S.os.drive)[1].id].name:'?'}<br>${P[S.cpu.id].name}<br>${S.gpu?P[S.gpu.id].name+(S.driver?'':' (no driver yet, FPS is low)'):'Built-in graphics'}<br>${S.ram.filter(x=>x).length} RAM stick(s)${S.ram.filter(x=>x).length<2?', single channel':''}<br>Storage: ${d.map(a=>P[a[1].id].name).join(', ')}</p>`}
function drawGraph(){const c=$('#graph');if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,600,110);g.strokeStyle='#ffffff22';[40,70,100].forEach(t=>{const y=110-t;g.beginPath();g.moveTo(0,y);g.lineTo(600,y);g.stroke();g.fillStyle='#fff8';g.fillText(t+'°',3,y-2)});
 [['#ff7a1a',0],['#48c6ff',1]].forEach(([col,i])=>{g.strokeStyle=col;g.lineWidth=2;g.beginPath();OS.hist.forEach((h,x)=>{const y=110-h[i];x?g.lineTo(x*5,y):g.moveTo(x*5,y)});g.stroke()})}
function osAction(a,v){
 if(a==='close'){$('#screen').hidden=true;return}
 if(a==='off'){shutdown();$('#screen').hidden=true;return commit()}
 if(a==='restart'){if(OS.code==='DISPLAY_TIMING_FAILURE')S.hz=60;OS.stage='post';OS.t=performance.now();sfx('boot')}
 if(a==='install'){OS.stage='install';OS.prog=0;OS.drive=v}
 if(a==='boot'){OS.stage='desk';sfx('chime')}
 if(a==='app'){OS.app=v;OS.result=''}
 if(a==='hz'){S.hz=+v;const lim=Math.min(P[S.monitor.id].hz,CABLEHZ[videoLink().type]);save();if(S.hz>lim)return bsod('DISPLAY_TIMING_FAILURE',`${S.hz} Hz is more than the ${lim} Hz this monitor and cable can show`);toast(`Display now runs at ${S.hz} Hz`)}
 if(a==='xmp'){S.oc.xmp=!S.oc.xmp}
 if(a==='reset')S.oc={mult:0,volt:1.2,core:0,mem:0,xmp:false};
 if(a==='stress'){OS.stress={mode:v,t:0};OS.hist=[];OS.result=''}
 if(a==='stop'){OS.stress=null}
 if(a==='speed'){const s=Math.round(P[S.router.id].mbps*(.85+Math.random()*.12));OS.net=`Download ${s} Mbit/s · ping ${4+Math.floor(Math.random()*12)} ms`}
 if(a==='driver'){S.driver=true;OS.net='Driver installed. Games now run at full speed.';sfx('chime')}
 save();refreshScreen()}
function tickOS(dt){
 if(!S.power)return;
 if(OS.stage==='post'&&performance.now()-OS.t>2200){const d=drives();const os=S.os&&d.some(a=>a[0]===S.os.drive);if(os&&!S.usb){OS.stage='desk';OS.app=null;sfx('chime')}else{if(!os)S.os=null;OS.stage='bios'}
  const v=videoLink();if(OS.stage==='desk'&&v){const lim=Math.min(P[S.monitor.id].hz,CABLEHZ[v.type]);if(S.hz>lim)return bsod('DISPLAY_TIMING_FAILURE',`${S.hz} Hz is too much for this monitor and cable`)}
  if(OS.stage==='desk'&&cpuInfo().ghz>cpuInfo().limit+.35)return bsod('IRQL_NOT_LESS_OR_EQUAL','The CPU overclock is far too high to even start');refreshScreen()}
 if(OS.stage==='install'){const d=drives().find(a=>a[0]===OS.drive);if(!d){OS.stage='bios';return}OS.prog+=dt*Math.max(6,Math.min(35,Math.sqrt(P[d[1].id].mbs)/3));
  if(OS.prog>=100){S.os={id:S.usbStick.id,drive:OS.drive};S.inv.push(S.usbStick);S.usb=null;S.driver=false;OS.stage='desk';OS.app=null;sfx('chime');toast('Installed. The USB stick is back in your tray.');commit()}refreshScreen()}
}
let stressAcc=0;
function tickHeat(dt){
 if(!S.power||!S.cpu||!S.cooler)return;stressAcc+=dt;if(stressAcc<.5)return;const step=stressAcc;stressAcc=0;
 const s=OS.stress,cl=s&&s.mode!=='gpu'?1:.08,gl=s&&s.mode!=='cpu'?1:.05;const t=targets(cl,gl);
 for(let i=0;i<2;i++)OS.temp[i]+=(t[i]-OS.temp[i])*Math.min(1,step*.2);
 if(!OS.warned&&(OS.temp[0]>=90||OS.temp[1]>=88)){OS.warned=true;toast('<b>Getting hot.</b> Above 94°C the CPU slows itself down. Check paste, cooler and fans.',true)}if(OS.temp[0]<80&&OS.temp[1]<78)OS.warned=false;
 if(OS.temp[0]>=106||OS.temp[1]>=104){shutdown();$('#screen').hidden=true;sfx('err');commit();return toast('Thermal shutdown! The PC overheated. Check paste, cooler and fans.',true)}
 if(s&&OS.stage==='desk'){s.t+=step;OS.hist.push([OS.temp[0],OS.temp[1]]);if(OS.hist.length>120)OS.hist.shift();
  if(s.mode!=='gpu'&&totalPower()>P[S.psu.id].w||s.mode!=='cpu'&&totalPower()>P[S.psu.id].w){shutdown();$('#screen').hidden=true;commit();return toast('The power supply tripped under load.',true)}
  if(s.t>3)for(const r of instability(s.mode!=='gpu',s.mode!=='cpu'))if(Math.random()<r[1]*step*.5)return bsod(r[0],r[2]);
  if(s.t>=40){const score=Math.round((s.mode!=='gpu'?cpuInfo().c.spd*cpuInfo().ghz/cpuInfo().c.ghz*10*(OS.temp[0]>=94?.8:1):0)+(s.mode!=='cpu'?fps()*30:0));OS.result=`<b>Passed. Score ${score}.</b>`;OS.stress=null;sfx('chime')}}
 if(OS.stage==='desk')refreshScreen()}
