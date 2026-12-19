// ---- BETA 3 procedural textures: wood, plaster, fabric, leather, carbon, posters, soft shadows ----
function rep(t,x,y){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t}
// light wood planks. Colour comes from the material tint, so the texture stays pale and only carries grain and seams.
function plankTex(){return cached('plank',()=>{const t=canvasTex(1024,1024,(g,W,H)=>{const r=rnd(21),n=7,pw=W/n;
 for(let i=0;i<n;i++){const off=r()*H;for(let seg=0;seg<2;seg++){const y0=(seg*H/2+off)%H;const v=196+Math.floor(r()*44);
  g.fillStyle=`rgb(${v},${v-10},${v-22})`;g.fillRect(i*pw,y0,pw,H/2);if(y0+H/2>H){g.fillRect(i*pw,y0-H,pw,H/2)}
  g.fillStyle='rgba(30,18,8,.55)';g.fillRect(i*pw,y0,pw,2)}
  for(let j=0;j<120;j++){const x=i*pw+r()*pw,y=r()*H,l=60+r()*300,a=.03+r()*.1,w=.5+r()*1.4;g.strokeStyle=`rgba(60,36,16,${a})`;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+(r()-.5)*5,y+l*.3,x+(r()-.5)*5,y+l*.6,x+(r()-.5)*4,y+l);g.stroke()}
  for(let k=0;k<(r()<.5?1:0);k++){const x=i*pw+pw*(.25+r()*.5),y=r()*H;for(let q=5;q>0;q--){g.strokeStyle=`rgba(50,28,10,${.12+q*.03})`;g.lineWidth=1.2;g.beginPath();g.ellipse(x,y,q*3.2,q*8,0,0,6.3);g.stroke()}}
  g.fillStyle='rgba(20,10,4,.7)';g.fillRect(i*pw,0,2,H)}},true);return rep(t,64/9,50/9)})}
// bumpy grey version for the same planks
function plankBump(){return cached('plankbump',()=>{const t=canvasTex(512,512,(g,W,H)=>{const r=rnd(5),n=7,pw=W/n;g.fillStyle='#909090';g.fillRect(0,0,W,H);
 for(let i=0;i<n;i++){for(let j=0;j<140;j++){const x=i*pw+r()*pw,y=r()*H,l=40+r()*200,v=90+Math.floor(r()*110);g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*3,y+l);g.stroke()}
  g.fillStyle='#202020';g.fillRect(i*pw,0,2.5,H);g.fillRect(i*pw,(r()*H)|0,pw,2)}},false);return rep(t,64/9,50/9)})}
function plasterTex(){return cached('plaster',()=>{const t=canvasTex(512,512,(g,W,H)=>{const r=rnd(3);g.fillStyle='#ececec';g.fillRect(0,0,W,H);
 for(let i=0;i<5000;i++){const v=200+Math.floor(r()*55);g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(r()*W,r()*H,1+r()*3,1+r()*3)}
 for(let i=0;i<40;i++){const x=r()*W,y=r()*H,rad=20+r()*70,gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2)}});return rep(t,8,6)})}
function plasterBump(){return cached('plasterbump',()=>{const t=canvasTex(256,256,(g,W,H)=>{const r=rnd(9);g.fillStyle='#808080';g.fillRect(0,0,W,H);for(let i=0;i<3000;i++){const v=90+Math.floor(r()*80);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)}},false);return rep(t,8,6)})}
function fabricTex(){return cached('fabric',()=>{const t=canvasTex(128,128,(g,W,H)=>{g.fillStyle='#b0b0b0';g.fillRect(0,0,W,H);for(let i=0;i<W;i+=3){g.fillStyle='rgba(255,255,255,.28)';g.fillRect(i,0,1.4,H);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,i,W,1.4)}
 const r=rnd(4);for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${r()*.12})`;g.fillRect(r()*W,r()*H,1,1)}});return rep(t,6,6)})}
function leatherTex(){return cached('leather',()=>{const t=canvasTex(256,256,(g,W,H)=>{const r=rnd(8);g.fillStyle='#8a8a8a';g.fillRect(0,0,W,H);for(let i=0;i<900;i++){const x=r()*W,y=r()*H,s=4+r()*5;g.strokeStyle=`rgba(0,0,0,${.15+r()*.2})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y+(r()-.5)*s);g.lineTo(x+s*.6,y+s);g.stroke()}},false);return rep(t,3,3)})}
function carbonTex(){return cached('carbon',()=>{const t=canvasTex(128,128,(g,W,H)=>{const n=16;for(let y=0;y<H/n;y++)for(let x=0;x<W/n;x++){const a=(x+y)%2;const gr=g.createLinearGradient(x*n,y*n,x*n+(a?n:0),y*n+(a?0:n));gr.addColorStop(0,'#2a2a2e');gr.addColorStop(.5,'#6a6a72');gr.addColorStop(1,'#2a2a2e');g.fillStyle=gr;g.fillRect(x*n,y*n,n-1,n-1)}});return rep(t,6,3)})}
function laminateTex(){return cached('laminate',()=>{const t=canvasTex(512,512,(g,W,H)=>{const r=rnd(12);g.fillStyle='#f2f2f2';g.fillRect(0,0,W,H);for(let i=0;i<3500;i++){const v=225+Math.floor(r()*30);g.fillStyle=`rgba(${v},${v},${v},.7)`;g.fillRect(r()*W,r()*H,1+r()*2,1)}for(let i=0;i<60;i++){g.strokeStyle='rgba(0,0,0,.025)';g.beginPath();const y=r()*H;g.moveTo(0,y);g.lineTo(W,y+(r()-.5)*6);g.stroke()}});return rep(t,1/6,1/6)})}
function deskWoodTex(){return cached('deskwood',()=>{const t=canvasTex(1024,512,(g,W,H)=>{const r=rnd(33);g.fillStyle='#e6e0d8';g.fillRect(0,0,W,H);
 for(let i=0;i<260;i++){const y=r()*H,a=.03+r()*.09;g.strokeStyle=`rgba(70,40,18,${a})`;g.lineWidth=.6+r()*1.8;g.beginPath();g.moveTo(0,y);for(let x=0;x<=W;x+=64)g.lineTo(x,y+Math.sin(x*.01+i)*3+(r()-.5)*1.2);g.stroke()}
 for(let k=0;k<4;k++){const x=r()*W,y=r()*H;for(let q=6;q>0;q--){g.strokeStyle=`rgba(60,32,12,${.08+q*.025})`;g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,q*14,q*3.4,0,0,6.3);g.stroke()}}},true);return rep(t,1/16,1/9)})}
// hex mesh holes (alpha map) for the front of airflow cases
function perfTex(){return cached('perf',()=>{const t=canvasTex(512,512,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#000';const s=22;for(let row=0;row<H/(s*.87)+1;row++)for(let c=0;c<W/s+1;c++){const x=c*s+(row%2?s/2:0),y=row*s*.87;g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;g.lineTo(x+Math.cos(a)*s*.38,y+Math.sin(a)*s*.38)}g.closePath();g.fill()}},false);return rep(t,1,1)})}
// round soft blob: contact shadows and light halos
function blobTex(){return cached('blob',()=>canvasTex(128,128,(g,W,H)=>{const gr=g.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}))}
const blobMats={};
function contact(p,w,d,x,z,y=.03,op=.38){const k='c'+op;const m=blobMats[k]||(blobMats[k]=(()=>{const q=new THREE.MeshBasicMaterial({map:blobTex(),color:0x000000,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});q.userData.shared=true;return q})());
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.renderOrder=1;o.userData.blob=true;p.add(o);return o}
// additive light halo that follows rgb colours
function halo(p,size,color,x,y,z,op=.5,reg=true){const m=new THREE.SpriteMaterial({map:blobTex(),color:C(color),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});m.userData.base=color;m.userData.halo=op;if(reg)rgbs.push(m);
 const s=new THREE.Sprite(m);s.scale.set(size,size,1);s.position.set(x,y,z);s.raycast=()=>{};p.add(s);return s}
function posterTex(i){return cached('poster'+i,()=>canvasTex(256,340,(g,W,H)=>{const r=rnd(50+i);
 if(i===0){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ff6a3d');gr.addColorStop(.55,'#ffb347');gr.addColorStop(1,'#2a1a4a');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffe9b0';g.beginPath();g.arc(W/2,H*.42,46,0,6.3);g.fill();
  [['#3b2562',.58],['#2a1a4a',.68],['#150d2b',.8]].forEach((a,k)=>{g.fillStyle=a[0];g.beginPath();g.moveTo(0,H);let y=H*a[1];g.lineTo(0,y);for(let x=0;x<=W;x+=16){y=H*a[1]-Math.abs(Math.sin(x*.03+k*2))*34-r()*8;g.lineTo(x,y)}g.lineTo(W,H);g.fill()});g.fillStyle='#fff';g.font='700 22px sans-serif';g.textAlign='center';g.fillText('SUMMIT',W/2,36)}
 else if(i===1){g.fillStyle='#0d1b2a';g.fillRect(0,0,W,H);g.strokeStyle='#31bdf5';g.lineWidth=2;for(let k=0;k<26;k++){let x=r()*W,y=r()*H;g.beginPath();g.moveTo(x,y);for(let q=0;q<5;q++){if(r()<.5)x+=(r()-.5)*120;else y+=(r()-.5)*120;g.lineTo(x,y)}g.stroke();g.fillStyle='#ffc21a';g.fillRect(x-3,y-3,6,6)}
  g.fillStyle='#e8ecf5';g.fillRect(W/2-34,H/2-34,68,68);g.fillStyle='#0d1b2a';g.font='700 18px monospace';g.textAlign='center';g.fillText('CPU',W/2,H/2+6);g.fillStyle='#31bdf5';g.font='700 20px sans-serif';g.fillText('OVERCLOCK',W/2,H-24)}
 else{g.fillStyle='#f4efe6';g.fillRect(0,0,W,H);const cols=['#e5383b','#ffc21a','#2563eb','#18b45a','#14161c'];for(let k=0;k<9;k++){g.fillStyle=cols[k%5];const x=r()*W*.8,y=r()*H*.7,s=30+r()*80;if(k%3===0){g.beginPath();g.arc(x+s/2,y+s/2,s/2,0,6.3);g.fill()}else if(k%3===1)g.fillRect(x,y,s,s*.6);else{g.beginPath();g.moveTo(x,y+s);g.lineTo(x+s/2,y);g.lineTo(x+s,y+s);g.fill()}}
  g.fillStyle='#14161c';g.font='700 26px sans-serif';g.textAlign='left';g.fillText('GEOMETRY',16,H-40);g.font='400 14px sans-serif';g.fillText('No. 04 — exhibition',16,H-18)}
}))}
function rugTex(){return cached('rug',()=>canvasTex(512,512,(g,W,H)=>{g.fillStyle='#d8d4e8';g.fillRect(0,0,W,H);g.strokeStyle='#5b4bd6';g.lineWidth=18;g.strokeRect(24,24,W-48,H-48);g.lineWidth=4;g.strokeRect(58,58,W-116,H-116);
 g.fillStyle='#5b4bd6';for(let k=0;k<6;k++)for(let j=0;j<6;j++){const x=96+k*64,y=96+j*64;g.beginPath();g.moveTo(x,y-22);g.lineTo(x+22,y);g.lineTo(x,y+22);g.lineTo(x-22,y);g.closePath();(k+j)%2?g.fill():g.stroke()}
 const r=rnd(2);for(let i=0;i<5000;i++){g.fillStyle=`rgba(0,0,0,${r()*.1})`;g.fillRect(r()*W,r()*H,1.5,1.5)}}))}
function windowView(night){return cached('win'+night,()=>canvasTex(512,400,(g,W,H)=>{const r=rnd(77);const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,night?'#070b2a':'#4aa8ff');gr.addColorStop(.7,night?'#2c2160':'#bfe3ff');gr.addColorStop(1,night?'#5a3a7a':'#ffe2b8');g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(night){for(let i=0;i<90;i++){g.fillStyle=`rgba(255,255,255,${.3+r()*.7})`;g.fillRect(r()*W,r()*H*.6,1.5,1.5)}g.fillStyle='#fff6d0';g.beginPath();g.arc(390,80,26,0,6.3);g.fill();g.fillStyle='#0a0b22';g.beginPath();g.arc(402,74,24,0,6.3);g.fill()}
 else{for(let i=0;i<7;i++){const x=r()*W,y=40+r()*120;g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<5;k++){g.beginPath();g.arc(x+k*22,y+(k%2)*8,18+r()*8,0,6.3);g.fill()}}}
 let x=0;while(x<W){const w=24+r()*46,h=60+r()*150;g.fillStyle=night?'#0b0c24':'#8aa0c0';g.fillRect(x,H-h,w,h);if(night){for(let wy=H-h+8;wy<H-8;wy+=14)for(let wx=x+5;wx<x+w-6;wx+=10){if(r()<.45){g.fillStyle=r()<.5?'#ffd27a':'#9bd0ff';g.fillRect(wx,wy,5,7)}}}x+=w}}))}
