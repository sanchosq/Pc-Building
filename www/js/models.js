// ---- BETA 3: the room, the desk and the furniture ----
const devG={};                                   // one group per movable device, so dragging never rebuilds the scene
const DEVPFX={case:'pc:',monitor:'mon:',keyboard:'kb:',mouse:'mouse:',router:'rt:'};
const ACCENT=['#7b3ff2','#31bdf5','#18b45a','#ff7a1a','#12c7b5','#f04fb4','#e5383b','#2563eb'];
let roomG=null,roomKey='',cableG=null;
const RX=32,RZ0=-16,RZ1=34,RH=30;                  // room half width, back wall, front edge, height
function shade(hex,f){const c=new THREE.Color(hex);c.r=Math.max(0,Math.min(1,c.r*f));c.g=Math.max(0,Math.min(1,c.g*f));c.b=Math.max(0,Math.min(1,c.b*f));return'#'+c.getHexString()}
function mix(a,b,t){const c=new THREE.Color(a).lerp(new THREE.Color(b),t);return'#'+c.getHexString()}
// rounded rectangle slab (top at y=h, bottom at y=0, centred on x and z)
function slab(w,d,h,r){const k='slab'+[w,d,h,r].join('|');let g=gcache.get(k);if(g)return g;
 const b=Math.min(.05,h*.3),x=w/2-b,y=d/2-b;r=Math.max(.01,Math.min(r,x,y)-.001);const s=new THREE.Shape();
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
 g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,b,0);g.userData.shared=true;gcache.set(k,g);return g}
function addSlab(p,w,d,h,r,m,x,y,z){return mesh(slab(w,d,h,r),m&&m.isMaterial?m:mat(m),p,x,y,z)}
function books(p,n,x0,y,z,len,seed,maxH=2.6){const r=rnd(seed),m=new THREE.InstancedMesh(rgeo(1,1,1),mat('#ffffff',{roughness:.75,metalness:0}),n),o=new THREE.Object3D(),pal=['#e5383b','#ffc21a','#2563eb','#18b45a','#14161c','#b64ff0','#ff7a1a','#e8ecf5','#12c7b5','#8b5a2b'];
 let x=x0;for(let i=0;i<n;i++){const w=.22+r()*.4,h=1.3+r()*(maxH-1.3),d=1.0+r()*.5;if(x+w>x0+len)break;o.position.set(x+w/2,y+h/2,z);o.rotation.set(0,0,0);if(r()<.06)o.rotation.z=.2;o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,C(pal[Math.floor(r()*pal.length)]));x+=w+.02}
 m.castShadow=m.receiveShadow=true;p.add(m);return m}
function buildChair(p,x,z,ry,acc){
 const g=group(p,x,0,z);g.rotation.y=ry;
 const leather=phys('#16171e',{roughness:.5,metalness:0,clearcoat:.3,clearcoatRoughness:.45,bumpMap:leatherTex(),bumpScale:.5}),steel=mat('#aeb4c2',{metalness:.9,roughness:.28}),plastic=mat('#0e0f14',{roughness:.5,metalness:.1}),am=mat(acc,{roughness:.55,metalness:0});
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,s=group(g,0,.7,0);s.rotation.y=a;box(s,2.9,.22,.5,plastic,1.5,.05,0).rotation.z=.07;
  const cx=Math.cos(a)*2.85,cz=-Math.sin(a)*2.85;const w=group(g,cx,.38,cz);mesh(new THREE.SphereGeometry(.36,12,10),plastic,w);mesh(new THREE.CylinderGeometry(.12,.12,.5,8),steel,w,0,.1,0).rotation.z=Math.PI/2}
 cyl(g,.42,1.1,steel,0,1.0,0);cyl(g,.3,2.1,steel,0,2.4,0);cyl(g,.55,.3,plastic,0,3.5,0);
 addSlab(g,5.0,4.9,.5,1.2,plastic,0,3.55,0);
 addSlab(g,4.8,4.6,.95,1.1,leather,0,3.9,.1);addSlab(g,1.9,4.7,.1,.4,am,0,4.88,.1).scale.y=.5;
 [-1,1].forEach(s=>{const b=box(g,.85,.9,4.5,leather,s*2.1,4.85,.1);b.rotation.z=-s*.1});
 const back=group(g,0,4.7,-2.15);back.rotation.x=-.16;
 box(back,4.4,8.8,.9,leather,0,4.4,0);box(back,1.7,7.4,.95,am,0,4.4,.04);
 [-1,1].forEach(s=>{const b=box(back,.85,6.4,1.25,leather,s*2.05,3.6,.28);b.rotation.y=-s*.18});
 box(back,3.6,.35,1.0,leather,0,9.0,0);mesh(rgeo(2.6,1.4,.9),am,back,0,8.5,.62);
 box(back,2.2,1.2,.7,am,0,3.0,.78);
 [-1,1].forEach(s=>{cyl(g,.16,1.9,steel,s*2.7,4.9,.2);box(g,.75,.3,2.9,plastic,s*2.7,6.0,.45)});
 contact(g,7,7,0,0,.02,.35);return g}
function buildSofa(p,x,z,ry){
 const g=group(p,x,0,z);g.rotation.y=ry;const fab=mat('#3c4a6c',{roughness:.95,metalness:0,map:fabricTex(),bumpMap:fabricTex(),bumpScale:.35}),leg=mat('#2a1c12',{roughness:.5,metalness:0});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>cyl(g,.28,.8,leg,a[0]*8.5,.4,a[1]*3.5));
 box(g,18.4,1.5,8.4,fab,0,1.5,0);box(g,18.4,5.4,2.2,fab,0,4.4,-3.1);
 [-1,1].forEach(s=>box(g,1.8,3.6,8.4,fab,s*8.3,3.0,0));
 [-1,1].forEach(s=>{box(g,7.4,1.3,6.3,fab,s*3.9,2.9,.75);const b=box(g,7.4,3.9,1.6,fab,s*3.9,5.0,-2.2);b.rotation.x=-.18});
 [['#ffc21a',-6,.45],['#e5383b',-4.6,-.15],['#18b45a',5.8,.3]].forEach(a=>{const q=box(g,2.1,2.1,.7,mat(a[0],{roughness:.9,metalness:0,map:fabricTex()}),a[1],5.1,-.8);q.rotation.set(-.5,a[2],a[2]*.4)});
 contact(g,21,11,0,0,.02,.3);return g}
function buildPlant(p,x,z,s=1){
 const g=group(p,x,0,z);g.scale.setScalar(s);
 mesh(new THREE.CylinderGeometry(2.1,1.5,3.1,24),mat('#c4673f',{roughness:.8,metalness:0}),g,0,1.55,0);mesh(new THREE.CylinderGeometry(2.14,2.14,.3,24),mat('#b45a36',{roughness:.8,metalness:0}),g,0,3.1,0);cyl(g,1.9,.2,'#3a2a1e',0,3.05,0);
 const n=34,m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),mat('#ffffff',{roughness:.55,metalness:0}),n),o=new THREE.Object3D(),r=rnd(91),gc=['#2f9e5b','#3fb36d','#1e7a45','#52c47c'];
 for(let i=0;i<n;i++){const a=r()*6.28,h=r(),rad=.4+h*2.1;const ht=3.4+h*4.5;o.position.set(Math.cos(a)*rad,ht,Math.sin(a)*rad);o.rotation.set((r()-.5)*1.2,a,.5+(r()-.5)*.8);o.scale.set(1.6+r()*.8,.1,.7+r()*.3);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,C(gc[i%4]))}
 m.castShadow=m.receiveShadow=true;g.add(m);for(let i=0;i<7;i++){const a=i*.9;const st=cyl(g,.04,3.8,'#2c6b3d',Math.cos(a)*.3,5.2,Math.sin(a)*.3);st.rotation.set(Math.sin(a)*.35,0,Math.cos(a)*.35)}return g}
function buildFloorLamp(p,x,z){
 const g=group(p,x,0,z);const steel=mat('#2a2d37',{metalness:.8,roughness:.35});cyl(g,1.3,.3,steel,0,.15,0);cyl(g,.13,17,steel,0,8.8,0);
 const sh=mesh(new THREE.CylinderGeometry(1.7,2.7,3.6,32,1,true),new THREE.MeshStandardMaterial({color:C('#f3e2c4'),emissive:C('#ffb870'),emissiveIntensity:.85,roughness:.9,metalness:0,side:THREE.DoubleSide}),g,0,19.4,0);sh.castShadow=false;
 const L=new THREE.PointLight(0xffc88a,.75,46);L.position.set(0,18.6,0);g.add(L);halo(g,9,'#ffb870',0,19.2,0,.28,false);return g}
function buildClock(p,x,y,z){
 const g=group(p,x,y,z);g.rotation.y=-Math.PI/2;const d=new Date(),hh=(d.getHours()%12+d.getMinutes()/60)/12*Math.PI*2,mm=d.getMinutes()/60*Math.PI*2;
 const face=canvasTex(256,256,(c,W,H)=>{c.fillStyle='#f4f1ea';c.beginPath();c.arc(W/2,H/2,W/2,0,6.3);c.fill();c.strokeStyle='#14161c';for(let i=0;i<12;i++){const a=i*Math.PI/6;c.lineWidth=i%3?3:7;c.beginPath();c.moveTo(W/2+Math.sin(a)*100,H/2-Math.cos(a)*100);c.lineTo(W/2+Math.sin(a)*118,H/2-Math.cos(a)*118);c.stroke()}
  c.lineCap='round';c.lineWidth=8;c.beginPath();c.moveTo(W/2,H/2);c.lineTo(W/2+Math.sin(hh)*62,H/2-Math.cos(hh)*62);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(W/2,H/2);c.lineTo(W/2+Math.sin(mm)*92,H/2-Math.cos(mm)*92);c.stroke();c.fillStyle='#e5383b';c.beginPath();c.arc(W/2,H/2,7,0,6.3);c.fill()});
 cyl(g,2.5,.4,'#14161c',0,0,0,'z',40);mesh(new THREE.CircleGeometry(2.3,40),new THREE.MeshStandardMaterial({map:face,roughness:.4,metalness:0}),g,0,0,.21);return g}
function buildDoor(p,x,z){
 const g=group(p,x,0,z);g.rotation.y=-Math.PI/2;const wood=mat('#ceb08a',{map:deskWoodTex(),roughness:.6,metalness:0}),fr=mat('#f6f6f6',{roughness:.6,metalness:0});
 box(g,8.4,.6,.55,fr,0,17.2,.1);[-1,1].forEach(s=>box(g,.6,17.5,.55,fr,s*4.1,8.75,.1));
 box(g,7.6,16.8,.3,wood,0,8.4,0);[[4.2],[11.8]].forEach(a=>{box(g,5.6,5.8,.1,mat('#bfa07a',{map:deskWoodTex(),roughness:.6,metalness:0}),0,a[0]+2,.2);box(g,6,.25,.14,fr,0,a[0]+5,.22);box(g,6,.25,.14,fr,0,a[0]-1,.22)});
 const h=group(g,3.0,8.6,.35);cyl(h,.12,.4,'#c9ced8',0,0,-.05,'z');box(h,1.3,.2,.2,mat('#c9ced8',{metalness:.9,roughness:.25}),-.5,0,.2);return g}
function buildWindow(p,x,y,night,acc){
 const g=group(p,x,y,RZ0+.05);const fr=mat('#f2f2f2',{roughness:.5,metalness:0});
 const view=mesh(new THREE.PlaneGeometry(10.2,11.2),new THREE.MeshBasicMaterial({map:windowView(night?1:0)}),g,0,0,.06);view.castShadow=false;
 box(g,11.4,.7,.8,fr,0,6.1,.3);box(g,11.4,.7,.8,fr,0,-6.1,.3);[-1,1].forEach(s=>box(g,.7,12.5,.8,fr,s*5.35,0,.3));box(g,.35,11.6,.5,fr,0,0,.3);box(g,10.4,.35,.5,fr,0,.4,.3);
 box(g,13,.5,1.8,fr,0,-6.7,.9);
 const rod=cyl(g,.2,17,'#3a3d48',0,8.1,1.7,'x');[-1,1].forEach(s=>mesh(new THREE.SphereGeometry(.38,12,10),mat('#3a3d48',{metalness:.6,roughness:.4}),g,s*8.6,8.1,1.7));
 const fab=new THREE.MeshStandardMaterial({color:C(mix('#d9d2c2',acc,.15)),roughness:.95,metalness:0,map:fabricTex(),side:THREE.DoubleSide});
 [-1,1].forEach(s=>{const geo=new THREE.PlaneGeometry(4.4,17.4,24,1),pa=geo.attributes.position;for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*3.4)*.55+.5);geo.computeVertexNormals();const c=mesh(geo,fab,g,s*7.2,-.2,1.7);c.castShadow=false});
 // soft daylight spill on the floor in front of the window
 const sp=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshBasicMaterial({map:blobTex(),color:night?0x2a3a7a:0xfff0cc,transparent:true,opacity:night?.12:.2,blending:THREE.AdditiveBlending,depthWrite:false}));sp.rotation.x=-Math.PI/2;sp.position.set(x-3,.06,RZ0+8);sp.userData.blob=true;sp.raycast=()=>{};p.add(sp);return g}
function buildSign(p,x,y,acc){
 const t=canvasTex(1024,200,(g,W,H)=>{g.clearRect(0,0,W,H);g.font='700 110px "Segoe UI",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=acc;g.shadowBlur=36;g.fillStyle=acc;g.fillText('BUILD IT YOURSELF',W/2,H/2);g.shadowBlur=10;g.fillStyle='#ffffff';g.fillText('BUILD IT YOURSELF',W/2,H/2)});
 const m=new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false});const o=new THREE.Mesh(new THREE.PlaneGeometry(20,3.9),m);o.position.set(x,y,RZ0+.12);o.raycast=()=>{};p.add(o);return o}
function buildRoomFull(){
 if(roomG){scene.remove(roomG);dispose(roomG)}
 roomG=new THREE.Group();const R=roomG;scene.add(R);
 const rm=ROOMS[S.room],wall=S.wall||rm[1],floor=S.floor||rm[2],night=[1,6].includes(S.room),acc=ACCENT[S.room%ACCENT.length];
 const fl=mesh(new THREE.PlaneGeometry(RX*2,RZ1-RZ0),phys(floor,{roughness:.5,metalness:0,clearcoat:.35,clearcoatRoughness:.4,map:plankTex(),bumpMap:plankBump(),bumpScale:.9}),R,0,0,(RZ0+RZ1)/2);fl.rotation.x=-Math.PI/2;fl.userData.floor=true;fl.castShadow=false;
 const wm=()=>mat(wall,{roughness:.93,metalness:0,map:plasterTex(),bumpMap:plasterBump(),bumpScale:.15});
 const mk=(w,x,z,ry,n)=>{const m=mesh(new THREE.PlaneGeometry(w,RH),wm(),R,x,RH/2,z);m.rotation.y=ry;m.userData.wall=n;m.castShadow=false};
 mk(RX*2,0,RZ0,0,'back');mk(RZ1-RZ0,-RX,(RZ0+RZ1)/2,Math.PI/2,'left');mk(RZ1-RZ0,RX,(RZ0+RZ1)/2,-Math.PI/2,'right');
 const white='#f4f4f2',L=RZ1-RZ0,cz=(RZ0+RZ1)/2;
 box(R,RX*2,1.1,.3,white,0,.55,RZ0+.15);box(R,.3,1.1,L,white,-RX+.15,.55,cz);box(R,.3,1.1,L,white,RX-.15,.55,cz);
 box(R,RX*2,.7,.45,white,0,RH-.35,RZ0+.22);box(R,.45,.7,L,white,-RX+.22,RH-.35,cz);box(R,.45,.7,L,white,RX-.22,RH-.35,cz);
 // wainscot panelling on the back wall
 const wc=shade(wall,.86);box(R,RX*2,.45,.3,white,0,7.4,RZ0+.15);
 for(let i=0;i<10;i++){const x=-RX+3.2+i*6.4;box(R,5.2,5.2,.1,wc,x,4.2,RZ0+.08);box(R,5.4,.2,.14,white,x,6.9,RZ0+.1);box(R,5.4,.2,.14,white,x,1.5,RZ0+.1)}
 buildWindow(R,25,15,night,acc);buildWindow(R,-25,15,night,acc);
 buildSign(R,0,26,acc);halo(R,26,acc,0,26,RZ0+.5,.16,false);
 [[-15.5,15,0],[-9,15.5,1],[9,15.5,2],[15.5,15,0]].forEach((a,i)=>{const g=group(R,a[0],a[1],RZ0+.1);const fr=mat('#16181f',{roughness:.35,metalness:.4,clearcoat:1});box(g,5.5,7,.22,fr,0,0,0);box(g,5.0,6.5,.06,'#f5f3ee',0,0,.12);mesh(new THREE.PlaneGeometry(4.2,5.5),new THREE.MeshBasicMaterial({map:posterTex(a[2])}),g,0,0,.16)});
 // shelves + books high on the wall
 [[-15.5,22.5,1],[15.5,22.5,2]].forEach(a=>{const g=group(R,a[0],a[1],RZ0+.9);box(g,10.4,.5,1.8,mat('#9a6a3a',{map:deskWoodTex(),roughness:.6,metalness:0}),0,0,0);books(g,24,-4.9,.25,0,5.6,a[2]*17);
  const pot=mesh(new THREE.CylinderGeometry(.55,.4,.9,14),mat('#ddd',{roughness:.7,metalness:0}),g,4.3,.7,0);for(let i=0;i<6;i++){const l=mesh(new THREE.SphereGeometry(.45,8,6),mat('#3fb36d',{roughness:.6,metalness:0}),g,4.3+Math.sin(i)*.3,1.4+i*.1,Math.cos(i)*.3);l.scale.set(.6,1.4,.4);l.rotation.z=Math.sin(i)*.5}});
 buildDoor(R,RX-.1,24);buildClock(R,RX-.2,21,6);
 // tall bookcase on the left wall
 {const g=group(R,-RX+1.9,0,-5);g.rotation.y=Math.PI/2;const wd=mat('#6b4a2e',{map:deskWoodTex(),roughness:.6,metalness:0});box(g,10.4,.5,3.2,wd,0,.25,0);[-1,1].forEach(s=>box(g,.5,22,3.2,wd,s*5.1,11,0));box(g,10.4,.5,3.2,wd,0,22,0);box(g,10.4,22,.2,shade('#6b4a2e',.7),0,11,-1.5);
  for(let i=1;i<5;i++){box(g,9.9,.4,3.0,wd,0,i*4.2+.5,0);books(g,30,-4.6,i*4.2+.7,-.3,9.1,i*31+3,3.1)}books(g,26,-4.6,.5,-.3,9.1,99,3.1)}
 // floor props
 buildFloorLamp(R,27,-11.5);buildPlant(R,-27.5,-11.5,1.2);buildPlant(R,29,16,.9);buildSofa(R,24.5,6,-Math.PI/2);
 {const g=group(R,-27,0,6);const t=mat('#d9c7a6',{map:deskWoodTex(),roughness:.6,metalness:0});box(g,8,.45,5,t,0,2.6,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>box(g,.4,2.4,.4,'#3a2a1c',a[0]*3.4,1.2,a[1]*2.1))}
 {const g=group(R,-26,0,-5);[[0,0,0],[.4,4.4,.3],[-.2,8.6,.1]].forEach((a,i)=>{const b=box(g,5-i*.5,4,4.4,mat('#c9a06a',{roughness:.9,metalness:0}),a[0],2+a[1],a[2]);b.rotation.y=a[2];box(g,.7,.05,4.4,mat('#e8d7b0',{roughness:.7,metalness:0}),a[0],4.04+a[1],a[2]).rotation.y=a[2]})}
 mesh(new THREE.CylinderGeometry(1.35,1.1,2.6,20,1,true),mat('#2a2d37',{metalness:.5,roughness:.5,side:THREE.DoubleSide}),R,-RX+3,1.3,-13);
 // rug with a printed pattern
 const rug=mesh(new THREE.PlaneGeometry(30,19),mat('#ffffff',{map:rugTex(),roughness:1,metalness:0,bumpMap:fabricTex(),bumpScale:.4}),R,0,.04,-4.5);rug.rotation.x=-Math.PI/2;rug.userData.floor=true;rug.castShadow=false;
 buildChair(R,12.5,-.5,Math.PI-.5,acc);
 // wall internet jack
 buildNetJack(R,-22,4.6);
 R.traverse(o=>{if(o.isMesh&&!o.userData.wall&&!o.userData.floor&&!o.userData.fn)o.raycast=()=>{}});
 return R}
function buildNetJack(p,x,y){
 const g=group(p,x,y,RZ0+.05);p.updateMatrixWorld(true);
 box(g,2.4,2.4,.18,'#f4f4f2',0,0,0);box(g,1.9,1.9,.06,'#e6e6e2',0,0,.1);label(g,'INTERNET',1.7,.34,0,-.72,.14,'#2c3140');
 roomG.userData.jackPort=makePortVisual('wall:net','lan',0,.15,.14,0,0,1,'Wall internet jack',g).g;return g}
function ensureRoom(){const k=[S.room,S.wall,S.floor].join('|');if(!roomG||k!==roomKey){roomKey=k;buildRoomFull()}}
function buildRoom(){}   // the room is persistent now (ensureRoom), nothing to rebuild per change
// ---- desk ----
function buildDesk(){
 const d=P[S.desk.id],c=S.desk.color,w=d.w,g=group(world,0,0,-10.2),T=.55,y0=deskTop-T;
 let topM,leg,dark=shade(c,.55);
 if(d.style==='wood'){topM=phys(c,{map:deskWoodTex(),bumpMap:deskWoodTex(),bumpScale:.25,roughness:.5,metalness:0,clearcoat:.35,clearcoatRoughness:.35});leg=mat(dark,{roughness:.5,metalness:0,map:deskWoodTex()})}
 else if(d.style==='game'){topM=phys(mix(c,'#9aa0b4',.6),{map:carbonTex(),roughness:.35,metalness:.35,clearcoat:.6,clearcoatRoughness:.2});leg=mat('#15171e',{roughness:.45,metalness:.7})}
 else{topM=phys(c,{map:laminateTex(),roughness:.35,metalness:0,clearcoat:.5,clearcoatRoughness:.25});leg=mat('#c9ced8',{roughness:.4,metalness:.8})}
 const top=addSlab(g,w,9,T,.7,topM,0,y0,0);act(top,()=>select('desk'),d.name);
 if(d.style==='wood'){
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{const l=mesh(new THREE.CylinderGeometry(.36,.2,y0-.05,16),leg,g,a[0]*(w/2-1),(y0-.05)/2+.05,a[1]*3.5)});
  box(g,w-2,.9,.4,leg,0,y0-.6,-3.5);box(g,w-2,.9,.4,leg,0,y0-.6,3.5);[-1,1].forEach(s=>box(g,.4,.9,7,leg,s*(w/2-1),y0-.6,0));
  const dx=w/2-3.4;box(g,5.4,5.4,7.8,leg,dx,y0-2.8,-.2);[0,1,2].forEach(i=>{box(g,4.9,1.6,.15,mat(mix(c,'#fff',.08),{roughness:.5,metalness:0,map:deskWoodTex()}),dx,y0-1.0-i*1.75,3.75);cyl(g,.09,1.7,'#c9ced8',dx,y0-1.0-i*1.75,3.95,'x')})}
 else if(d.style==='clean'){
  [-1,1].forEach(s=>{box(g,.4,y0-.1,8.2,leg,s*(w/2-1.3),(y0-.1)/2+.1,0);box(g,.9,.3,7.2,'#2b2f3d',s*(w/2-1.3),.15,0)});
  box(g,w-3.4,3.6,.25,mat(shade(c,.92),{roughness:.5,metalness:0}),0,y0-2,-3.7);
  const tray=box(g,10,.35,1.6,'#2b2f3d',0,y0-.4,-2.6);for(let i=0;i<9;i++)box(g,.08,.1,1.62,'#555b6c',-4.3+i*1.07,y0-.2,-2.6)}
 else{
  [-1,1].forEach(s=>{const x=s*(w/2-1.8);box(g,1.0,.5,9.2,leg,x,.25,0);const l=box(g,.7,y0-.2,.7,leg,x,(y0-.2)/2+.4,-1.6);l.rotation.z=s*.07;const l2=box(g,.7,y0-.2,.7,leg,x,(y0-.2)/2+.4,1.6);l2.rotation.z=s*.07;box(g,.5,.5,5,leg,x,y0-.5,0)});
  box(g,w-4,.5,.6,leg,0,y0-.5,-3.4);box(g,w-.6,.12,.14,rgbMat('#ff2e88'),0,y0-.25,4.2);box(g,.14,.12,8.6,rgbMat('#ff2e88'),-w/2+.3,y0-.25,0);box(g,.14,.12,8.6,rgbMat('#ff2e88'),w/2-.3,y0-.25,0);
  const hk=group(g,-w/2-.1,y0-.6,1.5);box(hk,.4,.12,1.4,leg,-.2,0,0);box(hk,.14,1,.14,leg,-.4,.5,.6)}
 // cable grommets, desk mat, small things
 [-1,1].forEach(s=>{cyl(g,.75,.04,'#0b0c10',s*(w/2-3),deskTop+.01,-3.4);mesh(new THREE.TorusGeometry(.78,.06,8,24),mat('#2b2f3d',{metalness:.6,roughness:.4}),g,s*(w/2-3),deskTop+.02,-3.4).rotation.x=Math.PI/2});
 const matC=d.style==='clean'?'#d8dce6':'#1b1e2b';
 mesh(slab(14.8,5,.06,.5),mat(matC,{roughness:1,metalness:0,map:fabricTex(),bumpMap:fabricTex(),bumpScale:.3}),g,.3,deskTop+.02,2.8).receiveShadow=true;
 if(d.style==='game'){mesh(slab(15.2,5.4,.04,.5),rgbMat('#7b3ff2'),g,.3,deskTop+.005,2.8)}
 const mug=group(g,-w/2+2.2,deskTop,1.8);mesh(new THREE.CylinderGeometry(.46,.4,1.0,22),phys(ACCENT[S.room%8],{roughness:.35,metalness:0,clearcoat:1}),mug,0,.5,0);mesh(new THREE.TorusGeometry(.26,.07,8,16,Math.PI),mat('#e8ecf5',{roughness:.4,metalness:0}),mug,.5,.5,0).rotation.z=-Math.PI/2;cyl(mug,.38,.04,'#2a1a10',0,.95,0);
 const nb=group(g,-w/2+4.2,deskTop+.02,2.2);nb.rotation.y=.25;box(nb,1.9,.2,2.6,'#e5383b',0,.1,0);box(nb,1.8,.1,2.5,'#f4efe6',.06,.22,0);cyl(nb,.04,2.2,'#14161c',.3,.36,0,'z');
 const pl=group(g,-w/2+1.3,deskTop,-3);mesh(new THREE.CylinderGeometry(.55,.4,.9,14),mat('#e8ecf5',{roughness:.6,metalness:0}),pl,0,.45,0);for(let i=0;i<7;i++){const a=i*.9,l=mesh(new THREE.SphereGeometry(.4,8,6),mat('#3fb36d',{roughness:.6,metalness:0}),pl,Math.cos(a)*.35,1.2+i*.05,Math.sin(a)*.35);l.scale.set(.5,1.6,.35);l.rotation.set(Math.sin(a)*.5,0,Math.cos(a)*.5)}
 if(d.style==='game'){const hs=group(g,w/2-1.8,deskTop,-2.6);cyl(hs,.8,.12,'#14161c',0,.06,0);cyl(hs,.12,2.4,'#14161c',0,1.3,0);const band=mesh(new THREE.TorusGeometry(.9,.18,10,24,Math.PI),mat('#14161c',{roughness:.5,metalness:.2}),hs,0,2.6,0);[-1,1].forEach(s=>mesh(new THREE.CylinderGeometry(.5,.5,.45,18),mat('#1b1e2b',{roughness:.6,metalness:.1}),hs,s*.9,2.0,0).rotation.z=Math.PI/2);halo(hs,2.4,'#7b3ff2',0,2.1,.2,.3)}
}
