let actx=null;
function tone(f,d,type='square',v=.05,when=0){if(!S.sound)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+when;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+d)}catch(e){}}
function sfx(n){if(n==='click'){tone(900,.05);tone(400,.08,'square',.05,.04)}else if(n==='unplug')tone(220,.1,'triangle');else if(n==='screw')tone(130+Math.random()*60,.05,'sawtooth',.03);else if(n==='boot')tone(1000,.15,'square',.05);else if(n==='err'){tone(500,.25);tone(500,.25,'square',.05,.35)}else if(n==='chime'){[523,659,784,1047].forEach((f,i)=>tone(f,.3,'sine',.07,i*.12))}}
let toastT;function toast(m,bad){const t=$('#toast');t.innerHTML=m;t.style.borderColor=bad?'var(--coral)':'var(--mint)';t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,bad?6000:3500)}
function commit(){checkRunning();save();rebuild();ui()}
const lottery=()=>+(.9+Math.random()*.2).toFixed(2);
function get(id,color){const p=P[id];const it={id,color:color||p.color,uid:S.uid++,lot:lottery()};S.inv.push(it);
 if(p.cat==='ram'){S.inv.push({id,color:it.color,uid:S.uid++,lot:lottery()})}
 sfx('click');toast(`${p.name} is in your parts tray. ${p.cat==='ram'?'Two sticks.':''}`);save();ui()}
const DEVICES=['desk','case','monitor','keyboard','mouse','router'];
const INSIDE=['mobo','cpu','paste','cooler','ram','gpu','nvme','ssd','hdd','psu','fan'];
function take(){S.inv=S.inv.filter(i=>i.uid!==selInv.uid);selInv=null}
function useItem(uid){const it=S.inv.find(i=>i.uid===uid);if(!it)return;const p=P[it.id],c=p.cat;closeSide();
 if(selInv&&selInv.uid===uid){selInv=null;commit();return}
 selInv=it;cableTool=null;
 if(DEVICES.includes(c)){
  if(c!=='desk'&&!S.desk){selInv=null;return toast('Get a desk first, so there is somewhere to put it.',true)}
  if(S[c]){selInv=null;return toast(`Put your current ${c} back in the tray first (click it in the room).`,true)}
  S[c]=inst(it);take();sfx('place');if(c==='case'){S.panel=false}view(c==='case'?'build':'desk');commit();return}
 if(c==='os'){if(!S.mobo){selInv=null;return toast('A USB stick needs a motherboard with USB ports.',true)}if(S.usb){selInv=null;return toast('There is already a USB stick plugged in.',true)}cableTool='stick';view('back');commit();return}
 if(!S.case){selInv=null;return toast('You need a case on the desk first.',true)}
 const why=blocked(c,p);if(why){selInv=null;commit();return toast(why,true)}
 if(S.panel){S.panel=false;toast('Side panel opened.')}
 view('build');commit()}
function blocked(c,p){const b=S.mobo&&P[S.mobo.id],cs=P[S.case.id];
 if(c==='mobo'){if(S.mobo)return'There is already a motherboard in the case.';if(p.form==='ATX'&&cs.form!=='ATX')return`The ${cs.name} only fits mATX boards.`;return}
 if(c==='psu')return S.psu?'A power supply is already installed.':null;
 if(c==='rad'||c==='pump'||c==='coolant'){if(c==='rad'&&Object.values(rads()).filter(x=>x).length>=2)return'Both radiator spots are taken.';if(c==='pump'&&S.pump)return'There is already a pump.';if(c==='coolant'&&!S.pump)return'Install a pump and reservoir first.';if(c==='coolant'&&S.fluid)return'The loop is already full.';return}
 if(c==='ssd'||c==='hdd'||c==='fan')return;
 if(!b)return'Install a motherboard first.';
 if(c==='cpu'){if(S.cpu)return'The socket already has a CPU.';if(p.socket!==b.socket)return`This CPU is ${p.socket}, your board is ${b.socket}. It will not fit.`;if(!S.lever)return'Lift the socket lever first (the orange tab next to the socket).'}
 if(c==='ram'){if(p.type!==b.ram)return`This is ${p.type}. Your board takes ${b.ram}.`}
 if(c==='paste'){if(!S.cpu)return'Install the CPU first.';if(S.cooler)return'Take the cooler off first.';if(S.lever)return'Close the socket lever first.'}
 if(c==='cooler'){if(!S.cpu)return'Install the CPU first.';if(S.lever)return'Close the socket lever first.';if(S.cooler)return'A cooler is already mounted.'}
 if(c==='gpu'&&S.gpu)return'The PCIe slot is taken.'}
function place(where,i){if(!selInv)return;const it=selInv;
 if(where==='mobo'){S.mobo=inst(it,{screws:screws(6)});S.lever=false;toast('Board is resting on the standoffs. Hold each glowing screw to tighten it.')}
 if(where==='psu'){S.psu=inst(it,{screws:screws(4)});toast('Now hold the four screws.')}
 if(where==='drive'){S.drives[i]=inst(it,{screws:screws(4)});toast('Screw the drive down, then plug in its SATA cable.')}
 if(where==='fan'){S.fans[i]=inst(it,{screws:screws(4)})}
 if(where==='cpu'){S.cpu=inst(it,{rot:1+Math.floor(Math.random()*3)});take();select('cpu');sfx('click');commit();toast('Turn the CPU until its gold triangle matches the mark on the socket, then close the lever.');return}
 if(where==='paste'){S.paste=inst(it,{amt:0});take();sfx('place');select('paste');commit();return}
 if(where==='cooler'){S.cooler=inst(it,{screws:screws(4)});if(!S.paste)toast('No thermal paste on the CPU. It will run very hot.',true);else toast('Tighten the four cooler screws.')}
 if(where==='ram'){S.ram[i]=inst(it,{screws:screws(1)});toast('Hold the orange glow to press the stick down.')}
 if(where==='gpu'){S.gpu=inst(it,{screws:screws(2)});S.driver=false;sfx('click');toast('Screw the bracket to the case.')}
 if(where==='nvme'){S.nvme[i]=inst(it,{screws:screws(1)});toast('Fix the drive with its tiny screw.')}
 if(where==='rad'){rads()[i]=inst(it,{});toast('Radiator mounted. Now plug tubing between its two fittings and the rest of the loop (Cables, Coolant tubing).')}
 if(where==='pump'){S.pump=inst(it,{});toast('Pump and reservoir fitted.')}
 if(where==='coolant'){S.fluid={color:it.color};S.air=.6;toast('Coolant poured in. Power on and let the pump run to bleed the air bubbles out.')}
 take();sfx('place');commit()}
function toggleLever(){if(S.cooler)return toast('The cooler covers the socket.',true);
 if(S.lever&&S.cpu&&S.cpu.rot%4!==0)return toast('The CPU is turned the wrong way. Closing now would bend pins. Rotate it first.',true);
 S.lever=!S.lever;sfx('click');commit()}
function togglePanel(){if(!S.case)return;S.panel=!S.panel;sfx('click');commit()}
function removePart(kind,i){
 const back=o=>{S.inv.push({id:o.id,color:o.color,uid:o.uid,lot:o.lot});sfx('unplug')};
 const loose=o=>!o.screws||o.screws.length===0||o.screws.every(v=>v<=0)||o.screws.length===1&&kind==='ram';
 const get1=()=>kind==='drive'?S.drives[i]:kind==='ram'?S.ram[i]:kind==='nvme'?S.nvme[i]:kind==='fan'?S.fans[i]:S[kind];
 const o=get1();if(!o)return;
 if(DEVICES.includes(kind)){
  if(kind==='desk'&&(S.case||S.monitor||S.keyboard||S.mouse||S.router))return toast('Clear the desk first.',true);
  if(kind==='case'&&(S.mobo||S.psu||S.pump||Object.values(rads()).some(x=>x)||S.drives.some(x=>x)||Object.keys(S.fans).length))return toast('Take the parts out of the case first.',true);
  back(o);S[kind]=null;S['pos_'+kind]=null}
 else{
  if(S.power)return toast('Turn the PC off first.',true);
  if(S.panel)return toast('Open the side panel first.',true);
  if(kind==='mobo'&&(S.cpu||S.cooler||S.gpu||S.ram.some(x=>x)||S.nvme.some(x=>x)))return toast('Remove the parts on the board first.',true);
  if(kind==='cpu'){if(S.cooler)return toast('Remove the cooler first.',true);if(!S.lever)return toast('Lift the socket lever first.',true);S.paste=null}
  if(kind==='paste'){S.paste=null;closeCard();commit();return toast('Paste wiped off.')}
  if(!loose(o))return toast('Unscrew it first: hold each screw until it is fully loose.',true);
  back(o);
  if(kind==='drive'){S.drives[i]=null;delete S.wires['sata'+i];if(S.os&&S.os.drive==='d'+i)S.os=null}
  else if(kind==='ram')S.ram[i]=null;else if(kind==='nvme'){S.nvme[i]=null;if(S.os&&S.os.drive==='n'+i)S.os=null}else if(kind==='fan')delete S.fans[i];else{S[kind]=null;if(kind==='cooler')dropTubes('blk');if(kind==='gpu')delete S.wires.gpu;if(kind==='psu'){S.wires={fp:S.wires.fp}}}
  if(kind==='mobo'){S.wires={};S.usb&&(back(S.usbStick),S.usb=null)}}
 closeCard();commit()}
// ---- cables ----
function free(id){return !S.cables.some(c=>c.a===id||c.b===id)&&S.usb!==id}
function fits(type,id){const t=ports[id].type,dev=id.split(':')[0];
 if(type==='tube')return t==='fit';
 if(type==='power')return t==='sock'||t==='ac';
 if(type==='eth')return t==='lan';
 if(type==='usb')return t==='lead'||(dev==='pc'&&t.startsWith('usb'));
 return t===type&&(dev==='pc'||dev==='mon')}
function pairOk(type,a,b){const A=ports[a],B=ports[b],da=a.split(':')[0],db=b.split(':')[0];if(type==='tube')return a.split(':')[1].split('_')[0]!==b.split(':')[1].split('_')[0];if(da===db)return false;
 if(type==='power')return (A.type==='sock')!==(B.type==='sock');
 if(type==='usb')return (A.type==='lead')!==(B.type==='lead');
 if(type==='eth'){const has=x=>a===x||b===x;if(has('wall:net'))return has('rt:wan');if(has('rt:wan'))return has('wall:net');return (da==='pc'&&db==='rt')||(da==='rt'&&db==='pc')}
 return (da==='pc'&&db==='mon')||(da==='mon'&&db==='pc')}
let cableFrom=null;
function canUse(id){if(!free(id))return false;if(cableTool==='stick')return /^pc:usb/.test(id);if(!fits(cableTool,id))return false;return !cableFrom||(ports[cableFrom]&&pairOk(cableTool,cableFrom,id))}
function startCable(t){cableTool=t;cableFrom=null;selInv=null;closeCard();commit()}
function portClick(id){
 if(S.usb===id){S.inv.push(S.usbStick);S.usb=null;sfx('unplug');return commit()}
 if(!cableTool){const i=S.cables.findIndex(c=>c.a===id||c.b===id);if(i>=0)return select('cable',i);return toast(`${ports[id].tip}. Open Cables and pick a cable to plug in here.`)}
 if(!canUse(id))return toast(free(id)?'That cable does not fit there.':'That port is already in use.',true);
 if(cableTool==='stick'){S.usb=id;S.usbStick={id:selInv.id,color:selInv.color,uid:selInv.uid};take();cableTool=null;sfx('plug');commit();return toast('USB stick plugged in.')}
 if(!cableFrom){cableFrom=id;sfx('plug');commit();return}
 const d=ports[cableFrom].pos.distanceTo(ports[id].pos),L=CABLES[cableTool][1];
 if(d>L*1.35)return toast('The cable will not stretch that far. Move the device or the socket closer.',true);
 S.cables.push({type:cableTool,a:cableFrom,b:id,color:S.cableColor});cableFrom=null;cableTool=null;sfx('plug');closeSide();commit()}
const cableAt=id=>S.cables.find(c=>c.a===id||c.b===id);
const powered=id=>{const c=cableAt(id);return !!c&&c.type==='power'};
const routerOn=()=>!!S.router&&powered('rt:ac');
const ethPair=(x,rx)=>S.cables.some(c=>c.type==='eth'&&((c.a===x&&rx.test(c.b))||(c.b===x&&rx.test(c.a))));
const wanLinked=()=>ethPair('wall:net',/^rt:wan$/);
const lanLinked=()=>ethPair('pc:lan',/^rt:lan/);
const linked=()=>routerOn()&&wanLinked()&&lanLinked();
function videoLink(){const c=S.cables.find(c=>CABLEHZ[c.type]&&(c.a.startsWith('pc:')||c.b.startsWith('pc:')));if(!c)return null;const pc=c.a.startsWith('pc:')?c.a:c.b;return{type:c.type,onGpu:pc.includes('gpu_')}}
const hasDevice=k=>S.cables.some(c=>c.type==='usb'&&(c.a===k||c.b===k));
function hasSignal(){const v=videoLink();if(!S.power||!v||!S.monitor||!powered('mon:ac'))return false;return S.gpu?v.onGpu:!!(S.cpu&&P[S.cpu.id].igpu)}
// ---- power on self test ----
function post(){const e=[];
 if(!S.case)return['There is no PC yet.'];
 if(!S.psu)e.push('No power supply.');else{if(!tight(S.psu))e.push('The power supply screws are loose.');if(!powered('pc:ac'))e.push('The PC has no power cable to a wall socket.')}
 if(!S.mobo){e.push('No motherboard.');return e}
 if(!tight(S.mobo))e.push('Motherboard screws are loose.');
 wiresNeeded().forEach(k=>{if(!S.wires[k])e.push('Not connected inside the case: '+wireName(k)+'.')});
 if(!S.cpu)e.push('No processor.');else if(S.lever)e.push('The CPU socket lever is still open.');
 if(!S.cooler)e.push('No CPU cooler. The board refuses to start.');else if(!tight(S.cooler))e.push('Cooler screws are loose.');
 if(!S.ram.some(r=>r&&r.screws[0]>=1))e.push('No memory fully seated (3 beeps).');else if(S.ram.some(r=>r&&r.screws[0]<1))e.push('A RAM stick is not pushed all the way in.');
 if(S.gpu&&!tight(S.gpu))e.push('The graphics card bracket is loose.');
 if(!S.gpu&&S.cpu&&!P[S.cpu.id].igpu)e.push('This CPU has no built-in graphics. You need a graphics card.');
 ['nvme','drives'].forEach(k=>{if(S[k].some(d=>d&&!tight(d)))e.push('A drive is not screwed in.')});
 if(Object.values(S.fans).some(f=>!tight(f)))e.push('A case fan is loose and rattling.');
 return e}
function powerButton(){
 if(S.power){shutdown();return commit()}
 const e=post();if(e.length){sfx('err');return toast('<b>It will not start.</b><br>'+e.slice(0,4).join('<br>'),true)}
 if(isBlock()){const ls=loopState();if(!ls.ok)setTimeout(()=>toast('<b>Water loop not ready.</b> '+ls.msg+' The CPU will overheat fast.',true),1500)}
 S.power=true;sfx('boot');OS.stage='post';OS.t=performance.now();OS.stress=null;OS.m=null;OS.temp=[32,30];
 if(totalPower()>P[S.psu.id].w){S.power=false;toast('The PC clicked off: the power supply is too small for these parts.',true);sfx('err');return commit()}
 commit();
 const v=videoLink();
 if(!S.monitor||!v)toast('Fans spin up. Plug a monitor into the PC to see anything.');
 else if(!powered('mon:ac'))toast('The monitor has no power cable.',true);
 else if(S.gpu&&!v.onGpu)toast('No signal. With a graphics card installed, plug the monitor into the card, not the motherboard.',true);
 else openScreen()}
function shutdown(){S.power=false;OS.stage='off';OS.stress=null;if(typeof fanSound==='function')fanSound(0)}
function checkRunning(){if(S.power&&post().length){shutdown();toast('The PC lost power or a part, and switched off.',true)}}
// ---- performance model ----
function fanAir(){return Object.values(S.fans).reduce((a,f)=>a+P[f.id].air,0)}
function cpuInfo(){const c=P[S.cpu.id],ok=c.unl&&P[S.mobo.id].oc;const mult=ok?S.oc.mult:0,volt=ok?S.oc.volt:1.2;const ghz=+(c.ghz+mult*.1).toFixed(1);
 const w=c.w*(ghz/c.ghz)*Math.pow(volt/1.2,2);const limit=c.ghz+c.hr*.5+(volt-1.2)*3.2;return{c,ok,ghz,volt,w,limit}}
function totalPower(load=1){const a=cpuInfo().w*load,g=S.gpu?P[S.gpu.id].w*(1+S.oc.core/1500)*load:0;return Math.round(a+g+50+Object.keys(S.fans).length*3)}
function targets(cl,gl){const i=cpuInfo(),k=P[S.cooler.id];const air=fanAir();const amt=S.paste?S.paste.amt:0;
 const paste=!S.paste||amt<.08?28:P[S.paste.id].d+(amt<.35?8:amt>.85?5:0);
 const amb=23+Math.max(0,6-air*1.6)+(S.panel?0:-1);
 const cpu=amb+8+(i.w*(.12+.88*cl))/coolerCap()*52+paste*(.3+.7*cl)+(i.volt-1.2)*30*cl;
 let gpu=0;if(S.gpu){const g=P[S.gpu.id];gpu=amb+10+gl*(30+g.w/20+S.oc.core/14+S.oc.mem/120-Math.min(8,air*1.6))}
 return[cpu,gpu]}
function fps(){if(!S.gpu)return 14+Math.round(cpuInfo().c.spd/40);const g=P[S.gpu.id];const ch=S.ram.filter(x=>x).length>=2?1:.82;const x=S.oc.xmp?1.07:1;
 let f=g.perf*(1+S.oc.core/3000+S.oc.mem/15000)*ch*x*(.75+Math.min(.35,cpuInfo().c.spd/900));if(!S.driver)f*=.25;return Math.max(3,Math.round(f))}
function instability(cl,gl){const i=cpuInfo(),r=[];
 if(cl&&i.ghz>i.limit+.001)r.push(['CLOCK_WATCHDOG_TIMEOUT',(i.ghz-i.limit)*.6,'CPU clock too high for this voltage']);
 if(cl&&i.w>P[S.mobo.id].vrm*1.15)r.push(['WHEA_UNCORRECTABLE_ERROR',.2,'The motherboard power stages are overloaded']);
 if(S.gpu&&gl){const g=P[S.gpu.id];if(S.oc.core>g.hr)r.push(['VIDEO_TDR_FAILURE',(S.oc.core-g.hr)/250,'GPU core overclock too high']);if(S.oc.mem>g.hr*6)r.push(['VIDEO_MEMORY_MANAGEMENT',(S.oc.mem-g.hr*6)/1500,'GPU memory overclock too high'])}
 return r}
