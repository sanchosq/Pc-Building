const $=s=>document.querySelector(s);
const canvas=$('#c');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true})}catch(e){$('#app').innerHTML='<p style="padding:24px">This game needs WebGL (3D graphics). Try a recent desktop browser.</p>';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#0e1430');
const camera=new THREE.PerspectiveCamera(42,1,.1,300);
scene.add(new THREE.HemisphereLight(0xffffff,0x404060,.72));
const sun=new THREE.DirectionalLight(0xfff1dd,.65);sun.position.set(10,30,22);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,far:90});sun.shadow.bias=-.0006;scene.add(sun);
const fill=new THREE.PointLight(0x88bbff,.35,50);fill.position.set(-12,14,8);scene.add(fill);
let world=new THREE.Group();scene.add(world);
// camera rig
const cam={t:new THREE.Vector3(0,8,-8),r:38,th:0,ph:1.15};let goal=null;
function placeCam(){camera.position.set(cam.t.x+cam.r*Math.sin(cam.ph)*Math.sin(cam.th),cam.t.y+cam.r*Math.cos(cam.ph),cam.t.z+cam.r*Math.sin(cam.ph)*Math.cos(cam.th));camera.lookAt(cam.t)}
function view(name){const c=posOf('case'),m=posOf('monitor');const v={room:[0,8,-7,42,0,1.15],desk:[0,9,-9,23,0,1.05],build:[c.x,c.y+2.5,c.z,11,0,1.45],back:[c.x-2.5,c.y+2.5,c.z,9,-1.5,1.45],monitor:[m.x,m.y+1.5,m.z,11,2.75,1.3]}[name];goal={t:new THREE.Vector3(v[0],v[1],v[2]),r:v[3]*(innerWidth<innerHeight?1.45:1),th:v[4],ph:v[5]}}
// helpers
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.2},o));
const glow=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o));
function mesh(g,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(!m.transparent){o.castShadow=o.receiveShadow=true}parent.add(o);return o}
function box(p,w,h,d,c,x,y,z,o){return mesh(new THREE.BoxGeometry(w,h,d),c&&c.isMaterial?c:mat(c,o),p,x,y,z)}
function cyl(p,r,h,c,x,y,z,axis,seg=24){const m=mesh(new THREE.CylinderGeometry(r,r,h,seg),c&&c.isMaterial?c:mat(c),p,x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m}
function group(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
const spinners=[],rgbs=[];
function rgbMat(base){const m=glow(S.rgb==='off'?'#333844':base);m.userData.base=base;rgbs.push(m);return m}
function fanMesh(p,r,color,x,y,z,axis,ring){const g=group(p,x,y,z);if(axis==='x')g.rotation.y=Math.PI/2;if(axis==='y')g.rotation.x=-Math.PI/2;
 const fr=mat('#1a1d27');[[0,r,2*r,.1],[0,-r,2*r,.1]].forEach(a=>box(g,a[2],a[3],.2,fr,0,a[1],0));box(g,.1,2*r,.2,fr,-r,0,0);box(g,.1,2*r,.2,fr,r,0,0);
 mesh(new THREE.TorusGeometry(r*.92,.035,8,36),rgbMat(ring||color),g,0,0,.1);
 const s=group(g);const bm=mat(color,{roughness:.35,transparent:true,opacity:.92});for(let i=0;i<7;i++){const a=group(s);a.rotation.z=i*Math.PI*2/7;const b=box(a,r*.62,r*.34,.03,bm,r*.5,0,0);b.rotation.x=.5}
 cyl(s,r*.24,.14,color,0,0,0,'z');spinners.push(s);return g}
function act(o,fn,tip){o.userData.fn=fn;o.userData.tip=tip;return o}
function ghost(p,w,h,d,x,y,z,fn,tip,col='#3ee6a8'){const m=box(p,w,h,d,glow(col,{transparent:true,opacity:.34,depthTest:false}),x,y,z);m.renderOrder=5;const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:col,depthTest:false}));m.add(e);return act(m,fn,tip)}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)}
function label(p,text,w,h,x,y,z,fg='#fff',bg=null){const t=canvasTex(256,Math.round(256*h/w),(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=fg;let f=H*.6;do{g.font=`700 ${f}px sans-serif`;f-=2}while(g.measureText(text).width>W*.94&&f>8);g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)});return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true}),p,x,y,z)}
function posOf(k){const d=DEF[k],m=S['pos_'+k];const x=m?m[0]:d[0],z=m?m[1]:d[1];return new THREE.Vector3(x,onDesk(x,z)?deskTop:0,z)}
function onDesk(x,z){if(!S.desk)return false;const w=P[S.desk.id].w;return Math.abs(x)<=w/2&&z>=-14.6&&z<=-5.8}
