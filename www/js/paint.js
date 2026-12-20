// ---- BETA 3: paint shop. Brush, spray, fill and eraser work on any hardware piece. ----
// Every painted mesh gets its own canvas texture (6 tiles, one per box side), stored in S.paint[key] as a small image.
const PT={tool:'brush',color:'#e5383b',size:.25,op:.9,soft:.5,confirm:false};
const PAINT_TOOLS=[['brush','Brush'],['spray','Spray can'],['eraser','Eraser'],['fill','Fill piece'],['fillall','Fill all same-colour pieces'],['pick','Colour picker'],['look','Look around']];
const paintEnts=new Map(),PAINT_CAP=1600000;let painting=null,paintUndo=[];
const isPaintMode=()=>side==='paint'&&PT.tool!=='look';
const paintStore=()=>S.paint||(S.paint={});
const paintSize=()=>Object.values(paintStore()).reduce((a,s)=>a+s.length,0);
const AXES=[['z','y'],['x','z'],['x','y']];

function paintable(o){
 if(!o||!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position||!o.visible)return false;
 const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return false;
 if(m.transparent||m.alphaTest>0||m.alphaMap||m.depthTest===false)return false;
 if(o.userData.screw||o===screenMesh)return false;
 for(let p=o;p;p=p.parent){if(p===cableG||spinners.includes(p))return false;if(p===world)return true}
 return false}
function rootOf(o){let p=o;while(p.parent&&p.parent!==world)p=p.parent;return p}
// a key that is the same after every rebuild: device name + shape + where the piece sits inside its device
function pkey(o){
 const r=rootOf(o);let nm='w';for(const k in devG)if(devG[k]===r)nm=k;
 o.updateWorldMatrix(true,false);const e=new THREE.Matrix4();
 if(nm==='w')e.copy(o.matrixWorld);else{r.updateWorldMatrix(true,false);e.copy(r.matrixWorld).invert().multiply(o.matrixWorld)}
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const s=new THREE.Vector3();o.geometry.boundingBox.getSize(s);const a=e.elements;
 return nm+'|'+o.geometry.type[0]+[s.x,s.y,s.z].map(v=>Math.round(v*40)).join('.')+'|'+[a[12],a[13],a[14],a[0],a[5],a[10],a[1],a[4]].map(v=>Math.round(v*40)).join('.')}
// new UVs: every triangle goes into the tile of the side it faces, so painting one side never shows up on the other
function uvConvert(o){
 const g0=o.geometry,g=g0.index?g0.toNonIndexed():g0.clone(),pos=g.attributes.position;g.computeBoundingBox();
 const bb=g.boundingBox,sz=bb.getSize(new THREE.Vector3()),sc=o.scale;
 const ext=[[sz.z*Math.abs(sc.z),sz.y*Math.abs(sc.y)],[sz.x*Math.abs(sc.x),sz.z*Math.abs(sc.z)],[sz.x*Math.abs(sc.x),sz.y*Math.abs(sc.y)]].map(a=>[Math.max(a[0],.001),Math.max(a[1],.001)]);
 const uv=new Float32Array(pos.count*2),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),n=new THREE.Vector3(),P3=[A,B,C];
 for(let i=0;i+2<pos.count;i+=3){A.fromBufferAttribute(pos,i);B.fromBufferAttribute(pos,i+1);C.fromBufferAttribute(pos,i+2);
  n.subVectors(B,A).cross(C.clone().sub(A));const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
  const axis=ax>=ay&&ax>=az?0:ay>=az?1:2,neg=n.getComponent(axis)<0?1:0,tile=axis*2+neg,col=tile%3,row=(tile/3)|0,[ka,kb]=AXES[axis];
  for(let j=0;j<3;j++){const p=P3[j];const u=(p[ka]-bb.min[ka])/(sz[ka]||1),v=(p[kb]-bb.min[kb])/(sz[kb]||1);
   uv[(i+j)*2]=(col+.02+.96*u)/3;uv[(i+j)*2+1]=(row+.02+.96*v)/2}}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.userData={ext};o.geometry=g}
function loadEnt(ent,url){ent.src=url;const im=new Image();im.onload=()=>{if(ent.src!==url)return;ent.ctx.drawImage(im,0,0);ent.tex.needsUpdate=true};im.src=url}
function ensurePaint(o){
 if(o.userData.pent)return o.userData.pent;
 const key=o.userData.pk||(o.userData.pk=pkey(o)),orig=o.material,store=paintStore();let ent=paintEnts.get(key);
 uvConvert(o);o.userData.pbase=orig;
 const ext=o.geometry.userData.ext,tw=Math.max(...ext.flat())>8?512:256;
 if(ent&&ent.tw!==tw){paintEnts.delete(key);ent=null}
 if(!ent){
  const cv=document.createElement('canvas');cv.width=tw*3;cv.height=tw*2;const ctx=cv.getContext('2d');
  const base='#'+orig.color.clone().convertLinearToSRGB().getHexString();
  ctx.fillStyle=base;ctx.fillRect(0,0,cv.width,cv.height);
  if(orig.map&&orig.map.image&&orig.map.image.width){try{ctx.globalCompositeOperation='multiply';for(let t=0;t<6;t++)ctx.drawImage(orig.map.image,(t%3)*tw,((t/3)|0)*tw,tw,tw);ctx.globalCompositeOperation='source-over'}catch(e){ctx.globalCompositeOperation='source-over'}}
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;tex.userData={shared:true};
  ent={key,cv,ctx,tex,base,tw,src:null,dirty:false};paintEnts.set(key,ent);if(store[key])loadEnt(ent,store[key])}
 else if(store[key]&&ent.src!==store[key]&&!ent.dirty)loadEnt(ent,store[key]);
 const m=orig.clone();m.userData={};m.map=ent.tex;m.color.setRGB(1,1,1);m.bumpMap=m.normalMap=m.roughnessMap=m.metalnessMap=null;m.needsUpdate=true;
 o.material=m;o.userData.pent=ent;return ent}
function applyPaint(){
 const st=paintStore();for(const[k,e]of paintEnts)if(!st[k]&&!e.dirty)paintEnts.delete(k);
 if(!Object.keys(st).length)return;
 world.traverse(o=>{if(!paintable(o))return;const k=pkey(o);if(st[k]){o.userData.pk=k;ensurePaint(o)}})}
function persistEnt(ent){let u=ent.cv.toDataURL('image/webp',.85);if(u.indexOf('image/webp')<0)u=ent.cv.toDataURL('image/jpeg',.85);paintStore()[ent.key]=u;ent.src=u;ent.dirty=false}

// ---- drawing ----
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
function dab(ent,t,px,py,rx,ry,col,a,hard){
 const ctx=ent.ctx,tw=ent.tw;ctx.save();ctx.beginPath();ctx.rect((t%3)*tw,(1-((t/3)|0))*tw,tw,tw);ctx.clip();ctx.translate(px,py);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(col,a));g.addColorStop(Math.max(.02,Math.min(.98,hard)),rgba(col,a));g.addColorStop(1,rgba(col,0));
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
function snapEnt(ent){if(!painting.snaps[ent.key])painting.snaps[ent.key]=ent.ctx.getImageData(0,0,ent.cv.width,ent.cv.height);ent.dirty=true;painting.touched.add(ent)}
function paintHit(e){
 for(const h of hits(e)){const o=h.object;if(!o.isMesh||!o.visible)continue;const m=o.material;if(m&&(m.transparent||m.depthTest===false))continue;return paintable(o)?h:null}
 return null}
// returns {ent,t,px,py,rx,ry,o} for a hit, making the mesh paintable first when needed
function target(h){
 let o=h.object,uv=h.uv;
 if(!o.userData.pent){
  const key=o.userData.pk||pkey(o);
  if(!paintStore()[key]&&!paintEnts.has(key)&&paintSize()>PAINT_CAP){toast('Paint memory is full. Use Clear all paint, or undo, before painting new parts.',true);return null}
  ensurePaint(o);o.updateMatrixWorld(true);const h2=ray.intersectObject(o,false)[0];if(!h2||!h2.uv)return null;uv=h2.uv}
 if(!uv)return null;const ent=o.userData.pent,tw=ent.tw;
 const col=Math.min(2,Math.floor(uv.x*3)),row=Math.min(1,Math.floor(uv.y*2)),t=col+3*row,ext=o.geometry.userData.ext[t>>1];
 return{o,ent,t,px:uv.x*tw*3,py:(1-uv.y)*tw*2,rx:PT.size/ext[0]*tw*.96,ry:PT.size/ext[1]*tw*.96}}
function paintDown(e){
 if(!isPaintMode()||e.button===2||e.shiftKey)return false;
 const h=paintHit(e);if(!h)return false;
 painting={snaps:{},touched:new Set(),last:null,single:false};
 const tg=target(h);if(!tg){painting=null;return true}
 if(PT.tool==='pick'){const d=tg.ent.ctx.getImageData(Math.max(0,Math.min(tg.ent.cv.width-1,tg.px|0)),Math.max(0,Math.min(tg.ent.cv.height-1,tg.py|0)),1,1).data;PT.color='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');painting=null;PT.tool='brush';sfx('click');renderSide();return true}
 if(PT.tool==='fill'||PT.tool==='fillall'){painting.single=true;
  const fill=m=>{const en=m.userData.pent||(()=>{try{return ensurePaint(m)}catch(x){return null}})();if(!en)return;snapEnt(en);en.ctx.globalAlpha=1;en.ctx.fillStyle=PT.color;en.ctx.fillRect(0,0,en.cv.width,en.cv.height);en.tex.needsUpdate=true};
  if(PT.tool==='fill')fill(tg.o);
  else{const om=tg.o.userData.pbase||tg.o.material,r=rootOf(tg.o),list=[];r.traverse(m=>{if(paintable(m)&&(m.userData.pbase||m.material)===om)list.push(m)});list.slice(0,40).forEach(fill);if(list.length>40)toast('Painted 40 pieces. Click again for the rest.')}
  sfx('click');paintUp();return true}
 stroke(tg);return true}
function stroke(tg){
 const{ent,t,px,py,rx,ry}=tg,p=painting;snapEnt(ent);
 const col=PT.tool==='eraser'?ent.base:PT.color,a=PT.tool==='eraser'?1:PT.op,hard=PT.soft>.95?.97:1-PT.soft;
 if(PT.tool==='spray'){for(let i=0;i<14;i++){const an=Math.random()*6.283,d=Math.sqrt(Math.random())*1.3;dab(ent,t,px+Math.cos(an)*d*rx,py+Math.sin(an)*d*ry,rx*.14,ry*.14,col,a*.55,.3)}}
 else{const l=p.last;
  if(l&&l.ent===ent&&l.t===t){const dx=(px-l.px)/rx,dy=(py-l.py)/ry,n=Math.min(80,Math.ceil(Math.hypot(dx,dy)/.28));for(let i=1;i<=n;i++){const f=i/n;dab(ent,t,l.px+(px-l.px)*f,l.py+(py-l.py)*f,rx,ry,col,a*.6,hard)}}
  else dab(ent,t,px,py,rx,ry,col,a*.8,hard)}
 p.last={ent,t,px,py};ent.tex.needsUpdate=true}
function paintMove(e){
 if(!painting||painting.single)return;const h=paintHit(e);if(!h){painting.last=null;return}
 const tg=target(h);if(!tg){painting.last=null;return}stroke(tg)}
function paintUp(){
 if(!painting)return;const p=painting;painting=null;
 if(p.touched.size){p.touched.forEach(persistEnt);paintUndo.push(p.snaps);if(paintUndo.length>10)paintUndo.shift();save();if(side==='paint')renderSide()}}
function paintCancel(){if(painting)paintUp()}
function undoPaint(){
 const s=paintUndo.pop();if(!s)return toast('Nothing to undo.');
 for(const k in s){const ent=paintEnts.get(k);if(!ent)continue;ent.ctx.putImageData(s[k],0,0);ent.tex.needsUpdate=true;persistEnt(ent)}
 sfx('click');save();renderSide()}
function paintAction(a,arg){
 if(a==='tool'){PT.tool=arg;PT.confirm=false;canvas.style.cursor=arg==='look'?'grab':'crosshair';return renderSide()}
 if(a==='undo')return undoPaint();
 if(a==='clear'){if(!PT.confirm){PT.confirm=true;return renderSide()}PT.confirm=false;S.paint={};paintEnts.clear();paintUndo=[];sfx('unplug');toast('All paint removed.');return commit()}}
function paintHTML(){
 const n=Object.keys(paintStore()).length,used=Math.min(100,Math.round(paintSize()/PAINT_CAP*100));
 return`<p>Pick a tool and a colour, then drag over any part: case, motherboard, cooler, graphics card, power supply, drives, desk, monitor, keyboard, mouse and more. Choose <b>Look around</b> to turn the camera, or use two fingers or the right mouse button.</p>
 <h3>Tool</h3><div class="row">${PAINT_TOOLS.map(t=>`<button data-paint="tool" data-arg="${t[0]}" class="${PT.tool===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>
 <h3>Colour</h3>${swatches(PT.color,'paint')}
 <h3>Brush</h3>
 <div class="row"><label style="flex:1">Size<input type="range" min="1" max="40" value="${Math.round(PT.size*20)}" data-pt="size" style="width:100%"></label></div>
 <div class="row"><label style="flex:1">Strength<input type="range" min="5" max="100" value="${Math.round(PT.op*100)}" data-pt="op" style="width:100%"></label></div>
 <div class="row"><label style="flex:1">Soft edge<input type="range" min="0" max="100" value="${Math.round(PT.soft*100)}" data-pt="soft" style="width:100%"></label></div>
 <div class="row"><button data-paint="undo" ${paintUndo.length?'':'disabled'}>Undo</button><button data-paint="clear" class="${PT.confirm?'on':''}">${PT.confirm?'Really remove all paint?':'Clear all paint'}</button></div>
 <small>${n} painted piece${n===1?'':'s'} · paint memory ${used}% used. Paint is saved with your game. Spinning fan blades and glass cannot be painted.</small>`}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.pt;if(!k)return;const v=+e.target.value;PT[k]=k==='size'?v/20:v/100});
