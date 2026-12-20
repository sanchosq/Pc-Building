let ports={},screwRefs=[],screenMesh=null,pickMode=null,selInv=null,cableTool=null,moveMode=false,socketMode=false,caseG=null;
function dispose(g){g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();if(o.material&&!(o.material.userData&&o.material.userData.shared)){const m=o.material;if(m.map&&!(m.map.userData&&m.map.userData.shared))m.map.dispose();if(m.emissiveMap&&!(m.emissiveMap.userData&&m.emissiveMap.userData.shared))m.emissiveMap.dispose();m.dispose()}})}
function rebuild(){
 scene.remove(world);dispose(world);world=new THREE.Group();scene.add(world);ports={};screwRefs=[];spinners.length=0;rgbs.length=0;screenMesh=null;caseG=null;
 buildRoom();if(S.desk)buildDesk();if(S.case)buildCase();if(S.monitor)buildMonitor();if(S.keyboard)buildKeyboard();if(S.mouse)buildMouse();if(S.router)buildRouter();
 S.sockets.forEach(buildSocket);buildCables();
}
function buildRoom(){
 const r=ROOMS[S.room],wall=S.wall||r[1],floor=S.floor||r[2];
 const fl=mesh(new THREE.PlaneGeometry(44,34),mat(floor,{roughness:.5,metalness:0,map:floorTex(),bumpMap:floorTex(),bumpScale:.6}),world,0,0,1);fl.rotation.x=-Math.PI/2;fl.userData.floor=true;
 for(let i=-21;i<=21;i+=3){const l=box(world,.05,.01,34,'#000000',i,.005,1,{transparent:true,opacity:.18})}
 const wm=()=>mat(wall,{roughness:.95,metalness:0});
 const mkWall=(w,x,y,z,ry,n)=>{const m=mesh(new THREE.PlaneGeometry(w,24),wm(),world,x,y,z);m.rotation.y=ry;m.userData.wall=n;m.castShadow=false};
 mkWall(44,0,12,-16,0,'back');mkWall(34,-22,12,1,Math.PI/2,'left');mkWall(34,22,12,1,-Math.PI/2,'right');
 box(world,44,.8,.16,'#f4f4f4',0,.4,-15.9);box(world,.16,.8,34,'#f4f4f4',-21.9,.4,1);box(world,.16,.8,34,'#f4f4f4',21.9,.4,1);
 const deco=group(world,0,0,-15.95);
 // window, shelf, poster, plant, rug
 box(deco,9,7,.1,'#e8ecf5',13,15,0);const sky=canvasTex(256,200,(g,W,H)=>{const night=[1,6].includes(S.room);const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,night?'#0a0f33':'#5db8ff');gr.addColorStop(1,night?'#3a2a6b':'#ffd9a8');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle=night?'#141a3c':'#6d7fb8';for(let i=0;i<12;i++){const h=40+((i*53)%70);g.fillRect(i*22,H-h,19,h);g.fillStyle='#ffd76a';for(let j=0;j<h-10;j+=12)g.fillRect(i*22+5,H-h+6+j,4,4);g.fillStyle=night?'#141a3c':'#6d7fb8'}});
 mesh(new THREE.PlaneGeometry(8.4,6.4),new THREE.MeshBasicMaterial({map:sky}),deco,13,15,.1);box(deco,.2,6.4,.1,'#e8ecf5',13,15,.15);
 box(deco,8,.3,1.6,'#8b5a2b',-13,14,.8);['#e5383b','#ffc21a','#31bdf5','#18b45a','#b64ff0','#ff7a1a'].forEach((c,i)=>box(deco,.5,1.6+(i%3)*.3,1.2,c,-16+i*.65,15+(i%3)*.15,.7));
 label(deco,'BUILD IT YOURSELF',8,2.2,0,18,.1,'#ffbc2e','#161c44');
 cyl(world,1,2,'#c96a4a',-18,1,-13);for(let i=0;i<9;i++){const l=mesh(new THREE.SphereGeometry(.9,10,8),mat(i%2?'#2f9e5b':'#4cc27a'),world,-18+Math.sin(i*2.4)*.9,2.6+i*.28,-13+Math.cos(i*2.4)*.9);l.scale.set(1,.4,.6)}
 const rug=cyl(world,8,.06,S.room===3?'#ffc21a':'#5b4bd6',0,.04,0);rug.userData.floor=true;rug.scale.z=.7;
}
function buildDesk(){
 const d=P[S.desk.id],c=S.desk.color,g=group(world,0,0,-10.2);
 const top=box(g,d.w,.5,9,c,0,deskTop-.25,0,{roughness:d.style==='wood'?.7:.4});act(top,()=>select('desk'),d.name);
 const lc=d.style==='clean'?'#c9ced8':d.style==='wood'?'#4a3020':'#2b2f3d';
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>box(g,.5,7,.5,lc,a[0]*(d.w/2-.6),3.5,a[1]*3.8));
 if(d.style==='game'){box(g,d.w,.12,.12,rgbMat('#ff2e88'),0,deskTop-.3,4.52);box(g,d.w*.55,.05,4,'#10121a',-1.5,deskTop+.02,2.2)}
 if(d.style==='wood')box(g,4,4,7,c,d.w/2-3,5,-.5);
}
function screwAt(p,obj,i,x,y,z,axis,need){
 const g=group(p,x,y,z);if(axis==='x')g.rotation.y=-Math.PI/2;if(axis==='y')g.rotation.x=-Math.PI/2;
 const head=group(g);const v=obj.screws[i];
 cyl(head,.065,.05,v>=1?'#d8dce6':'#ffbc2e',0,0,0,'z',12);box(head,.1,.022,.02,'#202430',0,0,.03);box(head,.022,.1,.02,'#202430',0,0,.03);
 head.position.z=.16*(1-v);head.rotation.z=v*12;
 if(v<1){mesh(new THREE.TorusGeometry(.11,.018,6,20),glow('#ffbc2e',{depthTest:false,transparent:true}),head,0,0,.02).renderOrder=6}
 const hit=mesh(new THREE.SphereGeometry(.14,8,8),glow('#fff',{transparent:true,opacity:0,depthWrite:false}),g);
 hit.userData.screw={obj,i,head,label:need||'screw'};hit.userData.tip=(v>=1?'Hold to unscrew':'Hold to tighten')+' · '+Math.round(v*100)+'%';
}
function port(id,type,parent,x,y,z,nx,ny,nz,tip){
 const look={usb2:['#23252e',.16,.07],usb3:['#2563eb',.16,.07],usbc:['#12c7b5',.11,.05],hdmi:['#c9ced8',.17,.08],dp:['#8d93a5',.17,.08],vga:['#1d4ed8',.24,.11],dvi:['#f1f1f1',.28,.11],lan:['#ffc21a',.15,.13],ac:['#111318',.24,.18],lead:['#444',.06,.06],sock:['#20232c',.55,.55]}[type];
 const g=group(parent,x,y,z);g.lookAt(parent.localToWorld(new THREE.Vector3(x+nx,y+ny,z+nz)));
 const b=box(g,look[1],look[2],.07,look[0],0,0,0);box(g,look[1]*.7,look[2]*.45,.02,'#05060a',0,0,.04);
 world.updateMatrixWorld(true);const pos=g.getWorldPosition(new THREE.Vector3());const n=new THREE.Vector3(0,0,1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
 ports[id]={id,type,pos,n,tip:tip||type.toUpperCase()};
 const busy=S.cables.some(c=>c.a===id||c.b===id)||S.usb===id;
 let fn=()=>portClick(id),t=ports[id].tip+(busy?' (in use)':'');act(b,fn,t);
 if(cableTool&&canUse(id)){const h=mesh(new THREE.SphereGeometry(Math.max(.17,look[1]*.6),12,10),glow('#3ee6a8',{transparent:true,opacity:.6,depthTest:false}),g,0,0,.06);h.renderOrder=7;act(h,fn,t)}
 if(S.usb===id){const u=box(g,.13,.08,.42,S.usbStick.color,0,0,.24);act(u,fn,P[S.usbStick.id].name+' (click to unplug)')}
}
function buildCase(){
 const c=P[S.case.id],col=S.case.color,{W,H,D}=c,p=posOf('case');
 const g=caseG=group(world,p.x,p.y,p.z);world.updateMatrixWorld(true);
 const shell=phys(col,{metalness:.55,roughness:.4,clearcoat:.5,bumpMap:brushTex(),bumpScale:.12});const t=.1;
 const tray=box(g,W,H,t,shell,0,H/2,-D/2-t/2);act(tray,()=>select('case'),c.name);
 box(g,W,t,D,shell,0,-t/2,0);
 if(c.look==='open'){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(a=>box(g,.14,H,.14,shell,a[0]*W/2,H/2,a[1]*D/2));box(g,W,.14,.14,shell,0,H,D/2);box(g,W,.14,.14,shell,0,H,-D/2)}
 else{box(g,W,t,D,shell,0,H+t/2,0);box(g,t,H,D,shell,-W/2-t/2,H/2,0);
  if(c.look==='mesh'){const pt=cached('perf'+D.toFixed(1)+'x'+H.toFixed(1),()=>{const t=perfTex().clone();t.needsUpdate=true;t.repeat.set(D*.36,H*.36);return t});const pm=new THREE.MeshStandardMaterial({color:C(col),metalness:.5,roughness:.45,alphaMap:pt,alphaTest:.5,side:THREE.DoubleSide});const pl=mesh(new THREE.PlaneGeometry(D,H),pm,g,W/2+.04,H/2,0);pl.rotation.y=Math.PI/2}else box(g,.05,H,D,phys('#cfe8ff',{transparent:true,opacity:.14,roughness:.02,metalness:0,clearcoat:1,clearcoatRoughness:0}),W/2,H/2,0)}
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(a=>box(g,.35,.18,.35,'#111318',a[0]*(W/2-.4),-.15,a[1]*(D/2-.4)));
 box(g,.06,H*.7,.04,rgbMat('#31bdf5'),W/2+.02,H/2,D/2+.02);
 const btn=cyl(g,.16,.09,rgbMat(S.power?'#3ee6a8':'#ff5d73'),W/2-.45,H+.12,D/2-.35,'y');act(btn,powerButton,'Power button');
 const bz=-D/2+.06, mx=-W/2+.15+1.22;
 if(c.look!=='open')box(g,2.3,.07,D-.3,'#10131a',-W/2+1.2,.96,0);
 if((S.dust||0)>.05)box(g,W-.4,.01,D-.2,mat('#8a8578',{transparent:true,opacity:Math.min(.55,S.dust*.6),roughness:1}),0,.012,0);
 const need=selInv&&P[selInv.id].cat;
 // PSU
 const px=-W/2+.85;
 if(S.psu){const u=box(g,1.6,.86,1.5,S.psu.color,px,.45,-D/2+.8);act(u,()=>select('psu'),P[S.psu.id].name);label(g,P[S.psu.id].w+' W',.7,.3,px-.42,.45,-D/2+1.56,'#fff','#00000088');psuDetail(g,px,-D/2+1.58);
  [[-.7,.14],[.7,.14],[-.7,.76],[.7,.76]].forEach((a,i)=>screwAt(g,S.psu,i,px+a[0],a[1],-D/2+1.57,'z'));
  port('pc:ac','ac',g,-W/2-.12,.45,-D/2+.8,-1,0,0,'PSU power inlet')}
 else if(need==='psu')ghost(g,1.6,.86,1.5,px,.45,-D/2+.8,()=>place('psu'),'Put power supply here');
 // drives
 const bays=[[W/2-.85,.28,'hdd'],[W/2-.85,.72,'hdd'],[W/2-.75,2,'ssd'],[W/2-.75,3.1,'ssd']];
 bays.forEach((b,i)=>{const hd=b[2]==='hdd',o=S.drives[i];const s=hd?[1,.28,1.4]:[.7,.95,.09];const z=hd?-D/2+.75:bz+.05;
  if(o){const d=box(g,s[0],s[1],s[2],o.color,b[0],b[1],z,{metalness:.6});act(d,()=>select('drive',i),P[o.id].name);label(g,P[o.id].gb>=1000?P[o.id].gb/1000+'TB':P[o.id].gb+'GB',.6,.2,b[0],b[1],z+s[2]/2+.005,'#111','#e8ecf5');
   const sx=s[0]/2-.1,sy=hd?.07:s[1]/2-.09;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach((a,j)=>screwAt(g,o,j,b[0]+a[0]*sx,b[1]+a[1]*sy,z+s[2]/2+.02,'z'))}
  else if(need===b[2])ghost(g,s[0],s[1],s[2],b[0],b[1],z,()=>place('drive',i),(hd?'3.5" hard drive bay':'2.5" SSD mount'))});
 // fans
 const slots=[];for(let i=0;i<c.fans[0];i++)slots.push(['f'+i,W/2-.14,H*(.2+i*.3),.1,'x','front']);
 if(c.fans[1])slots.push(['r0',-W/2+.14,H-1.15,.35,'x','rear']);for(let i=0;i<c.fans[2];i++)slots.push(['t'+i,-.5+i*1.25,H-.13,.25,'y','top']);
 const aio=S.cooler&&P[S.cooler.id].type==='aio';
 slots.forEach(s=>{const o=S.fans[s[0]];const r=.52;if(s[5]==='top'&&(aio||rads().top))return;if(s[5]==='front'&&rads().front)return;
  if(o){const f=fanMesh(g,r,o.color,s[1],s[2],s[3],s[4]);f.traverse(m=>{if(m.isMesh)act(m,()=>select('fan',s[0]),P[o.id].name)});
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach((a,j)=>{const u=a[0]*r*.85,v=a[1]*r*.85;if(s[4]==='x')screwAt(g,o,j,s[1]+(s[5]==='front'?-.13:.13),s[2]+v,s[3]+u,'z');else screwAt(g,o,j,s[1]+u,s[2]-.13,s[3]+v,'z')})}
  else if(need==='fan')ghost(g,s[4]==='x'?.2:1.04,s[4]==='x'?1.04:.2,1.04,s[1],s[2],s[3],()=>place('fan',s[0]),s[5]+' fan mount')});
 // motherboard
 const b=S.mobo&&P[S.mobo.id];const bh=b&&b.form==='mATX'?2.44:3.05,my=H-.3-bh/2;
 if(!b){if(need==='mobo'){const h=P[selInv.id].form==='mATX'?2.44:3.05;ghost(g,2.44,h,.12,mx,H-.3-h/2,bz+.14,()=>place('mobo'),'Motherboard standoffs')}
   [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]].forEach(a=>cyl(g,.05,.12,'#d4af37',mx+a[0]*1.08,H-1.85+a[1]*1.3,bz+.05,'z',6))}
 else buildBoard(g,b,mx,my,bh,bz+.14,c,need);
 if(S.panel){const gl=box(g,W,H,.07,mat(c.look==='glass'?'#bfe3ff':col,{transparent:true,opacity:c.look==='glass'?.17:.55}),0,H/2,D/2+.04);act(gl,togglePanel,'Side panel (click to open)');[[-1,1],[-1,-1]].forEach(a=>cyl(g,.11,.14,'#d8dce6',a[0]*(W/2-.2),H/2+a[1]*(H/2-.25),D/2+.11,'z',12))}
 buildWires(g,c,mx,my,bz,bays,px);
 buildLoopHW(g,c,mx,need);
}
function buildBoard(g,b,mx,my,bh,z,c,need){
 const o=S.mobo,top=my+bh/2;const L=(dx,dy)=>[mx+dx,top-1.525+dy];
 const pcb=box(g,2.44,bh,.08,o.color,mx,my,z,{roughness:.65});act(pcb,()=>select('mobo'),b.name);
 boardDetail(g,o,mx,my,bh,top,z);
 label(g,b.name,1.2,.17,mx+.4,my-bh/2+.14,z+.05,b.color==='#dfe4ee'?'#111':'#fff');
 const hs=mat(o.color,{metalness:.8,roughness:.3});
 let [x,y]=L(-.95,.95);box(g,.38,.95,.34,hs,x,y,z+.2);box(g,.04,.8,.02,rgbMat('#b64ff0'),x,y,z+.38);
 [x,y]=L(-.3,1.34);box(g,.85,.2,.22,hs,x,y,z+.13);
 [[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]].forEach((a,i)=>screwAt(g,o,i,mx+a[0]*1.12,my+a[1]*(bh/2-.1),z+.07,'z'));
 const [cx,cy]=L(.05,.7);
 box(g,.62,.62,.05,'#c9ced8',cx,cy,z+.06);
 const lever=group(g,cx+.38,cy-.32,z+.1);if(S.lever)lever.rotation.x=1.25;box(lever,.04,.64,.04,'#e8ecf5',0,.32,0);
 if(!S.cooler){const h=box(lever,.14,.1,.08,'#ffbc2e',0,.66,0);act(h,toggleLever,'CPU socket lever')}
 if(S.cpu){const q=group(g,cx,cy,z+.12);q.rotation.z=S.cpu.rot*Math.PI/2;const ic=box(q,.46,.46,.07,'#c9ced8',0,0,0,{metalness:.9,roughness:.22,bumpMap:brushTex(),bumpScale:.05});label(q,P[S.cpu.id].name.replace(/.*class /,''),.4,.08,0,.02,.043,'#3a3f4c');act(ic,()=>select('cpu'),P[S.cpu.id].name);box(q,.54,.54,.02,'#1f6b45',0,0,-.035);
  const tri=new THREE.Shape();tri.moveTo(-.26,-.26);tri.lineTo(-.14,-.26);tri.lineTo(-.26,-.14);mesh(new THREE.ShapeGeometry(tri),glow('#ffbc2e'),q,0,0,.04)}
 else{if(need==='cpu')ghost(g,.54,.54,.12,cx,cy,z+.13,()=>place('cpu'),'CPU socket')}
 box(g,.09,.09,.02,glow('#ffbc2e'),cx-.34,cy-.34,z+.1);
 if(S.paste&&S.cpu&&!S.cooler){const m=cyl(g,.04+S.paste.amt*.19,.04,P[S.paste.id].color,cx,cy,z+.18,'z');act(m,()=>select('paste'),'Thermal paste')}
 if(S.cpu&&!S.paste&&need==='paste')ghost(g,.3,.3,.08,cx,cy,z+.2,()=>place('paste'),'Apply paste here');
 // cooler
 if(S.cooler){const k=P[S.cooler.id],col=S.cooler.color,fn=()=>select('cooler');
  if(k.type==='air'){const small=k.cap<100;const zz=small?.32:.85;for(let i=0;i<(small?3:9);i++){const f=box(g,.72,small?.62:.035,zz*.8,k.cap<100?'#8d93a5':'#c9ced8',cx+(small?0:0),cy+(small?0:-.36+i*.09),z+.2+zz*.4,{metalness:.85,roughness:.3});if(small&&i>0)f.visible=false;act(f,fn,k.name)}
    act(box(g,.76,.82,.07,col,cx,cy,z+.22+zz*.8),fn,k.name);fanMesh(g,small?.3:.42,col,cx,cy,z+.36+zz*.8,'z');if(k.size>1.2)fanMesh(g,.42,col,cx+.55,cy,z+.55,'x')}
  else if(k.type==='block')buildBlock(g,S.cooler,cx,cy,z);
  else{act(cyl(g,.34,.3,col,cx,cy,z+.3,'z'),fn,k.name);mesh(new THREE.TorusGeometry(.25,.03,8,30),rgbMat('#31bdf5'),g,cx,cy,z+.47);label(g,'TIDE',.34,.14,cx,cy,z+.46);
    const n=k.size,rw=n*1.02,ry=c.H-.2,rx=Math.min(mx,0);act(box(g,rw,.24,1,'#1a1d27',rx,ry,-.05),fn,k.name);for(let i=0;i<n;i++)fanMesh(g,.46,col,rx-rw/2+.51+i*1.02,ry-.27,-.05,'y');
    [-.12,.12].forEach(d=>{const cur=new THREE.CatmullRomCurve3([new THREE.Vector3(cx+d,cy+.2,z+.4),new THREE.Vector3(cx+d+.5,cy+.5,z+.9),new THREE.Vector3(rx+rw/2-.1,ry-.2,.1+d)]);mesh(new THREE.TubeGeometry(cur,24,.06,8),mat(S.wireColor),g)})}
  const o2=S.cooler;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach((a,i)=>screwAt(g,o2,i,cx+a[0]*.43,cy+a[1]*.46,z+.3,'z'))}
 else if(need==='cooler')ghost(g,.8,.85,.8,cx,cy,z+.55,()=>place('cooler'),'Mount cooler on CPU');
 // RAM
 for(let i=0;i<4;i++){const [rx,ry]=L(.66+i*.13,.7);box(g,.06,1.4,.08,i%2?'#2b2f3d':'#8d93a5',rx,ry,z+.07);const s=S.ram[i];
  if(s){const k=P[s.id],seat=s.screws[0];const zz=z+.27+(1-seat)*.12;const m=box(g,.055,1.33,.3,s.color,rx,ry,zz,{metalness:.6});act(m,()=>select('ram',i),k.name);box(g,.065,1.2,.05,rgbMat(s.color),rx,ry,zz+.17);
   if(seat<1){const gh=box(g,.12,1.35,.4,glow('#ffbc2e',{transparent:true,opacity:.28,depthWrite:false}),rx,ry,zz+.05);gh.userData.screw={obj:s,i:0,head:m,label:'press'};gh.userData.tip='Hold to press the stick in until it clicks'}}
  else if(need==='ram')ghost(g,.09,1.35,.3,rx,ry,z+.25,()=>place('ram',i),`RAM slot ${['A1','A2','B1','B2'][i]}${i%2?' (recommended)':''}`)}
 // PCIe + NVMe
 const [sx,sy]=L(-.3,-.36);box(g,1.45,.07,.09,'#aab0c0',sx,sy,z+.08);
 [[0,-.02],[.05,-1.05]].forEach((q,i)=>{const [nx,ny]=L(q[0]-.1,q[1]);const o2=S.nvme[i];box(g,.1,.24,.08,'#d4af37',nx-.45,ny,z+.07);
  if(o2){const m=box(g,.8,.22,.05,o2.color,nx,ny,z+.09,{metalness:.5});act(m,()=>select('nvme',i),P[o2.id].name);label(g,'NVMe',.35,.12,nx,ny,z+.12);screwAt(g,o2,0,nx+.47,ny,z+.12,'z')}
  else if(need==='nvme')ghost(g,.85,.24,.12,nx,ny,z+.14,()=>place('nvme',i),'M.2 slot '+(i+1))});
 // GPU
 const gy=sy-.27,x0=mx-1.22;
 if(S.gpu){const k=P[S.gpu.id],q=S.gpu;const gx=x0+k.len/2;const body=mesh(rgeo(k.len,.46,1.05),phys(q.color,{metalness:.6,roughness:.32,clearcoat:.8}),g,gx,gy,z+.62);act(body,()=>select('gpu'),k.name);
  box(g,k.len,.05,1.1,'#22252f',gx,gy+.26,z+.62);box(g,.06,.62,1.15,'#c9ced8',x0,gy,z+.62,{metalness:.8});
  gpuDetail(g,k,q,x0,gy,z);box(g,k.len*.8,.05,.03,rgbMat(q.color),gx,gy+.12,z+1.16);label(g,k.name.replace(/.*class /,''),Math.min(1.5,k.len*.7),.2,gx,gy-.05,z+1.16,q.color==='#ffffff'||q.color==='#c9ced8'?'#111':'#fff');
  for(let i=0;i<k.fans;i++)fanMesh(g,Math.min(.4,k.len/k.fans/2-.04),'#14161c',x0+k.len*(i+.5)/k.fans,gy-.25,z+.62,'y',q.color);
  [.18,-.18].forEach((dy,i)=>screwAt(g,q,i,x0+.1,gy+dy,z+1.22,'z'));
  ['dp','dp2','hdmi',k.dvi?'dvi':'dp3'].forEach((n,i)=>{const ty=n.replace(/\d/,'');port('pc:gpu_'+n,ty,g,-c.W/2-.12,gy,z+.25+i*.27,-1,0,0,'Graphics card '+ty.toUpperCase())})}
 else if(need==='gpu'){const k=P[selInv.id];ghost(g,k.len,.46,1.05,x0+k.len/2,gy,z+.62,()=>place('gpu'),'PCIe x16 slot')}
 // rear I/O (only reachable once the board is in)
 const io=[['usb2a','usb2','USB 2.0'],['usb2b','usb2','USB 2.0'],['usb3a','usb3','USB 3.0'],['usb3b','usb3','USB 3.0'],['usbc','usbc','USB-C'],['hdmi','hdmi','Motherboard HDMI'],['dp','dp','Motherboard DisplayPort'],['lan','lan','Ethernet (LAN)']];if(b.vga)io.push(['vga','vga','Motherboard VGA']);
 box(g,.04,1.35,.75,'#8d93a5',-c.W/2-.1,top-.75,z+.3);
 io.forEach((a,i)=>port('pc:'+a[0],a[1],g,-c.W/2-.14,top-.2-Math.floor(i/2)*.25,z+.13+(i%2)*.32,-1,0,0,a[2]));
}
const WIRES=[['atx','24-pin board power'],['cpu8','8-pin CPU power'],['fp','Front panel (power button)'],['gpu','Graphics card power']];
function wiresNeeded(){const w=[];if(S.mobo&&S.psu)w.push('atx','cpu8');if(S.mobo)w.push('fp');if(S.gpu&&P[S.gpu.id].w>75&&S.psu)w.push('gpu');S.drives.forEach((d,i)=>{if(d&&S.mobo&&S.psu)w.push('sata'+i)});return w}
const wireName=k=>k.startsWith('sata')?`SATA data + power (drive ${+k[4]+1})`:WIRES.find(a=>a[0]===k)[1];
function buildWires(g,c,mx,my,bz,bays,px){
 if(!S.mobo)return;const bh=P[S.mobo.id].form==='mATX'?2.44:3.05,top=my+bh/2,z=bz+.2;const psu=[px+.8,.6,bz+.5];
 const V=a=>new THREE.Vector3(a[0],a[1],a[2]);
 wiresNeeded().forEach(k=>{let a=psu,b;
  if(k==='atx')b=[mx+1.16,my+.35,z];else if(k==='cpu8')b=[mx-.6,top-.08,z];else if(k==='fp'){a=[c.W/2-.3,c.H-.1,bz+.5];b=[mx+.95,my-bh/2+.12,z]}
  else if(k==='gpu')b=[mx-1.22+P[S.gpu.id].len*.65,top-1.525-.63+.3,z+1];else{const s=bays[+k[4]];b=[s[0]-.4,s[1],bz+.25]}
  if(S.wires[k]){const thick=k==='atx'?.085:.045;const mid=[(a[0]+b[0])/2+.15,(a[1]+b[1])/2-.15,Math.max(a[2],b[2])+(k==='gpu'?.35:.2)];
   const cur=new THREE.CatmullRomCurve3([V(a),V(mid),V(b)]);const m=mesh(new THREE.TubeGeometry(cur,28,thick,8),mat(S.wireColor,{roughness:.7}),g);act(m,()=>{S.wires[k]=false;sfx('unplug');commit()},wireName(k)+' (click to unplug)');box(g,.14,.14,.14,'#14161c',b[0],b[1],b[2])}
  else if(!selInv&&!cableTool){const h=mesh(new THREE.OctahedronGeometry(.12),glow('#48c6ff',{depthTest:false,transparent:true,opacity:.85}),g,b[0],b[1],b[2]+.2);h.renderOrder=6;h.userData.pulse=true;rgbs.pulse=true;act(h,()=>{S.wires[k]=true;sfx('plug');commit()},'Plug in: '+wireName(k))}});
}
function buildMonitor(){
 const m=P[S.monitor.id],c=S.monitor.color,p=posOf('monitor'),g=group(world,p.x,p.y,p.z);world.updateMatrixWorld(true);
 const w=m.w,h=m.id==='v7'?w*.42:w*.57;const fn=()=>select('monitor');
 act(box(g,2.6,.2,2,c,0,.1,0),fn,m.name);box(g,.45,2.2,.25,c,0,1.2,-.3);
 const body=box(g,w,h,.3,c,0,1.4+h/2,0);act(body,fn,m.name);
 const tex=canvasTex(512,Math.round(512*(h/w)),drawScreen);
 screenMesh=mesh(new THREE.PlaneGeometry(w-.25,h-.25),new THREE.MeshPhysicalMaterial({color:0x020203,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:1.15,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.03}),g,0,1.4+h/2,.16);screenLight.position.set(p.x,p.y+1.4+h/2,p.z+4);screenLight.intensity=S.power&&hasSignal()?1.1:0;act(screenMesh,openScreen,'Look at the screen');
 box(g,.12,.05,.02,rgbMat(S.power?'#3ee6a8':'#ffbc2e'),w/2-.3,1.46,.17);
 box(g,3.2,.45,.3,'#181b26',0,1.45,-.3);
 const all=m.ports.concat('ac');all.forEach((t,i)=>port('mon:'+t,t,g,-1.2+i*(2.4/Math.max(1,all.length-1)),1.45,-.48,0,0,-1,'Monitor '+(t==='ac'?'power':t.toUpperCase())));
}
function buildKeyboard(){
 const k=P[S.keyboard.id],c=S.keyboard.color,p=posOf('keyboard'),g=group(world,p.x,p.y,p.z);world.updateMatrixWorld(true);
 const w=k.w;act(box(g,w,.22,1.5,c,0,.12,0),()=>select('keyboard'),k.name);box(g,w,.04,1.52,rgbMat('#7b3ff2'),0,.04,0);
 const cols=Math.floor(w/.27);const km=mat(c==='#ffffff'||c==='#d9b08c'?'#8d93a5':'#e8ecf5'),km2=mat(c),ac=mat('#ff7a1a');
 for(let r=0;r<5;r++)for(let i=0;i<cols;i++){if(r===4&&i>2&&i<cols-4)continue;box(g,.21,.09,.22,(i===0||i===cols-1)?((r===0&&i===0)?ac:km2):km,-w/2+.18+i*((w-.36)/(cols-1)),.27,-.52+r*.26)}
 box(g,(cols-7)*.27,.09,.22,km,-.1,.27,.52);
 port('kb:lead','lead',g,0,.14,-.78,0,0,-1,'Keyboard lead');
}
function buildMouse(){
 const k=P[S.mouse.id],c=S.mouse.color,p=posOf('mouse'),g=group(world,p.x,p.y,p.z);world.updateMatrixWorld(true);
 box(g,2.6,.04,2.3,'#161925',0,.02,0);const b=mesh(new THREE.SphereGeometry(.45*k.s,24,16),phys(c,{roughness:.35,metalness:.1,clearcoat:.8}),g,0,.22,0);b.scale.set(.85,.55,1.35);act(b,()=>select('mouse'),k.name);
 cyl(g,.09,.08,rgbMat('#3ee6a8'),0,.47*k.s,-.25,'x');
 port('mouse:lead','lead',g,0,.16,-.66*k.s,0,0,-1,'Mouse lead');
}
function buildRouter(){
 const k=P[S.router.id],c=S.router.color,p=posOf('router'),g=group(world,p.x,p.y,p.z);world.updateMatrixWorld(true);const fn=()=>select('router');
 if(k.ant===0){act(cyl(g,1,1.1,c,0,.55,0),fn,k.name);mesh(new THREE.TorusGeometry(.7,.06,8,32),rgbMat('#3ee6a8'),g,0,1.12,0).rotation.x=Math.PI/2}
 else{act(box(g,3,.55,1.8,c,0,.3,0),fn,k.name);for(let i=0;i<k.ant;i++){const a=box(g,.14,2,.14,c,-1.35+i*2.7/Math.max(1,k.ant-1),1.35,-.75);a.rotation.z=(i-(k.ant-1)/2)*-.09}}
 const on=routerOn();for(let i=0;i<5;i++)box(g,.1,.06,.02,glow(on?(i===4&&!linked()?'#444':'#3ee6a8'):'#333'),-.7+i*.32,.3,k.ant?.91:1.0);
 const bz=k.ant?-.92:-1.0;port('rt:lan1','lan',g,-.6,.3,bz,0,0,-1,'Router LAN 1');port('rt:lan2','lan',g,-.15,.3,bz,0,0,-1,'Router LAN 2');port('rt:ac','ac',g,.6,.3,bz,0,0,-1,'Router power');
}
function buildSocket(s,i){
 const g=group(world);if(s.wall==='back')g.position.set(s.x,s.y,-15.9);else{g.position.set(s.wall==='left'?-21.9:21.9,s.y,s.z);g.rotation.y=s.wall==='left'?Math.PI/2:-Math.PI/2}
 world.updateMatrixWorld(true);const pl=box(g,2.6,1.6,.18,s.color,0,0,0);act(pl,()=>select('socket',i),'Wall socket (click for options)');
 [-.6,.6].forEach((x,j)=>port(`sock${s.id}:${j}`,'sock',g,x,0,.12,0,0,1,'Wall socket'));
}
function buildCables(){
 S.cables=S.cables.filter(c=>ports[c.a]&&ports[c.b]);
 S.cables.forEach((c,i)=>{const A=ports[c.a],B=ports[c.b],L=CABLES[c.type][1];const d=A.pos.distanceTo(B.pos);
  const a1=A.pos.clone().addScaledVector(A.n,.55),b1=B.pos.clone().addScaledVector(B.n,.55);
  const sag=Math.sqrt(Math.max(0,L*L-d*d))*.4;const mid=a1.clone().add(b1).multiplyScalar(.5);mid.y-=sag;
  const ctrl=new THREE.CatmullRomCurve3([A.pos,a1,mid,b1,B.pos],false,'centripetal');
  const pts=ctrl.getPoints(60).map((v,k)=>{if(k>2&&k<58){const floor=onDesk(v.x,v.z)&&Math.min(A.pos.y,B.pos.y)>deskTop-.3?deskTop+.1:.12;if(v.y<floor)v.y=floor}return v});
  const stretched=d>L;const rad=({power:.13,vga:.14,dvi:.13,eth:.09,usb:.06}[c.type]||.1)*(stretched?.55:1);
  const tube=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,rad,8),mat(c.color,{roughness:.6,metalness:.05}),world);
  act(tube,()=>select('cable',i),CABLES[c.type][0]+(stretched?' (stretched tight)':''));
  [[A,c.a],[B,c.b]].forEach(([q])=>{const h=box(world,q.type==='sock'?.5:rad*2.6,q.type==='sock'?.5:rad*2.2,.36,c.type==='vga'?'#1d4ed8':'#14161c',0,0,0);h.position.copy(q.pos).addScaledVector(q.n,.22);h.lookAt(h.position.clone().add(q.n))})});
}
