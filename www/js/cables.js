// ---- BETA 3: ports, plugs, rope cables, fast moving, rebuild ----
const PLOOK={usb2:['#23252e',.17,.075],usb3:['#2563eb',.17,.075],usbc:['#12c7b5',.12,.055],hdmi:['#c9ced8',.2,.09],dp:['#8d93a5',.2,.09],vga:['#1d4ed8',.3,.13],dvi:['#f1f1f1',.34,.13],lan:['#ffc21a',.17,.15],ac:['#111318',.3,.22],lead:['#444',.08,.08]};
const steelM=()=>mat('#c9ced8',{metalness:.95,roughness:.22}),goldM=()=>mat('#d4af37',{metalness:1,roughness:.25}),blackM=()=>mat('#07080b',{roughness:.9,metalness:0});
// the socket you can click: housing, dark opening and the details of each connector standard
function makePortVisual(id,type,x,y,z,nx,ny,nz,tip,parent){
 const g=new THREE.Group();g.position.set(x,y,z);g.quaternion.setFromUnitVectors(ZV,new THREE.Vector3(nx,ny,nz).normalize());(parent||world).add(g);
 let pick;
 if(type==='sock'){
  const ring=mesh(new THREE.CylinderGeometry(.5,.5,.1,28),mat('#cfd3dc',{roughness:.4,metalness:0}),g);ring.rotation.x=Math.PI/2;pick=ring;
  const hole=mesh(new THREE.CylinderGeometry(.4,.4,.12,28),blackM(),g,0,0,.02);hole.rotation.x=Math.PI/2;
  [-.17,.17].forEach(a=>{const pin=mesh(new THREE.CylinderGeometry(.045,.045,.14,10),goldM(),g,a,0,.02);pin.rotation.x=Math.PI/2});
  [-1,1].forEach(a=>box(g,.07,.2,.08,steelM(),0,a*.4,.03).rotation.z=0);
 }else{
  const L=PLOOK[type]||PLOOK.lead,w=L[1]*1.25,h=L[2]*1.25;
  const hous=type==='lan'?mat('#8d93a5',{metalness:.85,roughness:.35}):type==='ac'?mat('#0d0f14',{roughness:.6,metalness:.1}):mat(type==='vga'||type==='dvi'?L[0]:'#3a3f4c',{metalness:.7,roughness:.35});
  pick=box(g,w+.06,h+.06,.07,hous,0,0,0);
  box(g,w,h,.04,blackM(),0,0,.03);
  if(type==='usb3'||type==='usb2')box(g,w*.8,h*.28,.03,type==='usb3'?'#2563eb':'#23252e',0,-h*.12,.04);
  else if(type==='usbc')box(g,w*.8,h*.35,.03,'#bdc3d0',0,0,.04);
  else if(type==='lan'){for(let i=0;i<6;i++)box(g,.012,.05,.02,goldM(),-.05+i*.02,-h*.28,.04);box(g,.03,.02,.02,glow('#3ee6a8'),-w/2+.03,h/2-.01,.045);box(g,.03,.02,.02,glow('#ffbc2e'),w/2-.03,h/2-.01,.045)}
  else if(type==='fit'){}
  else if(type==='hdmi'||type==='dp'){box(g,w*.78,h*.22,.03,'#bdc3d0',0,-h*.2,.04);for(let i=0;i<5;i++)box(g,.012,.03,.02,goldM(),-.05+i*.025,h*.15,.04)}
  else if(type==='vga'||type==='dvi'){for(let r=0;r<(type==='vga'?3:2);r++)for(let i=0;i<5;i++)cyl(g,.01,.03,goldM(),-w*.3+i*w*.15,-.03+r*.04,.045,'z',6);[-1,1].forEach(a=>cyl(g,.04,.06,'#d8dce6',a*(w/2+.08),0,.02,'z',10))}
  else if(type==='ac'){[-1,0,1].forEach(a=>box(g,.035,.07,.03,steelM(),a*.07,a?.02:-.04,.045))}
 }
 const o={g,pick,tip:tip||type.toUpperCase()};
 const busy=()=>S.cables.some(c=>c.a===id||c.b===id)||S.usb===id;
 act(pick,()=>portClick(id),o.tip);Object.defineProperty(pick.userData,'tip',{get:()=>o.tip+(busy()?' (in use)':''),configurable:true,enumerable:true});
 if(S.usb===id){const u=box(g,.17,.075,.62,S.usbStick.color,0,0,.34,{metalness:.4});act(u,()=>portClick(id),P[S.usbStick.id].name+' (click to unplug)');box(g,.14,.07,.22,'#c9ced8',0,0,.06,{metalness:.9})}
 return o}
function registerPort(id,type,g,tip){ports[id]={id,type,obj:g,pos:new THREE.Vector3(),n:new THREE.Vector3(0,0,1),tip:tip||type.toUpperCase()}}
function port(id,type,parent,x,y,z,nx,ny,nz,tip){const v=makePortVisual(id,type,x,y,z,nx,ny,nz,tip,parent);registerPort(id,type,v.g,tip);return v}
const _q=new THREE.Quaternion();
function refreshPorts(prefix){for(const id in ports){if(prefix&&!id.startsWith(prefix))continue;const q=ports[id];q.obj.getWorldPosition(q.pos);q.obj.getWorldQuaternion(_q);q.n.set(0,0,1).applyQuaternion(_q)}}
function buildHighlights(){
 if(!cableTool)return;
 for(const id in ports){if(!canUse(id))continue;const q=ports[id],type=q.type;
  const h=mesh(new THREE.SphereGeometry(type==='sock'?.5:Math.max(.2,(PLOOK[type]||[0,.3])[1]*.75),14,10),glow('#3ee6a8',{transparent:true,opacity:.55,depthTest:false}),q.obj,0,0,.08);h.renderOrder=7;h.userData.hl=true;
  act(h,()=>portClick(id),q.tip);h.userData.pulse=true;rgbs.pulse=true}}
// ---- plugs ----
function plugOf(type,endType,col,rad){
 const g=new THREE.Group(),steel=steelM(),boot=mat(shade(col,.8),{roughness:.7,metalness:0}),body=mat(shade(col,.45),{roughness:.55,metalness:.05});
 const spec={hdmi:[.24,.11,.44,.34,.2,.42],dp:[.24,.11,.42,.34,.2,.42],vga:[.36,.15,.34,.56,.34,.7],dvi:[.4,.15,.34,.6,.34,.78],usbA:[.22,.09,.4,.28,.15,.56],usbM:[.14,.05,.22,.2,.1,.4],rj:[.2,.17,.36,.26,.21,.5],c13:[.34,.22,.28,.5,.32,.5]};
 let key=type==='eth'?'rj':type==='usb'?(endType==='lead'?'usbM':'usbA'):type==='power'?'c13':type;
 if(type==='power'&&endType==='sock'){
  const d=cyl(g,.52,.36,mat('#e8e6e0',{roughness:.5,metalness:0}),0,0,.18,'z',28);cyl(g,.4,.05,'#d6d3cb',0,0,.37,'z',24);[-.17,.17].forEach(a=>cyl(g,.045,.3,goldM(),a,0,-.12,'z',8));
  [-1,1].forEach(a=>box(g,.07,.2,.1,steel,0,a*.5,.02));const rel=mesh(new THREE.CylinderGeometry(rad*1.05,rad*2,.5,14),boot,g,0,0,.62);rel.rotation.x=Math.PI/2;return{g,len:.88}}
 const s=spec[key]||spec.hdmi;const[sw,sh,sl,bw,bh,bl]=s;
 const shellM=key==='rj'?phys('#dfe6f0',{transparent:true,opacity:.55,roughness:.1,metalness:0,clearcoat:1}):steel;
 mesh(rgeo(sw,sh,sl),shellM,g,0,0,sl/2).castShadow=true;
 if(key==='rj'){for(let i=0;i<6;i++)box(g,.012,.04,.14,goldM(),-.05+i*.02,-.03,sl*.6);box(g,.1,.04,.18,shellM,0,sh/2+.02,sl*.55)}
 if(key==='usbA')box(g,sw*.7,sh*.3,.3,'#2d6bff',0,-.01,sl*.45);
 if(key==='vga'||key==='dvi'){[-1,1].forEach(a=>{cyl(g,.06,.34,key==='vga'?'#2563eb':'#e8e6e0',a*(sw/2+.11),0,sl*.55,'z',10)})}
 if(key==='c13')box(g,sw*.8,sh*.8,.06,'#d6d6d6',0,0,sl*.05);
 mesh(rgeo(bw,bh,bl),body,g,0,0,sl+bl/2).castShadow=true;
 if(key==='vga'||key==='dvi'||key==='c13'||key==='hdmi'||key==='dp')box(g,bw*.9,bh*.3,bl*.5,boot,0,bh*.2,sl+bl*.45);
 const rel=mesh(new THREE.CylinderGeometry(rad*1.05,Math.max(bw,bh)*.5,.34,14),boot,g,0,0,sl+bl+.17);rel.rotation.x=Math.PI/2;
 return{g,len:sl+bl+.34}}
// ---- rope physics: the cable hangs, lies on the desk and floor and leans on the PC ----
function ropePath(A,B,len,pl,pr,rad){
 const a0=A.pos.clone().addScaledVector(A.n,pl),b0=B.pos.clone().addScaledVector(B.n,pr),d=a0.distanceTo(b0);
 const stretched=d+pl+pr>len;const Lr=stretched?d:Math.max(d*1.02,Math.min(len-pl-pr,d*1.22+2.2));
 const N=34,seg=Lr/(N-1),pts=[],prev=[],pin=new Array(N).fill(false);
 const sag=Math.sqrt(Math.max(0,Lr*Lr-d*d))*.5;
 for(let i=0;i<N;i++){const t=i/(N-1),p=a0.clone().lerp(b0,t);p.y-=sag*Math.sin(Math.PI*t);pts.push(p);prev.push(p.clone())}
 pts[0].copy(a0);pts[1].copy(a0).addScaledVector(A.n,seg);pts[N-1].copy(b0);pts[N-2].copy(b0).addScaledVector(B.n,seg);
 [0,1,N-2,N-1].forEach(i=>{pin[i]=true;prev[i].copy(pts[i])});
 const cs=S.case&&P[S.case.id],cp=cs&&posOf('case'),dw=S.desk&&P[S.desk.id].w;
 const pushOut=(p,i)=>{
  if(p.y<rad+.05){p.y=rad+.05}
  if(p.z<RZ0+.35)p.z=RZ0+.35;if(p.x<-RX+.4)p.x=-RX+.4;if(p.x>RX-.4)p.x=RX-.4;
  if(dw&&Math.abs(p.x)<dw/2+rad&&p.z>-14.7-rad&&p.z<-5.7+rad){const top=deskTop,bot=deskTop-.55;if(p.y<top+rad&&p.y>bot-rad){if(p.y>(top+bot)/2)p.y=top+rad;else p.y=bot-rad}}
  if(cs&&i>3&&i<N-4){const m=rad+.08,x0=cp.x-cs.W/2-m,x1=cp.x+cs.W/2+m,y1=cp.y+cs.H+m,z0=cp.z-cs.D/2-m,z1=cp.z+cs.D/2+m;
   if(p.x>x0&&p.x<x1&&p.y>cp.y-.1&&p.y<y1&&p.z>z0&&p.z<z1){const d=[p.x-x0,x1-p.x,y1-p.y,p.z-z0,z1-p.z];let k=0;for(let j=1;j<5;j++)if(d[j]<d[k])k=j;if(k===0)p.x=x0;else if(k===1)p.x=x1;else if(k===2)p.y=y1;else if(k===3)p.z=z0;else p.z=z1}}};
 for(let it=0;it<70;it++){
  for(let i=0;i<N;i++){if(pin[i])continue;const p=pts[i],q=prev[i],vx=(p.x-q.x)*.9,vy=(p.y-q.y)*.9,vz=(p.z-q.z)*.9;q.copy(p);p.x+=vx;p.y+=vy-.045;p.z+=vz}
  for(let k=0;k<7;k++){for(let i=0;i<N-1;i++){const a=pts[i],b=pts[i+1];let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=Math.hypot(dx,dy,dz)||1e-6,diff=(l-seg)/l;const wa=pin[i]?0:1,wb=pin[i+1]?0:1,ws=wa+wb;if(!ws)continue;
    a.x+=dx*diff*wa/ws;a.y+=dy*diff*wa/ws;a.z+=dz*diff*wa/ws;b.x-=dx*diff*wb/ws;b.y-=dy*diff*wb/ws;b.z-=dz*diff*wb/ws}}
  for(let i=0;i<N;i++)if(!pin[i])pushOut(pts[i],i)}
 pts[0].copy(A.pos).addScaledVector(A.n,pl*.9);pts[N-1].copy(B.pos).addScaledVector(B.n,pr*.9);
 return{pts,stretched}}
const CRAD={power:.12,vga:.12,dvi:.12,eth:.075,usb:.055,hdmi:.075,dp:.075};
function buildCables(){
 if(cableG){world.remove(cableG);dispose(cableG)}cableG=new THREE.Group();world.add(cableG);
 S.cables=S.cables.filter(c=>ports[c.a]&&ports[c.b]);
 S.cables.forEach((c,i)=>{const A=ports[c.a],B=ports[c.b],L=CABLES[c.type][1];
  if(c.type==='tube')return buildTube(c,i,A,B,cableG);
  const rad0=CRAD[c.type]||.08,pa=plugOf(c.type,A.type,c.color,rad0),pb=plugOf(c.type,B.type,c.color,rad0);
  const {pts,stretched}=ropePath(A,B,L,pa.len,pb.len,rad0),rad=rad0*(stretched?.7:1);
  const tube=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),110,rad,9),mat(c.color,{roughness:.55,metalness:.05,bumpMap:fabricTex(),bumpScale:.4}),cableG);
  act(tube,()=>select('cable',i),CABLES[c.type][0]+(stretched?' (stretched tight)':''));
  [[A,pa],[B,pb]].forEach(([q,pl])=>{pl.g.position.copy(q.pos);q.obj.getWorldQuaternion(_q);pl.g.quaternion.copy(_q);cableG.add(pl.g);pl.g.traverse(o=>{if(o.isMesh)act(o,()=>select('cable',i),CABLES[c.type][0])})})})}
function rebuildCables(){world.updateMatrixWorld(true);buildCables()}
// moving a device only moves its group, re-reads its ports and re-hangs the cables
function moveDevice(k,x,z){
 S['pos_'+k]=[x,z];const g=devG[k];if(!g)return;const p=posOf(k);g.position.set(p.x,p.y,p.z);g.updateMatrixWorld(true);refreshPorts(DEVPFX[k]);
 if(k==='monitor'&&screenMesh){screenLight.position.set(p.x,p.y+screenMesh.position.y,p.z+4)}
 rebuildCables();renderer.shadowMap.needsUpdate=true}
function rebuild(){
 scene.remove(world);dispose(world);world=new THREE.Group();scene.add(world);
 ports={};screwRefs=[];spinners.length=0;rgbs.length=0;screenMesh=null;caseG=null;cableG=null;for(const k in devG)delete devG[k];screenLight.intensity=0;
 ensureRoom();
 if(S.desk)buildDesk();if(S.case){buildCase();devG.case=caseG}if(S.monitor)buildMonitor();if(S.keyboard)buildKeyboard();if(S.mouse)buildMouse();if(S.router)buildRouter();
 S.sockets.forEach(buildSocket);
 registerPort('wall:net','lan',roomG.userData.jackPort,'Wall internet jack');
 world.updateMatrixWorld(true);refreshPorts();
 buildCables();buildHighlights();
 renderer.shadowMap.needsUpdate=true;if(typeof applyPaint==='function')applyPaint()}
