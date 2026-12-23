const $=s=>document.querySelector(s);
const canvas=$('#c');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){$('#app').innerHTML='<p style="padding:24px">This game needs WebGL (3D graphics). Try a recent desktop browser.</p>';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
// shadows are only redrawn when something moves, which is most of the speed-up
renderer.shadowMap.autoUpdate=false;let shadowDirty=true;
// colours are written as sRGB hex; the renderer works in linear light
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const scene=new THREE.Scene();scene.background=C('#0b1026');
const camera=new THREE.PerspectiveCamera(42,1,.1,300);
// ---- lights: key sun, cool fill, warm bounce, and a glow from the screen ----
scene.add(new THREE.HemisphereLight(0xdfe8ff,0x3a2f4a,.28));
const sun=new THREE.DirectionalLight(0xfff0dc,1.0);sun.position.set(16,40,30);sun.castShadow=true;{const big=matchMedia('(pointer:fine)').matches;sun.shadow.mapSize.set(big?4096:2048,big?4096:2048)}Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:10,far:120});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=3;scene.add(sun);
const fill=new THREE.PointLight(0x88bbff,.5,60);fill.position.set(-18,18,14);scene.add(fill);
const bounce=new THREE.PointLight(0xffb27a,.35,50);bounce.position.set(20,8,4);scene.add(bounce);
const screenLight=new THREE.PointLight(0x7a98ff,0,16);scene.add(screenLight);
// ---- image based lighting: a little studio of soft boxes, baked once ----
(function(){
 const es=new THREE.Scene();
 es.add(new THREE.Mesh(new THREE.BoxGeometry(80,50,80),new THREE.MeshBasicMaterial({color:new THREE.Color(.1,.11,.16),side:THREE.BackSide})));
 const panel=(w,h,x,y,z,rx,ry,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);es.add(m)};
 panel(30,12,0,24,-4,Math.PI/2,0,new THREE.Color(7,6.6,6.2));
 panel(10,16,-30,8,0,0,Math.PI/2,new THREE.Color(2.2,2.8,4.2));
 panel(12,8,26,6,10,0,-Math.PI/2,new THREE.Color(3.2,2.2,1.4));
 panel(14,6,0,10,34,0,Math.PI,new THREE.Color(1.8,1.8,2.4));
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.035).texture;pm.dispose();
})();
let world=new THREE.Group();scene.add(world);
// camera rig
const cam={t:new THREE.Vector3(0,8,-8),r:44,th:0,ph:1.15};let goal=null;
function placeCam(){camera.position.set(cam.t.x+cam.r*Math.sin(cam.ph)*Math.sin(cam.th),cam.t.y+cam.r*Math.cos(cam.ph),cam.t.z+cam.r*Math.sin(cam.ph)*Math.cos(cam.th));
 // never let the camera leave the room through a wall
 camera.position.x=Math.max(-31,Math.min(31,camera.position.x));camera.position.z=Math.max(-15,Math.min(60,camera.position.z));camera.position.y=Math.max(1,camera.position.y);camera.lookAt(cam.t)}
function view(name){const c=posOf('case'),m=posOf('monitor');const v={room:[0,9,-2,84,0,1.1],desk:[0,9,-9,25,0,1.05],build:[c.x,c.y+2.5,c.z,11,0,1.45],back:[c.x-2.5,c.y+2.5,c.z,9,-1.5,1.45],monitor:[m.x,m.y+1.5,m.z,8,2.0,1.2]}[name];goal={t:new THREE.Vector3(v[0],v[1],v[2]),r:v[3]*(innerWidth<innerHeight?1.45:1),th:v[4],ph:v[5]}}
// ---- procedural textures ----
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const texCache={};
function cached(k,make){if(!texCache[k]){const t=make();t.userData=t.userData||{};t.userData.shared=true;texCache[k]=t}return texCache[k]}
function rnd(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function brushTex(){return cached('brush',()=>{const t=canvasTex(256,256,(g,W,H)=>{const r=rnd(7);g.fillStyle='#808080';g.fillRect(0,0,W,H);for(let i=0;i<900;i++){const y=r()*H,l=20+r()*140,x=r()*W,v=110+Math.floor(r()*70);g.strokeStyle=`rgba(${v},${v},${v},.35)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y);g.stroke()}},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})}
function floorTex(){return cached('floor',()=>{const t=canvasTex(512,512,(g,W,H)=>{const r=rnd(11),n=8,pw=W/n;for(let i=0;i<n;i++){const v=170+Math.floor(r()*60);g.fillStyle=`rgb(${v},${v-8},${v-16})`;g.fillRect(i*pw,0,pw,H);for(let j=0;j<60;j++){const x=i*pw+r()*pw,y=r()*H,l=30+r()*160,a=.05+r()*.12;g.strokeStyle=`rgba(40,25,15,${a})`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+2,y+l*.3,x-2,y+l*.6,x+1,y+l);g.stroke()}const cut=Math.floor(r()*H);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(i*pw,cut,pw,2);g.fillRect(i*pw,0,2,H)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,4);return t})}
function pcbTex(color){return cached('pcb'+color,()=>{const lum=(parseInt(color.slice(1,3),16)*.3+parseInt(color.slice(3,5),16)*.59+parseInt(color.slice(5,7),16)*.11)/255,ink=lum>.55?'0,0,0':'255,255,255';
 const t=canvasTex(512,512,(g,W,H)=>{const r=rnd(color.charCodeAt(1)*31+color.charCodeAt(3)+5);g.clearRect(0,0,W,H);
  g.strokeStyle=`rgba(${ink},.2)`;g.lineWidth=2;for(let i=0;i<150;i++){let x=r()*W,y=r()*H;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){if(r()<.5)x+=(r()-.5)*160;else y+=(r()-.5)*160;g.lineTo(x,y)}g.stroke()}
  g.fillStyle=`rgba(${ink},.3)`;for(let i=0;i<260;i++){g.beginPath();g.arc(r()*W,r()*H,1.6,0,6.3);g.fill()}
  g.strokeStyle=`rgba(${ink},.25)`;g.lineWidth=1.5;for(let i=0;i<80;i++){g.strokeRect(r()*W,r()*H,8+r()*14,5+r()*8)}
  g.fillStyle=`rgba(${ink},.75)`;g.font='700 11px monospace';for(let i=0;i<26;i++)g.fillText(['C'+Math.floor(r()*900),'R'+Math.floor(r()*900),'U'+Math.floor(r()*90),'L'+Math.floor(r()*99)][i%4],r()*(W-30),12+r()*(H-14));
  g.strokeStyle=`rgba(${ink},.6)`;g.lineWidth=2;g.strokeRect(6,6,W-12,H-12)});return t})}
// ---- materials ----
const matCache=new Map();
function cacheKey(c,o,kind){let ok=true;const k=kind+c+'|'+JSON.stringify(o||{},(n,v)=>{if(v&&typeof v==='object'){if(v.isTexture){if(v.userData&&v.userData.shared)return v.uuid;ok=false}}else if(typeof v==='function')ok=false;return v});return ok?k:null}
const mat=(c,o)=>{const k=cacheKey(c,o,'s');let m=k&&matCache.get(k);if(m)return m;m=new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.5,metalness:.25},o));if(k){m.userData.shared=true;matCache.set(k,m)}return m};
const phys=(c,o)=>{const k=cacheKey(c,o,'p');let m=k&&matCache.get(k);if(m)return m;m=new THREE.MeshPhysicalMaterial(Object.assign({color:C(c),roughness:.35,metalness:.3,clearcoat:1,clearcoatRoughness:.14},o));if(k){m.userData.shared=true;matCache.set(k,m)}return m};
const glow=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:C(c),toneMapped:false},o));
// ---- geometry: bevelled boxes catch light on every edge, which is most of what makes hardware look real ----
const gcache=new Map();
function rgeo(w,h,d){const k=w.toFixed(3)+'|'+h.toFixed(3)+'|'+d.toFixed(3);let g=gcache.get(k);if(g)return g;
 const m=Math.min(w,h,d);
 if(m<.07)g=new THREE.BoxGeometry(w,h,d);
 else{const r=Math.min(.04,m*.22),x=(w-2*r)/2,y=(h-2*r)/2,s=new THREE.Shape();s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.lineTo(-x,-y);
  g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1,curveSegments:1});g.translate(0,0,-(d-2*r)/2)}
 g.userData.shared=true;gcache.set(k,g);return g}
// helpers
function mesh(g,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(!m.transparent){o.castShadow=o.receiveShadow=true}parent.add(o);return o}
function box(p,w,h,d,c,x,y,z,o){return mesh(rgeo(w,h,d),c&&c.isMaterial?c:mat(c,o),p,x,y,z)}
function cyl(p,r,h,c,x,y,z,axis,seg=24){const m=mesh(new THREE.CylinderGeometry(r,r,h,seg),c&&c.isMaterial?c:mat(c),p,x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m}
function group(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
const spinners=[],rgbs=[];
function rgbMat(base){const m=glow(S.rgb==='off'?'#333844':base);m.userData.base=base;rgbs.push(m);return m}
// ---- fans: moulded frame with screw holes, nine curved blades ----
const fgc=new Map();
function fanFrame(r){let g=fgc.get(r);if(g)return g;const s=new THREE.Shape(),R=r*1.06,c=.16;
 s.moveTo(-R+c,-R);s.lineTo(R-c,-R);s.quadraticCurveTo(R,-R,R,-R+c);s.lineTo(R,R-c);s.quadraticCurveTo(R,R,R-c,R);s.lineTo(-R+c,R);s.quadraticCurveTo(-R,R,-R,R-c);s.lineTo(-R,-R+c);s.quadraticCurveTo(-R,-R,-R+c,-R);
 const h=new THREE.Path();h.absarc(0,0,r*.93,0,Math.PI*2,true);s.holes.push(h);
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(a=>{const p=new THREE.Path();p.absarc(a[0]*R*.84,a[1]*R*.84,r*.07,0,Math.PI*2,true);s.holes.push(p)});
 g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:12});g.translate(0,0,-.08);g.userData.shared=true;fgc.set(r,g);return g}
function bladeGeo(r){const k='b'+r;let g=fgc.get(k);if(g)return g;const s=new THREE.Shape();
 s.moveTo(.2*r,-.08*r);s.bezierCurveTo(.45*r,-.24*r,.75*r,-.18*r,.9*r,.02*r);s.bezierCurveTo(.78*r,.2*r,.45*r,.22*r,.2*r,.09*r);s.lineTo(.2*r,-.08*r);
 g=new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false,curveSegments:8});g.userData.shared=true;fgc.set(k,g);return g}
function fanMesh(p,r,color,x,y,z,axis,ring){const g=group(p,x,y,z);if(axis==='x')g.rotation.y=Math.PI/2;if(axis==='y')g.rotation.x=-Math.PI/2;
 mesh(fanFrame(r),mat('#171a22',{roughness:.45,metalness:.1}),g);
 mesh(new THREE.TorusGeometry(r*.945,.028,6,44),rgbMat(ring||color),g,0,0,.085);if(r>.3)halo(g,r*3.2,ring||color,0,0,.14,.2);
 const dust=Math.min(.7,(S.dust||0)*.9);const tc=C(color).lerp(C('#8a8578'),dust);
 const bm=new THREE.MeshStandardMaterial({color:tc,roughness:.38+dust*.4,metalness:.05,side:THREE.DoubleSide});
 const s=group(g);for(let i=0;i<9;i++){const a=group(s);a.rotation.z=i*Math.PI*2/9;const b=mesh(bladeGeo(r),bm,a);b.rotation.x=.5}
 cyl(s,r*.26,.12,mat(color,{roughness:.3,metalness:.4}),0,0,0,'z');cyl(s,r*.16,.125,'#0e1016',0,0,0,'z');
 spinners.push(s);return g}
function act(o,fn,tip){o.userData.fn=fn;o.userData.tip=tip;return o}
function ghost(p,w,h,d,x,y,z,fn,tip,col='#3ee6a8'){const m=box(p,w,h,d,glow(col,{transparent:true,opacity:.34,depthTest:false}),x,y,z);m.renderOrder=5;const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:C(col),depthTest:false}));m.add(e);return act(m,fn,tip)}
function label(p,text,w,h,x,y,z,fg='#fff',bg=null){const t=canvasTex(256,Math.round(256*h/w),(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=fg;let f=H*.6;do{g.font=`700 ${f}px sans-serif`;f-=2}while(g.measureText(text).width>W*.94&&f>8);g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)});return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}),p,x,y,z)}
function posOf(k){const d=DEF[k],m=S['pos_'+k];const x=m?m[0]:d[0],z=m?m[1]:d[1];return new THREE.Vector3(x,(onDesk(x,z)?deskTop:0)+(k==='case'?.3:0),z)}
function onDesk(x,z){if(!S.desk)return false;const w=P[S.desk.id].w;return Math.abs(x)<=w/2&&z>=-14.6&&z<=-5.8}
