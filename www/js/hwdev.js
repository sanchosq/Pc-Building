// ---- BETA 4: slim monitor with a stepped back, tapered neck and proper stand ----
function extr(shape,depth,mt,p,x,y,z,bev){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:bev||0,bevelSegments:2,curveSegments:10});return mesh(g,mt,p,x,y,z)}
function rs(w,h,r){const s=new THREE.Shape();rrect(s,0,0,w,h,r);return s}
function buildMonitor(){
 const m=P[S.monitor.id],c=S.monitor.color,p=posOf('monitor'),g=group(world,p.x,p.y,p.z);devG.monitor=g;
 const w=m.w,wide=m.id==='v7',h=wide?w*.42:w*.57,cy=1.7+h/2,fn=()=>select('monitor');
 const shell=phys(c,{roughness:.5,metalness:.3,clearcoat:.25,clearcoatRoughness:.4,bumpMap:brushTex(),bumpScale:.03});
 const bez=phys('#090a0e',{roughness:.3,metalness:.2,clearcoat:1,clearcoatRoughness:.1});
 const metal=mat(mix(c,'#aab0c0',.55),{metalness:.9,roughness:.28,bumpMap:brushTex(),bumpScale:.05}),dk=mat('#0b0c10',{roughness:.7,metalness:.2});
 // foot: thin brushed plate with rubber pads and a sloped rear
 act(addSlab(g,2.7,1.7,.09,.7,metal,0,.05,.2),fn,m.name);act(addSlab(g,1.5,1.0,.06,.4,shell,0,.14,.1),fn,m.name);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>cyl(g,.1,.05,dk,a[0]*1.0,.025,.2+a[1]*.55,'y',10));
 // neck: tapered, with a cable hole
 const ns=new THREE.Shape();ns.moveTo(-.34,0);ns.lineTo(.34,0);ns.lineTo(.2,cy-.6);ns.lineTo(-.2,cy-.6);ns.lineTo(-.34,0);rrect(ns,0,(cy-.6)*.45,.18,.5,.08,true);
 const neck=extr(ns,.16,shell,g,0,.14,-.48,.02);act(neck,fn,m.name);
 act(cyl(g,.2,.5,metal,0,cy-.55,-.38,'x',20),fn,m.name);
 // body: black glass front, shell, then a stepped back hump
 const dpt=.07;
 if(!wide){
  act(extr(rs(w,h,.14),dpt,bez,g,0,cy,.06,.015),fn,m.name);
  const body=extr(rs(w*.992,h*.99,.12),.1,shell,g,0,cy,-.07,.012);act(body,fn,m.name);
  act(extr(rs(w*.58,h*.6,.2),.16,shell,g,0,cy-.04,-.24,.02),fn,m.name);
  act(extr(rs(w*.4,h*.4,.16),.05,shell,g,0,cy-.04,-.31),fn,m.name);
  for(let i=0;i<9;i++)box(g,w*.26,.025,.02,'#0b0c10',0,cy+h*.17-i*.065,-.33);
  cyl(g,.3,.02,metal,0,cy+.12,-.325,'z',28);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>cyl(g,.025,.012,'#9aa0b0',a[0]*.45,cy-.04+a[1]*.45-.03,-.325,'z',8));
 }else{
  const N=14,R=w*1.55,th=w/R;
  for(let i=0;i<N;i++){const f=-th/2+(i+.5)/N*th,sw=w/N*1.04,sx=Math.sin(f),sz=Math.cos(f);
   const a=box(g,sw,h,.08,bez,R*sx,cy,R-R*sz+.09);a.rotation.y=-f;
   const b=box(g,sw,h*.99,.16,shell,(R+.14)*sx,cy,R-(R+.14)*sz+.01);b.rotation.y=-f;act(b,fn,m.name)}
  act(extr(rs(w*.4,h*.6,.2),.2,shell,g,0,cy-.04,-.42,.02),fn,m.name);
 }
 // screen
 const sw=w-.24,sh=h-.24,tex=canvasTex(1024,Math.round(1024*(sh/sw)),drawScreen);
 const smat=new THREE.MeshPhysicalMaterial({color:0x020203,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:1.15,roughness:.1,metalness:0,clearcoat:1,clearcoatRoughness:.03});
 if(!wide)screenMesh=mesh(new THREE.PlaneGeometry(sw,sh),smat,g,0,cy,.145);
 else{const R=w*1.55,ang=sw/R,geo=new THREE.CylinderGeometry(R,R,sh,48,1,true,Math.PI-ang/2,ang),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));smat.side=THREE.BackSide;screenMesh=mesh(geo,smat,g,0,cy,R+.145)}
 screenMesh.castShadow=false;act(screenMesh,openScreen,'Look at the screen');
 screenLight.position.set(p.x,p.y+cy,p.z+4);screenLight.intensity=S.power&&hasSignal()?1.1:0;
 // chin: logo, power LED, joystick and buttons on the underside
 box(g,.1,.03,.02,glow(S.power?'#3ee6a8':'#ffbc2e'),w/2-.45,cy-h/2+.065,.135);
 label(g,m.name.split(' ')[0].toUpperCase(),.8,.1,0,cy-h/2+.065,.135,'#6b7185');
 cyl(g,.04,.06,dk,w/2-.9,cy-h/2-.02,.0,'y',10);[0,1,2].forEach(i=>box(g,.08,.04,.05,dk,w/2-1.2-i*.16,cy-h/2-.01,-.02));
 // rear ports on a recessed panel
 const py=cy-h/2+.34,ids=m.ports.concat('ac'),xs=[-1.45,-1.0,-.6,.6,1.0,1.45];
 box(g,3.6,.5,.06,'#07080b',0,py,-.19);
 ids.forEach((t,i)=>port('mon:'+t,t,g,t==='ac'?xs[5]:xs[i],py,-.21,0,0,-1,'Monitor '+(t==='ac'?'power':t.toUpperCase())));
 contact(g,3.0,2.0,0,.1,.03,.4);
 halo(g,w*1.6,S.power&&hasSignal()?'#5f86ff':'#000000',0,cy,.6,S.power&&hasSignal()?.14:0,false);
}
