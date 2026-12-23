// ---- BETA 3: monitor, keyboard, mouse, router, wall socket ----
const ZV=new THREE.Vector3(0,0,1);
function buildMonitor(){
 const m=P[S.monitor.id],c=S.monitor.color,p=posOf('monitor'),g=group(world,p.x,p.y,p.z);devG.monitor=g;
 const w=m.w,wide=m.id==='v7',h=wide?w*.42:w*.57,cy=1.7+h/2,fn=()=>select('monitor');
 const shell=phys(c,{roughness:.48,metalness:.45,clearcoat:.35,clearcoatRoughness:.35,bumpMap:brushTex(),bumpScale:.04});
 const bez=phys('#090a0e',{roughness:.3,metalness:.2,clearcoat:1,clearcoatRoughness:.1});
 const metal=mat(mix(c,'#9aa0b0',.5),{metalness:.85,roughness:.3});
 // stand: oval foot, neck, hinge
 act(addSlab(g,2.9,1.9,.16,.8,metal,0,0,.15),fn,m.name);
 act(box(g,.46,cy-.9,.2,metal,0,(cy-.9)/2+.15,-.42),fn,m.name);
 cyl(g,.26,.4,metal,0,cy-.75,-.4,'x');
 box(g,.9,.14,.5,mat('#0b0c10',{roughness:.7,metalness:.2}),0,.08,.15);
 const N=wide?14:1,R=w*1.55,th=w/R;
 if(!wide){
  act(box(g,w,h,.1,bez,0,cy,.09),fn,m.name);
  act(box(g,w*.99,h*.99,.2,shell,0,cy,-.07),fn,m.name);
  box(g,w*.62,h*.6,.22,shell,0,cy-.05,-.28);
  for(let i=0;i<7;i++)box(g,w*.3,.03,.02,'#0b0c10',0,cy+h*.18-i*.07,-.4);
 }else{
  for(let i=0;i<N;i++){const f=-th/2+(i+.5)/N*th,sw=w/N*1.04,sx=Math.sin(f),sz=Math.cos(f);
   const a=box(g,sw,h,.1,bez,R*sx,cy,R-R*sz+.09);a.rotation.y=-f;
   const b=box(g,sw,h*.99,.2,shell,(R+.16)*sx,cy,R-(R+.16)*sz+.01);b.rotation.y=-f;act(b,fn,m.name)}
  box(g,w*.45,h*.6,.22,shell,0,cy-.05,-.32)}
 // screen
 const sw=w-.26,sh=h-.26,tex=canvasTex(1024,Math.round(1024*(sh/sw)),drawScreen);
 const smat=new THREE.MeshPhysicalMaterial({color:0x020203,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:1.15,roughness:.1,metalness:0,clearcoat:1,clearcoatRoughness:.03});
 if(!wide)screenMesh=mesh(new THREE.PlaneGeometry(sw,sh),smat,g,0,cy,.15);
 else{const ang=sw/R,geo=new THREE.CylinderGeometry(R,R,sh,48,1,true,Math.PI-ang/2,ang),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));smat.side=THREE.BackSide;screenMesh=mesh(geo,smat,g,0,cy,R+.145)}
 screenMesh.castShadow=false;act(screenMesh,openScreen,'Look at the screen');
 screenLight.position.set(p.x,p.y+cy,p.z+4);screenLight.intensity=S.power&&hasSignal()?1.1:0;
 // little details: power led, buttons, badge
 box(g,.14,.035,.02,glow(S.power?'#3ee6a8':'#ffbc2e'),w/2-.5,cy-h/2+.07,.15);
 [0,1,2].forEach(i=>box(g,.1,.03,.04,'#1a1c24',w/2-1.1-i*.18,cy-h/2-.01,-.02));
 label(g,m.name.split(' ')[0].toUpperCase(),.8,.12,0,cy-h/2+.07,.15,'#5b6072');
 // rear ports on a recessed panel
 const py=cy-h/2+.34,ids=m.ports.concat('ac'),xs=[-1.45,-1.0,-.6,.6,1.0,1.45];
 box(g,3.6,.55,.1,'#07080b',0,py,-.19);
 ids.forEach((t,i)=>port('mon:'+t,t,g,t==='ac'?xs[5]:xs[i],py,-.21,0,0,-1,'Monitor '+(t==='ac'?'power':t.toUpperCase())));
 contact(g,3.6,2.3,0,.1,.03,.4);
 halo(g,w*1.6,S.power&&hasSignal()?'#5f86ff':'#000000',0,cy,.6,S.power&&hasSignal()?.14:0,false);
}
// ---- keyboard ----
function kbLayout(kind){
 const K=[],add=(x,y,w,l)=>K.push([x,y,w,l||'']),full=kind!=='60',y0=full?1.25:0;let x;
 '`1234567890-='.split('').forEach((l,i)=>add(i,y0,1,l));add(13,y0,2,'⌫');
 add(0,y0+1,1.5,'Tab');'QWERTYUIOP[]'.split('').forEach((l,i)=>add(1.5+i,y0+1,1,l));add(13.5,y0+1,1.5,'\\');
 add(0,y0+2,1.75,'Caps');"ASDFGHJKL;'".split('').forEach((l,i)=>add(1.75+i,y0+2,1,l));add(12.75,y0+2,2.25,'Enter');
 add(0,y0+3,2.25,'Shift');'ZXCVBNM,./'.split('').forEach((l,i)=>add(2.25+i,y0+3,1,l));add(12.25,y0+3,2.75,'Shift');
 add(0,y0+4,1.25,'Ctrl');add(1.25,y0+4,1.25,'Win');add(2.5,y0+4,1.25,'Alt');add(3.75,y0+4,6.25,'');add(10,y0+4,1.25,'Alt');add(11.25,y0+4,1.25,'Fn');add(12.5,y0+4,1.25,'Menu');add(13.75,y0+4,1.25,'Ctrl');
 let total=15;
 if(full){add(0,0,1,'Esc');for(let i=0;i<12;i++)add(2+i+Math.floor(i/4)*.5,0,1,'F'+(i+1))}
 if(kind==='75'){add(15.25,y0,1,'Del');add(15.25,y0+1,1,'PgUp');add(15.25,y0+2,1,'PgDn');add(15.25,y0+3,1,'↑');add(15.25,y0+4,1,'→');total=16.25}
 if(kind==='tkl'||kind==='full'){['Prt','Scr','Pau'].forEach((l,i)=>add(15.5+i,0,1,l));['Ins','Home','PgUp'].forEach((l,i)=>add(15.5+i,y0,1,l));['Del','End','PgDn'].forEach((l,i)=>add(15.5+i,y0+1,1,l));add(16.5,y0+3,1,'↑');add(15.5,y0+4,1,'←');add(16.5,y0+4,1,'↓');add(17.5,y0+4,1,'→');total=18.5}
 if(kind==='full'){const nx=19.25;['Num','/','*','-'].forEach((l,i)=>add(nx+i,y0,1,l));['7','8','9'].forEach((l,i)=>add(nx+i,y0+1,1,l));add(nx+3,y0+1,1,'+');['4','5','6'].forEach((l,i)=>add(nx+i,y0+2,1,l));['1','2','3'].forEach((l,i)=>add(nx+i,y0+3,1,l));add(nx+3,y0+3,1,'⏎');add(nx,y0+4,2,'0');add(nx+2,y0+4,1,'.');total=23.25}
 return{K,total,rows:y0+5}}
const KBKIND={kb1:'full',kb2:'tkl',kb3:'full',kb4:'75',kb5:'full',kb6:'60'};
function keycapGeo(){let g=gcache.get('keycap');if(g)return g;g=new THREE.BoxGeometry(1,1,1,6,3,6);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=y+.5;x*=1-.17*t;z*=1-.24*t;const cx=Math.abs(x)*2,cz=Math.abs(z)*2,k=Math.pow(cx*cz,2)*.1;x*=1-k;z*=1-k;if(y>.45){const r=Math.min(1,(cx*cx+cz*cz)/2);y-=.1*(1-r)+.06*r*r}p.setXYZ(i,x,y,z)}
 g.computeVertexNormals();g.userData.shared=true;gcache.set('keycap',g);return g}
function buildKeyboard(){
 const k=P[S.keyboard.id],c=S.keyboard.color,p=posOf('keyboard'),g=group(world,p.x,p.y,p.z);devG.keyboard=g;
 const L=kbLayout(KBKIND[k.id]||'tkl'),w=k.w,u=(w-.34)/L.total,dep=L.rows*u+.34,light=c==='#ffffff'||c==='#d9b08c'||c==='#ff8fa3'||c==='#e8eefc';
 const t=group(g,0,.02,0);t.rotation.x=.09;
 const body=phys(c,{roughness:.45,metalness:.3,clearcoat:.5,clearcoatRoughness:.3});act(addSlab(t,w+.02,dep,.2,.14,body,0,0,0),()=>select('keyboard'),k.name);
 addSlab(t,w-.1,dep-.1,.06,.1,mat(shade(c,.45),{roughness:.7,metalness:.2}),0,.16,0);
 const km=light?'#8d93a5':'#e8ecf5',km2=light?c:shade(c,1.25);
 const cap=keycapGeo();
 const inst=new THREE.InstancedMesh(cap,mat('#ffffff',{roughness:.5,metalness:.05}),L.K.length),o=new THREE.Object3D();
 const x0=-w/2+.17,z0=-dep/2+.17;
 L.K.forEach((q,i)=>{const kw=q[2]*u-.03,kd=u-.03,mod=q[3].length>1||q[2]>1.2;o.position.set(x0+(q[0]+q[2]/2)*u,.2+.09,z0+(q[1]+.5)*u);o.scale.set(kw,.17,kd);o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,C(q[3]==='Esc'?'#ff7a1a':mod?km2:km))});
 inst.castShadow=inst.receiveShadow=true;inst.userData.fn=()=>select('keyboard');inst.userData.tip=k.name;t.add(inst);
 const lt=cached('kb'+k.id+light,()=>canvasTex(1024,Math.round(1024*dep/w),(cg,W,H)=>{cg.clearRect(0,0,W,H);cg.fillStyle=light?'#2c3140':'#10131a';cg.textAlign='center';cg.textBaseline='middle';const ppu=W/w;L.K.forEach(q=>{const l=q[3];if(!l)return;cg.font=`700 ${Math.round(u*ppu*(l.length>2?.28:.42))}px sans-serif`;cg.fillText(l,(x0+w/2+(q[0]+q[2]/2)*u)*ppu,(z0+dep/2+(q[1]+.5)*u)*ppu)})}));
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(w,dep),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));lg.rotation.x=-Math.PI/2;lg.position.y=.2+.09+.085+.004;lg.raycast=()=>{};t.add(lg);
 box(t,w-.06,.02,dep-.06,mat('#8d93a5',{metalness:.9,roughness:.35}),0,.19,0);[-1,1].forEach(s=>box(t,.5,.06,.22,'#0b0c10',s*(w/2-.7),-.02,-dep/2+.3));box(t,.2,.07,.04,'#0b0c10',0,.14,-dep/2-.01);
 box(t,w-.2,.03,.03,rgbMat('#7b3ff2'),0,.04,dep/2);box(t,.03,.03,dep-.2,rgbMat('#7b3ff2'),-w/2,.04,0);box(t,.03,.03,dep-.2,rgbMat('#7b3ff2'),w/2,.04,0);
 halo(g,w*1.3,'#7b3ff2',0,.05,0,.18);
 port('kb:lead','lead',g,0,.2,-dep/2-.02,0,0,-1,'Keyboard cable');
 contact(g,w+.8,dep+.8,0,0,.03,.4);
}
// ---- mouse ----
function mouseGeo(s){
 const key='mouse'+s;let g=gcache.get(key);if(g)return g;g=new THREE.SphereGeometry(1,44,32);const pa=g.attributes.position,uv=g.attributes.uv;
 const HW=.36*s,HL=.62*s,HH=.44*s;
 for(let i=0;i<pa.count;i++){let x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);const zz=z*.5+.5;
  const top=y>0?y:y*.1;const hump=.62+.55*zz*zz+.2*zz;               // higher at the back, low at the front
  const wid=.74+.26*Math.sin(Math.min(1,zz*1.15+.1)*Math.PI*.5);
  const vx=x*HW*wid*(1-.1*Math.max(0,-y)),vy=Math.max(0,top)*HH*hump,vz=z*HL;
  uv.setXY(i,vx/(2*HW)+.5,vz/(2*HL)+.5);pa.setXYZ(i,vx,vy,vz)}
 g.computeVertexNormals();g.userData.shared=true;gcache.set(key,g);return g}
function mouseTop(s,z){const zz=z/(.62*s)*.5+.5,hump=.62+.55*zz*zz+.2*zz;return Math.sqrt(Math.max(0,1-(z/(.62*s))**2))*.44*s*hump}
function mouseTex(){return cached('mouse',()=>canvasTex(256,512,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.strokeStyle='rgba(10,10,14,.9)';g.lineWidth=4;g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H*.4);g.moveTo(W*.12,H*.4);g.lineTo(W*.88,H*.4);g.stroke();g.fillStyle='rgba(10,10,14,.9)';g.fillRect(W/2-9,H*.16,18,H*.14)}))}
function buildMouse(){
 const k=P[S.mouse.id],c=S.mouse.color,p=posOf('mouse'),g=group(world,p.x,p.y,p.z);devG.mouse=g;const s=k.s;
 const padc=k.id==='ms3'||k.id==='ms4'?'#10121a':'#1d2130';
 mesh(slab(3.1,2.7,.06,.5),mat(padc,{roughness:1,metalness:0,map:fabricTex(),bumpMap:fabricTex(),bumpScale:.3}),g,0,0,0);
 if(k.id==='ms3'||k.id==='ms4')mesh(slab(3.2,2.8,.04,.5),rgbMat('#e5383b'),g,0,-.01,0);
 const b=mesh(mouseGeo(s),phys(c,{roughness:.38,metalness:.05,clearcoat:.7,clearcoatRoughness:.25,map:mouseTex()}),g,0,.07,0);act(b,()=>select('mouse'),k.name);
 {const rub=mat('#0c0d11',{roughness:.95,metalness:0});[-1,1].forEach(sd=>{const gr=mesh(new THREE.SphereGeometry(1,18,12),rub,g,sd*.3*s,.07+.1*s,.1*s);gr.scale.set(.06*s,.1*s,.28*s)});[[-.3,-.5],[.3,-.5],[-.3,.4],[.3,.4]].forEach(a=>cyl(g,.07*s,.012,'#e8ecf5',a[0]*s,.064,a[1]*s,'y',12));box(g,.07*s,.02,.07*s,'#e8ecf5',0,.07+mouseTop(s,.12*s)+.004,.12*s);box(g,.012,.01,.5*s,'#050608',0,.07+mouseTop(s,-.3*s)+.002,-.33*s)}
 const wy=.07+mouseTop(s,-.25*s)+.01;
 const wh=cyl(g,.07*s,.09*s,'#14161c',0,wy,-.25*s,'x',18);act(wh,()=>select('mouse'),k.name);mesh(new THREE.TorusGeometry(.07*s,.012,6,18),rgbMat(S.rgb==='off'?'#333844':'#3ee6a8'),g,0,wy,-.25*s).rotation.y=Math.PI/2;
 if(k.id==='ms4'){for(let r=0;r<4;r++)for(let q=0;q<3;q++){const b2=box(g,.05,.055,.07,'#e8ecf5',-.3*s,.07+.2*s+r*.075,(q-1)*.1*s+.05);b2.rotation.z=.3}}
 if(k.id==='ms3'||k.id==='ms6'||k.id==='ms5'){box(g,.3*s,.01,.025,rgbMat('#7b3ff2'),0,.07+mouseTop(s,.45*s)-.02,.45*s)}
 const lz=-.62*s;port('mouse:lead','lead',g,0,.16*s,lz-.02,0,0,-1,'Mouse cable');
 contact(g,3.5,3.1,0,0,.03,.35);
}
// ---- router ----
function buildRouter(){
 const k=P[S.router.id],c=S.router.color,p=posOf('router'),g=group(world,p.x,p.y,p.z);devG.router=g;const fn=()=>select('router');
 const on=routerOn(),shell=phys(c,{roughness:.4,metalness:.2,clearcoat:.5,clearcoatRoughness:.3}),dark=mat('#0d0e13',{roughness:.6,metalness:.2}),bz=k.ant?-1.04:-1.0;
 const led=(x,y,z,col)=>box(g,.1,.05,.04,glow(col),x,y,z);
 if(k.ant===0){
  act(mesh(new THREE.CylinderGeometry(.95,1.15,2.2,40),shell,g,0,1.1,0),fn,k.name);
  mesh(new THREE.CylinderGeometry(.98,.98,.05,40),dark,g,0,2.2,0);for(let i=0;i<24;i++){const a=i/24*6.28;box(g,.07,.9,.04,'#0b0c10',Math.sin(a)*1.0,1.3,Math.cos(a)*1.0).rotation.y=a}
  mesh(new THREE.TorusGeometry(.95,.04,8,40),rgbMat(on?'#3ee6a8':'#333844'),g,0,.5,0).rotation.x=Math.PI/2;
  box(g,2.0,.95,.12,dark,0,.5,-.98);
 }else{
  act(addSlab(g,3.5,2.1,.62,.45,shell,0,.08,0),fn,k.name);
  mesh(rgeo(3.1,.04,1.7),dark,g,0,.7,0);for(let i=0;i<9;i++)box(g,2.7,.03,.07,'#07080b',0,.71,-.7+i*.17);
  for(let i=0;i<5;i++)led(-.7+i*.35,.32,1.06,on?(i===4&&!linked()?'#444a58':'#3ee6a8'):'#2a2d36');
  box(g,3.0,.02,.35,dark,0,.2,-1.02);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>cyl(g,.12,.08,'#0b0c10',a[0]*1.5,.04,a[1]*.85));
  const n=k.ant;for(let i=0;i<n;i++){const x=-1.5+i*3/Math.max(1,n-1),sp=(i-(n-1)/2)*.05;const piv=group(g,x,.62,-.8);piv.rotation.z=-sp*1.5;piv.rotation.x=-.08;
   cyl(piv,.13,.34,'#0d0e13',0,.1,0,'x',12);const rod=mesh(new THREE.CylinderGeometry(.065,.09,2.4,12),mat(shade(c,.55),{roughness:.4,metalness:.2}),piv,0,1.35,0);rod.castShadow=true;mesh(new THREE.SphereGeometry(.065,10,8),mat(shade(c,.55),{roughness:.4,metalness:.2}),piv,0,2.55,0)}
 }
 const pz=k.ant?-1.06:-1.06;
 port('rt:lan1','lan',g,-1.05,.34,pz,0,0,-1,'Router LAN 1');port('rt:lan2','lan',g,-.6,.34,pz,0,0,-1,'Router LAN 2');port('rt:wan','lan',g,-.15,.34,pz,0,0,-1,'Router WAN (to the wall)');port('rt:ac','ac',g,.8,.34,pz,0,0,-1,'Router power');
 label(g,'WAN',.34,.12,-.15,.55,pz-.02,'#ffc21a').rotation.y=Math.PI;
 if(on)halo(g,2.6,'#3ee6a8',0,.3,1.2,.14,false);
 contact(g,k.ant?4:3,k.ant?2.8:3,0,0,.03,.4);
}
// ---- wall socket (Schuko) ----
function buildSocket(s,i){
 const g=group(world);if(s.wall==='back')g.position.set(s.x,s.y,RZ0+.05);else{g.position.set(s.wall==='left'?-RX+.05:RX-.05,s.y,s.z);g.rotation.y=s.wall==='left'?Math.PI/2:-Math.PI/2}
 const pl=addSlab(g,2.3,1.3,.12,.3,mat(s.color,{roughness:.35,metalness:0}),0,0,0);pl.rotation.x=Math.PI/2;
 // slab() stands up along y, so lay it on the wall: rotate around x and shift so it sits flat
 act(pl,()=>select('socket',i),'Wall socket (click for options)');
 [[-1.0,.0],[1.0,.0]].forEach(a=>{cyl(g,.05,.04,'#9ea4b3',a[0],a[1],.16,'z',10)});
 [-.82,.82].forEach((x,j)=>port(`sock${s.id}:${j}`,'sock',g,x*.6,0,.16,0,0,1,'Wall socket'));
 label(g,'230 V',.5,.12,0,-.5,.14,'#7a8094');
}
