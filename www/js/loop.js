// ---- BETA 3: custom water cooling (block, radiators, pump and reservoir, coolant, tubing) ----
[['b1','Copper Water Block',55,'#b87333',1.0],['b2','Nickel Acetal Block',85,'#c9ced8',1.08],['b3','Mirror RGB Block',135,'#31bdf5',1.18]].forEach(a=>add('cooler',a[0],a[1],a[2],a[3],{type:'block',cap:0,q:a[4]}));
[['rd1','Slim 120 Radiator',30,'#14161c',1,.8],['rd2','Slim 240 Radiator',55,'#14161c',2,.9],['rd3','Slim 360 Radiator',80,'#e8eefc',3,.95],['rd4','Thick 360 Radiator',115,'#14161c',3,1.15]].forEach(a=>add('rad',a[0],a[1],a[2],a[3],{size:a[4],q:a[5]}));
[['pm1','Pump and Tube Reservoir',70,'#14161c',1.0],['pm2','Quiet D5 Pump and Reservoir',110,'#c9ced8',1.1],['pm3','RGB Pump and Reservoir',150,'#7b3ff2',1.18]].forEach(a=>add('pump',a[0],a[1],a[2],a[3],{flow:a[4]}));
add('coolant','cl1','Coolant bottle (pick any colour)',10,'#31bdf5',{});
CATNAMES.rad='Radiators';CATNAMES.pump='Pumps and reservoirs';CATNAMES.coolant='Coolant';
CABLES.tube=['Coolant tubing',12];
PLOOK.fit=['#c9ced8',.14,.14];
const rads=()=>S.rads||(S.rads={});
const isBlock=()=>!!S.cooler&&P[S.cooler.id].type==='block';
const COMPNAME={blk:'water block',pump:'pump',rad0:'top radiator',rad1:'front radiator'};
function loopState(){
 const r={ok:false,cap:22,msg:''};if(!isBlock())return r;
 const rr=rads(),rl=[];['top','front'].forEach((k,i)=>{if(rr[k])rl.push({k,id:'rad'+i,o:rr[k]})});
 if(!S.pump){r.msg='No pump and reservoir installed.';return r}
 if(!rl.length){r.msg='No radiator installed.';return r}
 const comps=['blk','pump',...rl.map(x=>x.id)];
 for(const c of comps)for(const pt of['in','out'])if(!cableAt('pc:'+c+'_'+pt)){r.msg='The '+COMPNAME[c]+' still has an open fitting.';return r}
 const par={};comps.forEach(c=>par[c]=c);const f=x=>par[x]===x?x:(par[x]=f(par[x]));
 S.cables.filter(c=>c.type==='tube').forEach(t=>{const a=t.a.split(':')[1].split('_')[0],b=t.b.split(':')[1].split('_')[0];if(par[a]!==undefined&&par[b]!==undefined)par[f(a)]=f(b)});
 if(new Set(comps.map(f)).size>1){r.msg='The tubing makes more than one separate loop. Join everything into one circle.';return r}
 if(!S.fluid){r.msg='The loop is empty. Pour coolant into the reservoir.';return r}
 const air=S.air==null?0:S.air;let tot=0,qs=0;rl.sort((a,b)=>P[b.o.id].size-P[a.o.id].size).forEach((x,i)=>{const k=P[x.o.id];tot+=k.size*(i?.85:1);qs+=k.q});
 r.cap=Math.round((35+tot*78*(qs/rl.length))*P[S.cooler.id].q*P[S.pump.id].flow*(1-.45*air));r.ok=true;
 r.msg=air>.05?`Running. Air bubbles left: ${Math.round(air*100)}%. Keep the PC on to bleed them out.`:`The loop is running well and cools about ${r.cap} W.`;return r}
const coolerCap=()=>{const k=P[S.cooler.id];return k.type==='block'?loopState().cap:k.cap};
function dropTubes(comp){const mine=c=>c.type==='tube'&&(c.a.startsWith('pc:'+comp+'_')||c.b.startsWith('pc:'+comp+'_'));const had=S.cables.some(mine);S.cables=S.cables.filter(c=>!mine(c));
 if(S.fluid&&(had||comp==='pump')){S.fluid=null;S.air=null;toast('The coolant spilled out. You will need a new bottle.',true)}}
function removeLoopPart(kind,key){
 if(S.power)return toast('Turn the PC off first.',true);if(S.panel)return toast('Open the side panel first.',true);
 const o=kind==='pump'?S.pump:rads()[key];if(!o)return;S.inv.push({id:o.id,color:o.color,uid:o.uid,lot:o.lot});sfx('unplug');
 const comp=kind==='pump'?'pump':'rad'+(key==='top'?0:1);if(kind==='pump')S.pump=null;else rads()[key]=null;dropTubes(comp);commit()}
// water block on the CPU, with the two fittings on its upper edge
function buildBlock(g,o,cx,cy,z){
 const k=P[o.id],fn=()=>select('cooler'),fl=S.fluid&&S.fluid.color;
 act(box(g,.76,.76,.13,mat(k.color,{metalness:.9,roughness:.28}),cx,cy,z+.3),fn,k.name);
 act(mesh(rgeo(.7,.7,.17),phys(fl||'#dfe6f0',{transparent:true,opacity:fl?.5:.3,roughness:.1,metalness:0,clearcoat:1}),g,cx,cy,z+.45),fn,k.name);
 if(fl){box(g,.56,.56,.07,glow(fl,{transparent:true,opacity:.85}),cx,cy,z+.42)}
 if(k.id==='b3')mesh(new THREE.TorusGeometry(.3,.025,8,32),rgbMat('#31bdf5'),g,cx,cy,z+.55);
 label(g,'BLOCK',.4,.1,cx,cy-.2,z+.56,'#fff','#00000066');
 port('pc:blk_in','fit',g,cx-.2,cy+.4,z+.34,0,1,0,'Water block in');port('pc:blk_out','fit',g,cx+.2,cy+.4,z+.34,0,1,0,'Water block out')}
// radiators, pump and reservoir inside the case
function buildLoopHW(g,c,mx,need){
 const W=c.W,H=c.H,D=c.D,rr=rads();
 const radGeom=key=>{const top=key==='top';return top?{n:0}:{n:0}};
 ['top','front'].forEach((key,ri)=>{
  const o=rr[key],top=key==='top';
  const make=(k,col)=>{const n=Math.min(3,Math.ceil(k.size)),rw=n*1.02;return{n,rw}};
  if(o){const k=P[o.id],{n,rw}=make(k);const fn=()=>removeLoopPart('rad',key),nm=k.name+' (click to take out)';
   if(top){const rx=Math.min(mx,0),ry=H-.28;const b=act(box(g,rw,.26,1.0,'#1a1d27',rx,ry,0),fn,nm);for(let i=0;i<rw*9;i++)box(g,.02,.27,.98,'#3a3f4f',rx-rw/2+.06+i*.11,ry,0);for(let i=0;i<n;i++)fanMesh(g,.46,o.color,rx-rw/2+.51+i*1.02,ry-.27,0,'y');
    port('pc:rad0_in','fit',g,rx+rw/2-.22,ry,.5,0,0,1,'Top radiator in');port('pc:rad0_out','fit',g,rx-rw/2+.22,ry,.5,0,0,1,'Top radiator out')}
   else{const rx=W/2-.38,yc=H*.5;act(box(g,.26,rw,1.0,'#1a1d27',rx,yc,.1),fn,nm);for(let i=0;i<rw*9;i++)box(g,.27,.02,.98,'#3a3f4f',rx,yc-rw/2+.06+i*.11,.1);for(let i=0;i<n;i++)fanMesh(g,.46,o.color,W/2-.14,yc-rw/2+.51+i*1.02,.1,'x');
    port('pc:rad1_in','fit',g,rx,yc+rw/2-.22,.6,0,0,1,'Front radiator in');port('pc:rad1_out','fit',g,rx,yc-rw/2+.22,.6,0,0,1,'Front radiator out')}}
  else if(need==='rad'){const k=P[selInv.id],{rw}=make(k);if(top)ghost(g,rw,.3,1,Math.min(mx,0),H-.28,0,()=>place('rad','top'),'Mount radiator on top');else ghost(g,.3,rw,1,W/2-.38,H*.5,.1,()=>place('rad','front'),'Mount radiator at the front')}});
 const px=Math.min(mx+1.22+.45,W/2-1.7),py=.98,pz=-D/2+.8;
 if(S.pump){const k=P[S.pump.id],fl=S.fluid&&S.fluid.color;
  act(box(g,.55,.35,.55,k.color,px,py+.18,pz,{metalness:.7,roughness:.35}),()=>removeLoopPart('pump'),k.name+' (click to take out)');
  const res=act(mesh(new THREE.CylinderGeometry(.21,.21,1.3,24),phys('#dfe6f0',{transparent:true,opacity:.22,roughness:.05,metalness:0,clearcoat:1}),g,px,py+.35+.65,pz),()=>toast(isBlock()?loopState().msg:'This reservoir belongs to a water loop. Fit a water block as the CPU cooler.'),k.name);
  if(fl){mesh(new THREE.CylinderGeometry(.18,.18,1.2,20),glow(fl,{transparent:true,opacity:.8}),g,px,py+.35+.6,pz);const air=S.air||0;for(let i=0;i<Math.round(air*10);i++)mesh(new THREE.SphereGeometry(.02+Math.random()*.02,6,5),glow('#ffffff',{transparent:true,opacity:.8}),g,px+(Math.random()-.5)*.25,py+.5+Math.random()*1.1,pz+(Math.random()-.5)*.25)}
  cyl(g,.24,.1,k.id==='pm3'?rgbMat('#7b3ff2'):'#14161c',px,py+2.0,pz,'y');
  port('pc:pump_in','fit',g,px-.1,py+2.06,pz,0,1,0,'Pump in');port('pc:pump_out','fit',g,px+.1,py+2.06,pz,0,1,0,'Pump out')}
 else if(need==='pump')ghost(g,.6,2.1,.6,px,py+1,pz,()=>place('pump'),'Pump and reservoir go here');
 if(S.pump&&!S.fluid&&need==='coolant')ghost(g,.5,.5,.5,px,py+2.1,pz,()=>place('coolant'),'Pour the coolant in')}
// soft tubing between two fittings: a smooth curve that leaves each fitting straight, clear tube with coloured coolant inside
function buildTube(c,i,A,B,grp){
 const d=Math.max(.5,A.pos.distanceTo(B.pos)*.45),p0=A.pos.clone(),p3=B.pos.clone(),p1=p0.clone().addScaledVector(A.n,d),p2=p3.clone().addScaledVector(B.n,d);
 const cur=new THREE.CubicBezierCurve3(p0,p1,p2,p3),fl=S.fluid&&S.fluid.color;
 const t=mesh(new THREE.TubeGeometry(cur,56,.075,10),phys(c.color,{transparent:true,opacity:fl?.55:.45,roughness:.12,metalness:0,clearcoat:1}),grp);act(t,()=>select('cable',i),'Coolant tubing');t.castShadow=false;
 if(fl){const q=mesh(new THREE.TubeGeometry(cur,56,.048,8),glow(fl),grp);q.raycast=()=>{};q.castShadow=false}}
