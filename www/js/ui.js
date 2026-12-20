let side=null,shopCat='desk',sel=null;const pick={};
function swatches(cur,key){return`<div class="sw">${COLORS.map(c=>`<i data-col="${c}" data-key="${key}" class="${c===cur?'on':''}" style="background:${c}" title="${c}"></i>`).join('')}<input type="color" data-key="${key}" value="${cur}" aria-label="Custom colour"></div>`}
function openSide(n){side=side===n?null:n;if(side){closeCard();$('#screen').hidden=true}renderSide()}
function closeSide(){side=null;renderSide()}
function closeCard(){sel=null;$('#card').hidden=true}
function renderSide(){const el=$('#side');el.hidden=!side;$('#job').hidden=!!side;if(!side)return;
 const sc=el.querySelector('.scroll'),top=sc&&el.dataset.k===side+shopCat?sc.scrollTop:0;el.dataset.k=side+shopCat;
 let title='',h='';
 if(side==='shop'){title='Parts shop';const cost=spent();h=`<div class="tabs">${Object.keys(CATNAMES).map(k=>`<button data-cat="${k}" class="${k===shopCat?'on':''}">${CATNAMES[k]}</button>`).join('')}</div><p style="color:var(--mute);margin:0 0 8px">${moneyLine()}. Pick a colour, then ${isFree()?'take':'buy'} the part.</p>`+CAT[shopCat].map(p=>`<div class="item"><div class="t"><span>${p.name}</span><span>${isFree()?'Free':fmt(priceOf(p.id))}</span></div><small>${spec(p)}</small>${['cpu','paste','os'].includes(p.cat)?'':swatches(pick[p.id]||p.color,'shop:'+p.id)}<button class="go" data-get="${p.id}" ${afford(p.id)?'':'disabled'}>${isFree()?'Take it':'Buy '+fmt(priceOf(p.id))}</button></div>`).join('')}
 if(side==='cables'){title='Cables';h=`<p>Pick a cable, then click the two ports it should join. Ports that fit glow green. Use the Back and Screen back views to reach them.</p><h3>Cable colour</h3>${swatches(S.cableColor,'cable')}<div class="row">${Object.entries(CABLES).map(([k,v])=>`<button data-cable="${k}" class="${cableTool===k?'on':''}">${v[0]}</button>`).join('')}</div>`;
  if(cableTool&&CABLES[cableTool]){const l=Object.values(ports).filter(q=>canUse(q.id));h+=`<h3>${cableFrom?'Now the other end':'First end'}</h3>`+(l.length?l.map(q=>`<div class="row"><button data-port="${q.id}">${portLabel(q)}</button></div>`).join(''):'<p>Nothing free fits this cable yet.</p>')+'<button data-cable="">Cancel</button>'}
  h+=`<h3>Inside-the-case wire colour</h3>${swatches(S.wireColor,'wire')}`}
 if(side==='room'){title='Room';h=`<div class="row">${ROOMS.map((r,i)=>`<button data-room="${i}" class="${S.room===i?'on':''}"><span class="dot" style="background:${r[1]}"></span> ${r[0]}</button>`).join('')}</div><h3>Wall colour</h3>${swatches(S.wall||ROOMS[S.room][1],'wall')}<h3>Floor colour</h3>${swatches(S.floor||ROOMS[S.room][2],'floor')}<h3>RGB lighting</h3><div class="row">${[['static','Own colours'],['rainbow','Rainbow'],['off','Off']].map(a=>`<button data-rgb="${a[0]}" class="${S.rgb===a[0]?'on':''}">${a[1]}</button>`).join('')}</div><h3>Room temperature</h3><label><b id="v_amb">${S.ambient||22}</b> °C<input type="range" id="amb" data-amb="1" min="10" max="38" step="1" value="${S.ambient||22}"></label><h3>Game</h3><div class="row"><button data-do="sound">Sound ${S.sound?'on':'off'}</button><button data-do="reset">${OS.confirm?'Click again to empty everything':'Start over'}</button></div><p>Drag to look around. Right-drag or two fingers to pan. Scroll or pinch to zoom.</p>`}
 if(side==='saves'){title='Saves';h=savesHTML()}
 if(side==='jobs'){title='Jobs and money';h=jobsHTML()}
 if(side==='paint'){title='Paint shop';h=paintHTML()}
 el.innerHTML=`<div class="head"><h2>${title}</h2><button data-do="closeSide">Close</button></div><div class="scroll">${h}</div>`;el.querySelector('.scroll').scrollTop=top}
function portLabel(q){const d=q.id.split(':')[0];if(d.startsWith('sock')){const s=S.sockets.findIndex(s=>'sock'+s.id===d);return`Wall socket ${s+1} (${S.sockets[s].wall} wall)`}return q.tip}
function spent(){let t=0;const f=o=>{if(o&&o.id)t+=P[o.id].price};S.inv.filter(i=>P[i.id].cat!=='ram').forEach(f);['desk','case','mobo','psu','cpu','paste','cooler','gpu','monitor','keyboard','mouse','router'].forEach(k=>f(S[k]));S.nvme.forEach(f);S.drives.forEach(f);Object.values(S.fans).forEach(f);const sticks=S.ram.concat(S.inv.filter(i=>P[i.id].cat==='ram')).filter(x=>x);sticks.forEach(x=>t+=P[x.id].price/2);return Math.round(t)}
function objOf(k,i){return k==='drive'?S.drives[i]:k==='ram'?S.ram[i]:k==='nvme'?S.nvme[i]:k==='fan'?S.fans[i]:k==='socket'?S.sockets[i]:k==='cable'?S.cables[i]:S[k]}
function select(k,i){if(selInv||cableTool)return;sel={k,i};side=null;renderSide();renderCard()}
function renderCard(){const el=$('#card');if(!sel){el.hidden=true;return}const o=objOf(sel.k,sel.i);if(!o){closeCard();return}el.hidden=false;
 const {k}=sel;const name=k==='socket'?'Wall socket':k==='cable'?CABLES[o.type][0]:P[o.id].name;
 let h=`<div class="row" style="justify-content:space-between;margin-top:0"><h3>${name}</h3><button data-do="closeCard">×</button></div>`;
 if(o.id)h+=`<small>${spec(P[o.id])}</small>`;
 if(!['cpu','paste'].includes(k))h+=swatches(o.color,'sel');
 if(o.screws&&k!=='ram')h+=`<div>${o.screws.filter(v=>v>=1).length} of ${o.screws.length} screws tight</div>`;
 if(k==='cpu')h+=`<div class="row"><button data-do="rotate">Rotate 90°</button><button class="go" data-do="lever">${S.lever?'Close lever':'Open lever'}</button></div><div>${o.rot%4?'Triangles do not match yet.':'Triangles line up.'}</div>`;
 if(k==='paste')h+=`<div class="bar"><span style="width:${o.amt*100}%"></span></div><div class="row"><button class="go" id="squeeze">Hold to squeeze</button></div><small>Aim for about half: a pea-sized dot.</small>`;
 if(k==='case')h+=`<small>Dust in the case: ${Math.round((S.dust||0)*100)}%. Dust makes everything run hotter.</small><div class="row"><button class="go" data-do="clean">Blow out the dust</button></div>`;
 if(DEVICES.includes(k)&&!['desk'].includes(k))h+=`<div class="row"><button data-do="move">Drag to move it</button></div>`;
 h+=`<div class="row"><button data-do="remove">${k==='cable'?'Unplug':k==='paste'?'Wipe off':k==='socket'?'Remove socket':'Put back in tray'}</button></div>`;
 el.innerHTML=h}
const JOBS=[['Get a desk',()=>S.desk],['Get a case',()=>S.case],['Screw in a motherboard',()=>tight(S.mobo)],['Fit the CPU and close the lever',()=>S.cpu&&!S.lever],['Paste and screw on a cooler',()=>S.paste&&tight(S.cooler)],['Press in memory',()=>S.ram.some(r=>r&&r.screws[0]>=1)],['Screw in a drive',()=>drives().some(d=>tight(d[1]))],['Screw in the power supply',()=>tight(S.psu)],['Graphics card (optional with built-in)',()=>tight(S.gpu)],['Connect the wires inside',()=>S.mobo&&S.psu&&wiresNeeded().every(k=>S.wires[k])],['Monitor, keyboard, mouse',()=>S.monitor&&S.keyboard&&S.mouse],['Add wall sockets',()=>S.sockets.length],['Plug power, video and USB',()=>powered('pc:ac')&&powered('mon:ac')&&videoLink()&&hasDevice('kb:lead')&&hasDevice('mouse:lead')],['Power on and install an OS',()=>S.os],['Internet: wall jack to router, router to PC',linked]];
function ui(){
 $('#rail').innerHTML=`<b>Rig Workshop <i class="beta">BETA</i></b><button data-side="saves">Saves</button><button data-side="jobs">${isFree()?'Jobs':'Jobs · '+fmt(S.money||0)}</button><button data-side="shop" class="go">Parts shop</button><button data-side="cables" class="${cableTool?'on':''}">Cables</button><button data-do="socket" class="${socketMode?'on':''}">Add wall socket</button><button data-side="room">Room</button><button data-side="paint" class="${side==='paint'?'on':''}">Paint</button><button data-do="move" class="${moveMode?'on':''}">Move things</button><button data-do="panel" ${S.case?'':'disabled'}>${S.panel?'Open':'Close'} side panel</button><button data-do="power">${S.power?'⏻ Turn off':'⏻ Power on'}</button><button data-do="screen" ${S.monitor?'':'disabled'}>Use screen</button>`;
 $('#views').innerHTML=[['room','Room'],['desk','Desk'],['build','Inside PC'],['back','PC back'],['monitor','Screen back']].map(a=>`<button data-view="${a[0]}">${a[1]}</button>`).join('');
 let nx=false;$('#job').innerHTML='<h3>Job sheet</h3><div id="live" style="color:var(--mint);font:600 12px ui-monospace,monospace;margin:4px 0"></div><ol>'+JOBS.map(j=>{const d=!!j[1]();const c=d?'done':!nx?(nx=true,'next'):'';return`<li class="${c}">${j[0]}</li>`}).join('')+'</ol>';
 $('#tray').innerHTML=S.inv.length?S.inv.map(i=>`<button data-inv="${i.uid}" class="${selInv&&selInv.uid===i.uid?'on':''}"><span class="dot" style="background:${i.color}"></span>${P[i.id].name}</button>`).join(''):'<span style="color:var(--mute);padding:0 6px">Your parts tray is empty. Open the parts shop to get something.</span>';
 let hint='';if(socketMode)hint='Click any wall where you want the socket';else if(moveMode)hint='Drag the PC, monitor, keyboard, mouse or router';else if(cableTool==='stick')hint='Click a USB port on the back of the PC';else if(cableTool)hint=`${CABLES[cableTool][0]}: click the ${cableFrom?'other':'first'} port`;else if(selInv)hint='Click the green outline to fit '+P[selInv.id].name;
 $('#hint').textContent=hint;$('#hint').hidden=!hint;
 renderSide();if(sel)renderCard()}
function setColor(key,c){
 if(key==='paint'){PT.color=c;return renderSide()}
 if(key.startsWith('shop:')){pick[key.slice(5)]=c;return renderSide()}
 if(key==='cable')S.cableColor=c;else if(key==='wire')S.wireColor=c;else if(key==='wall')S.wall=c;else if(key==='floor')S.floor=c;else if(key==='sel'&&sel){const o=objOf(sel.k,sel.i);if(o)o.color=c}
 commit()}
function doAction(a){
 if(a==='closeSide'){side=null;if(cableTool&&cableTool!=='stick'){cableTool=null;cableFrom=null}return commit()}
 if(a==='closeCard')return closeCard();
 if(a==='socket'){if(S.sockets.length>=6)return toast('Six sockets is the limit. Remove one first.',true);socketMode=!socketMode;moveMode=false;if(socketMode){side=null;closeCard();view('room')}return ui()}
 if(a==='move'){moveMode=!moveMode;socketMode=false;closeCard();selInv=null;cableTool=null;return commit()}
 if(a==='panel')return togglePanel();
 if(a==='power')return powerButton();
 if(a==='screen')return openScreen();
 if(a==='sound'){S.sound=!S.sound;save();return renderSide()}
 if(a==='reset'){if(!OS.confirm){OS.confirm=true;return renderSide()}OS.confirm=false;S=fresh();selInv=null;cableTool=null;shutdown();side=null;commit();view('room');return initMode()}
 if(a==='rotate'){if(!S.lever)return toast('Open the lever to lift the CPU.',true);S.cpu.rot=(S.cpu.rot+1)%4;sfx('click');return commit()}
 if(a==='lever')return toggleLever();
 if(a==='clean'){if(S.power)return toast('Turn the PC off before you clean it.',true);S.dust=0;sfx('click');toast('Dust gone. Fans and heatsinks are clean again.');return commit()}
 if(a==='remove'){const{k,i}=sel;
  if(k==='cable'){S.cables.splice(i,1);sfx('unplug');closeCard();return commit()}
  if(k==='socket'){const id='sock'+S.sockets[i].id+':';S.cables=S.cables.filter(c=>!c.a.startsWith(id)&&!c.b.startsWith(id));S.sockets.splice(i,1);closeCard();return commit()}
  return removePart(k,i)}}
document.addEventListener('click',e=>{const t=e.target.closest('button,i[data-col]');if(!t)return;const d=t.dataset;
 if(d.col)return setColor(d.key,d.col);
 if(d.side){if(d.side!=='cables'&&cableTool!=='stick'){cableTool=null;cableFrom=null}socketMode=moveMode=false;side=side===d.side?null:d.side;if(side){closeCard();selInv=null;cableTool=null}return commit()}
 if(d.save)return saveAction(d.save,d.slot);
 if(d.paint)return paintAction(d.paint,d.arg);
 if(d.job)return jobAction(d.job,d.arg);
 if(d.do)return doAction(d.do);
 if(d.view)return view(d.view);
 if(d.cat){shopCat=d.cat;return renderSide()}
 if(d.get)return get(d.get,pick[d.get]);
 if(d.inv)return useItem(+d.inv);
 if(d.cable!==undefined)return startCable(d.cable||null);
 if(d.port)return portClick(d.port);
 if(d.room!==undefined){S.room=+d.room;S.wall=S.floor=null;return commit()}
 if(d.rgb){S.rgb=d.rgb;return commit()}
 if(d.os)return osAction(d.os,d.v);
});
document.addEventListener('change',e=>{if(e.target.type==='color')setColor(e.target.dataset.key,e.target.value)});
document.addEventListener('input',e=>{if(e.target.dataset.amb){S.ambient=+e.target.value;$('#v_amb').textContent=e.target.value;save();return}const k=e.target.dataset.oc;if(k){S.oc[k]=+e.target.value;$('#v_'+k).textContent=e.target.value;save()}});
document.addEventListener('pointerup',e=>{if(e.target.dataset&&e.target.dataset.oc)refreshScreen()});
// ---- pointer: orbit, pan, click, screws, dragging ----
const ray=new THREE.Raycaster(),ptr=new Map();let down=null,holding=null,drag=null,squeezing=false,pinch=0;
function setRay(e){const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},camera)}
function hits(e){setRay(e);return ray.intersectObjects([world,roomG],true)}
let lastHover=0,dragPos=null;
function usable(list){
 // overlay helpers (screws, ghosts, port glows) win over whatever hides them
 const top=list.find(h=>h.object.userData.screw)||list.find(h=>h.object.userData.fn&&h.object.material.depthTest===false);
 const first=list.find(h=>h.object.visible&&!(h.object.material.opacity<.6&&h.object.material.transparent&&!h.object.userData.fn));
 if(top&&(!first||top.distance<first.distance+2.5))return top.object;
 return first&&first.object}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);goal=null;
 if(ptr.size===2){paintCancel();const a=[...ptr.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);down=null;holding=null;return}
 if(paintDown(e))return;
 down={x:e.clientX,y:e.clientY,moved:0,btn:e.button};const l=hits(e),o=usable(l);
 if(moveMode){for(const k of ['case','monitor','keyboard','mouse','router']){if(!S[k])continue;const p=posOf(k);const h=l[0];if(h&&Math.abs(h.point.x-p.x)<(k==='monitor'?4:k==='case'?3:2)&&Math.abs(h.point.z-p.z)<2&&h.point.y>p.y-.3){drag=k;return}}}
 if(o&&o.userData.screw){if(S.power)return toast('Turn the PC off before working inside it.',true);if(S.panel)return;const s=o.userData.screw;holding={s,dir:s.obj.screws[s.i]>=1?-1:1,z:s.head.position.z,last:0};down=null}});
canvas.addEventListener('pointermove',e=>{const tip=$('#tip');
 if(!ptr.has(e.pointerId)){if(isPaintMode()){canvas.style.cursor='crosshair';tip.hidden=true;return}const tn=performance.now();if(tn-lastHover<60)return;lastHover=tn;const o=usable(hits(e));const t=o&&o.userData.tip;tip.hidden=!t;if(t){tip.textContent=t;const r=canvas.getBoundingClientRect();tip.style.left=Math.min(r.width-180,e.clientX-r.left+14)+'px';tip.style.top=(e.clientY-r.top+14)+'px'}canvas.style.cursor=o&&(o.userData.fn||o.userData.screw)?'pointer':'grab';return}
 const prev=ptr.get(e.pointerId);const dx=e.clientX-prev[0],dy=e.clientY-prev[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);tip.hidden=true;
 if(painting&&ptr.size===1){paintMove(e);return}
 if(ptr.size===2){const a=[...ptr.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);cam.r=Math.max(4,Math.min(120,cam.r*pinch/d));pinch=d;pan(dx/2,dy/2);return}
 if(drag){setRay(e);const v=new THREE.Vector3();let ok=S.desk&&ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-deskTop),v)&&onDesk(v.x,v.z);if(!ok)ok=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v);if(ok)dragPos=[Math.max(-28,Math.min(28,v.x)),Math.max(-14.5,Math.min(26,v.z))];return}
 if(holding)return;
 if(down){down.moved+=Math.abs(dx)+Math.abs(dy);if(down.moved>5){if(down.btn===2||e.shiftKey)pan(dx,dy);else{cam.th-=dx*.006;cam.ph=Math.max(.15,Math.min(1.65,cam.ph-dy*.006))}}}});
function pan(dx,dy){const k=cam.r*.0013;const r=new THREE.Vector3(Math.cos(cam.th),0,-Math.sin(cam.th));cam.t.addScaledVector(r,-dx*k);cam.t.y=Math.max(0,Math.min(28,cam.t.y+dy*k))}
function release(e){ptr.delete(e.pointerId);
 if(painting){paintUp();down=null;return}
 if(holding){holding=null;down=null;return commit()}
 if(drag){if(dragPos){moveDevice(drag,dragPos[0],dragPos[1]);dragPos=null}drag=null;down=null;S.cables=S.cables.filter(c=>{const a=ports[c.a],b=ports[c.b];if(a&&b&&a.pos.distanceTo(b.pos)>CABLES[c.type][1]*1.35){toast(CABLES[c.type][0]+' was pulled out: too far apart.',true);return false}return true});return commit()}
 if(down&&down.moved<6&&down.btn===0){const l=hits(e);
  if(socketMode){const h=l.find(h=>h.object.userData.wall);if(h){const w=h.object.userData.wall,p=h.point;S.sockets.push({id:S.uid++,wall:w,x:Math.max(-30,Math.min(30,p.x)),y:Math.max(2,Math.min(26,p.y)),z:Math.max(-14,Math.min(32,p.z)),color:'#ffffff'});socketMode=false;sfx('click');commit()}else toast('Click on a wall.',true)}
  else{const o=usable(l);if(o&&o.userData.fn)o.userData.fn();else if(sel)closeCard()}}
 down=null}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',e=>{ptr.clear();holding=drag=down=null;dragPos=null});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();goal=null;cam.r=Math.max(4,Math.min(120,cam.r*(e.deltaY>0?1.1:.9)))},{passive:false});
document.addEventListener('pointerdown',e=>{if(e.target.id==='squeeze')squeezing=true});
document.addEventListener('pointerup',()=>{if(squeezing){squeezing=false;commit()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){selInv=null;cableTool=cableFrom=null;socketMode=moveMode=false;side=null;closeCard();$('#screen').hidden=true;commit()}});
// ---- loop ----
function resize(){const w=$('#app').clientWidth,h=$('#app').clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
let last=performance.now(),sq=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;
 if(goal){cam.t.lerp(goal.t,.12);cam.r+=(goal.r-cam.r)*.12;cam.th+=(goal.th-cam.th)*.12;cam.ph+=(goal.ph-cam.ph)*.12;if(Math.abs(goal.r-cam.r)<.02&&cam.t.distanceTo(goal.t)<.02)goal=null}
 placeCam();
 if(dragPos&&drag){moveDevice(drag,dragPos[0],dragPos[1]);dragPos=null}
 if(++sq%24===0&&S.power)renderer.shadowMap.needsUpdate=true;
 if(holding){const{s,dir}=holding;let v=Math.max(0,Math.min(1,s.obj.screws[s.i]+dir*dt/(s.label==='press'?.7:1)));s.obj.screws[s.i]=v;
  if(s.label!=='press'){s.head.rotation.z=v*12;s.head.position.z=.16*(1-v)}else s.head.position.x+=0,s.head.position.z-=dir*dt*.17;
  holding.last+=dt;if(holding.last>.09){holding.last=0;sfx('screw')}
  const tp=$('#tip');tp.hidden=false;tp.textContent=(s.label==='press'?'Pushing ':dir>0?'Tightening ':'Loosening ')+Math.round(v*100)+'%';tp.style.left='50%';tp.style.top='110px';
  if((dir>0&&v>=1)||(dir<0&&v<=0)){sfx('click');holding=null;tp.hidden=true;commit()}}
 if(squeezing&&S.paste){S.paste.amt=Math.min(1,S.paste.amt+dt*.45);const b=$('#card .bar span');if(b)b.style.width=S.paste.amt*100+'%'}
 const spin=S.power?4+(OS.fan||.35)*24:0;for(const s of spinners)s.rotation.z+=spin*dt;
 rgbs.forEach((m,i)=>{if(S.rgb==='off')m.color.copy(m.isSpriteMaterial?C('#000000'):C('#333844'));else if(S.rgb==='rainbow')m.color.setHSL((now/4000+i*.07)%1,.9,.6).convertSRGBToLinear();else m.color.copy(C(m.userData.base))});
 tickOS(dt);tickHeat(dt);
 renderer.render(scene,camera)}
resize();rebuild();ui();
cam.t.set(0,8,-7);cam.r=innerWidth<innerHeight?70:46;placeCam();
if(!S.inv.length&&!S.desk)toast('An empty room. Open the <b>Parts shop</b> and get a desk to begin.');
requestAnimationFrame(loop);
