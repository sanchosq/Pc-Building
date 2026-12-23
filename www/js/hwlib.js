// ---- BETA 4: hardware detail toolkit ----
// Bt merges many small shapes that share a material into one mesh, so hundreds of tiny parts cost only a few draw calls.
const UB=new THREE.BoxGeometry(1,1,1),UC={};
const _he=new THREE.Euler(),_hq=new THREE.Quaternion(),_hp=new THREE.Vector3(),_hs=new THREE.Vector3(),_hm4=new THREE.Matrix4();
function Bt(parent){this.p=parent;this.m=new Map()}
Bt.prototype.g=function(geo,mt,x,y,z,rx,ry,rz,sx,sy,sz){
 _he.set(rx||0,ry||0,rz||0);_hq.setFromEuler(_he);_hp.set(x||0,y||0,z||0);_hs.set(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz);_hm4.compose(_hp,_hq,_hs);
 const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(_hm4);
 let a=this.m.get(mt);if(!a)this.m.set(mt,a=[]);a.push(g);return this};
Bt.prototype.box=function(w,h,d,mt,x,y,z,rx,ry,rz){return this.g(UB,mt,x,y,z,rx,ry,rz,w,h,d)};
Bt.prototype.bbox=function(w,h,d,mt,x,y,z,rx,ry,rz){return this.g(rgeo(w,h,d),mt,x,y,z,rx,ry,rz)};
Bt.prototype.cyl=function(r,h,mt,x,y,z,axis,seg,rt){seg=seg||14;const k=seg;let c=UC[k];if(!c)c=UC[k]=new THREE.CylinderGeometry(1,1,1,k);
 return this.g(c,mt,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0,r,h,r)};
Bt.prototype.flush=function(fn,tip,shadow){const out=[];if(shadow===undefined)shadow=true;
 this.m.forEach((arr,mt)=>{let n=0;arr.forEach(g=>n+=g.attributes.position.count);if(!n)return;
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
  arr.forEach(g=>{const c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);o+=c;g.dispose()});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const me=new THREE.Mesh(bg,mt);if(!mt.transparent&&shadow){me.castShadow=me.receiveShadow=true}this.p.add(me);if(fn){me.userData.fn=fn;me.userData.tip=tip}out.push(me)});
 this.m.clear();return out};

const lumOf=h=>{h=String(h);return(parseInt(h.slice(1,3),16)*.3+parseInt(h.slice(3,5),16)*.59+parseInt(h.slice(5,7),16)*.11)/255};
// shared materials
const HM={
 steel:()=>mat('#b3b9c6',{metalness:.92,roughness:.34}),
 alu:()=>mat('#cfd3dc',{metalness:.9,roughness:.36,bumpMap:brushTex(),bumpScale:.04}),
 dark:()=>mat('#0d0e13',{metalness:.35,roughness:.5}),
 plastic:()=>mat('#171920',{metalness:0,roughness:.55}),
 black:()=>mat('#050608',{metalness:.1,roughness:.7}),
 gold:()=>mat('#d9b44a',{metalness:1,roughness:.26}),
 cream:()=>mat('#e9e4d4',{metalness:0,roughness:.55}),
 rubber:()=>mat('#0b0c10',{metalness:0,roughness:.96}),
 copper:()=>mat('#c97c4d',{metalness:1,roughness:.28}),
 nickel:()=>mat('#dcdee4',{metalness:1,roughness:.16}),
 chip:()=>mat('#0a0b0e',{metalness:.25,roughness:.38}),
 capTop:()=>mat('#aeb3bf',{metalness:.95,roughness:.3}),
 mirror:()=>mat('#e8ecf5',{metalness:1,roughness:.04})
};
// text/graphic stickers drawn on a canvas and cached by key
function decal(p,key,w,h,x,y,z,draw,o,rot){const t=cached('dct'+key,()=>{const px=Math.round(Math.max(64,Math.min(1024,w*200)));return canvasTex(px,Math.max(32,Math.round(px*h/w)),(g,W,H)=>draw(g,W,H))});
 const m=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.5,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,transparent:true},o||{}));m.userData.shared=false;
 const me=mesh(new THREE.PlaneGeometry(w,h),m,p,x,y,z);me.castShadow=false;me.receiveShadow=true;if(rot){me.rotation.set(rot[0]||0,rot[1]||0,rot[2]||0)}return me}
// fin / grille textures
function finTex(){return cached('fintex',()=>{const t=canvasTex(128,128,(g,W,H)=>{g.fillStyle='#8f95a3';g.fillRect(0,0,W,H);for(let i=0;i<W;i+=4){g.fillStyle='#d9dde6';g.fillRect(i,0,2,H);g.fillStyle='#3a3e4a';g.fillRect(i+2,0,1,H)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})}
function hexTex(){return cached('hextex',()=>{const t=canvasTex(256,256,(g,W,H)=>{g.fillStyle='#050609';g.fillRect(0,0,W,H);g.strokeStyle='#323645';g.lineWidth=3;const r=15;
  for(let row=0;row*r*1.5<H+r;row++)for(let c=0;c*r*1.732<W+r*2;c++){const cx=c*r*1.732+(row%2?r*.866:0),cy=row*r*1.5;g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;g.lineTo(cx+Math.cos(a)*r*.86,cy+Math.sin(a)*r*.86)}g.closePath();g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})}
function braidTex(){return cached('braid',()=>{const t=canvasTex(64,64,(g,W,H)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,W,H);g.strokeStyle='#6a6a6a';g.lineWidth=3;for(let i=-H;i<W+H;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i+H,H);g.stroke();g.beginPath();g.moveTo(i+H,0);g.lineTo(i,H);g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})}
// sweep a profile along a curve: used for sleeved cables, flat ribbons and tubes
function sweepGeo(curve,seg,prof,uvScale){const fr=curve.computeFrenetFrames(seg,false),n=prof.length,pos=[],uv=[],idx=[];
 const len=curve.getLength();for(let i=0;i<=seg;i++){const t=i/seg,p=curve.getPointAt(t),N=fr.normals[i],B=fr.binormals[i];for(let j=0;j<n;j++){const q=prof[j];pos.push(p.x+N.x*q[0]+B.x*q[1],p.y+N.y*q[0]+B.y*q[1],p.z+N.z*q[0]+B.z*q[1]);uv.push(t*len*(uvScale||10),j/n)}}
 for(let i=0;i<seg;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+(j+1)%n,d=(i+1)*n+j;idx.push(a,b,d,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
const roundProf=(w,h,n)=>{const o=[];n=n||14;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=6;o.push([Math.sign(c)*Math.pow(Math.abs(c),2/e)*w/2,Math.sign(s)*Math.pow(Math.abs(s),2/e)*h/2])}return o};
function sleeve(g,pts,color,thick,flat,fn,tip){const cur=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(a[0],a[1],a[2])));
 const geo=sweepGeo(cur,Math.max(16,Math.round(cur.getLength()*14)),flat?roundProf(flat,thick*.55,16):roundProf(thick,thick,14),flat?7:10);
 const m=mesh(geo,mat(color,{map:braidTex(),roughness:.82,metalness:0}),g);if(fn)act(m,fn,tip);return m}
