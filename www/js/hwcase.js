// ---- BETA 4: graphics card, PSU, drives, wiring and the case itself ----
function rrect(s,x,y,w,h,r,hole){const p=hole?new THREE.Path():s;p.moveTo(x-w/2+r,y-h/2);p.lineTo(x+w/2-r,y-h/2);p.quadraticCurveTo(x+w/2,y-h/2,x+w/2,y-h/2+r);p.lineTo(x+w/2,y+h/2-r);p.quadraticCurveTo(x+w/2,y+h/2,x+w/2-r,y+h/2);p.lineTo(x-w/2+r,y+h/2);p.quadraticCurveTo(x-w/2,y+h/2,x-w/2,y+h/2-r);p.lineTo(x-w/2,y-h/2+r);p.quadraticCurveTo(x-w/2,y-h/2,x-w/2+r,y-h/2);if(hole)s.holes.push(p);return p}

// ================= graphics card =================
function buildGPU(g,k,q,x0,gy,z){
 const len=k.len,gx=x0+len/2,zc=z+.62,dp=1.05,zf=zc+dp/2,fn=()=>select('gpu'),tip=k.name,lt=lumOf(q.color)>.6;
 const dk=mat(lt?'#b9bfcc':'#1a1d27',{metalness:.78,roughness:.3,bumpMap:brushTex(),bumpScale:.05}),top=phys(q.color,{metalness:.6,roughness:.28,clearcoat:.7,clearcoatRoughness:.18}),
  B=new Bt(g),acc=rgbMat(q.color),blk=HM.black(),stl=HM.steel(),back=mat(lt?'#d5d9e3':'#262a35',{metalness:.9,roughness:.36,bumpMap:brushTex(),bumpScale:.06});
 B.g(slab(len,dp,.3,.07),dk,gx,gy-.23,zc);B.g(slab(len*.994,dp*.99,.17,.06),top,gx,gy+.07,zc);B.g(slab(len*.97,dp*.97,.035,.05),back,gx,gy+.24,zc);
 B.box(len*.94,.012,.02,blk,gx,gy+.07,zf+.003);
 [[.12,.36],[.5,.36],[.83,.2]].forEach(a=>{const wx=x0+len*a[0]+len*a[1]/2,ww=len*a[1];B.box(ww,.17,.012,blk,wx,gy-.1,zf+.005);const nn=Math.max(6,Math.round(ww/.05));for(let i=0;i<nn;i++)B.box(.014,.15,.016,HM.alu(),wx-ww/2+(i+.5)*ww/nn,gy-.1,zf+.011)});
 for(let i=0;i<3;i++)B.box(.5,.026,.02,acc,x0+len*.63+i*.2,gy+.16,zf+.005,0,0,-.55);
 B.box(.02,.3,.86,blk,x0+len+.002,gy-.06,zc);for(let i=0;i<18;i++)B.box(.014,.28,.012,HM.alu(),x0+len+.012,gy-.06,zc-.4+i*.047);
 for(let i=0;i<9;i++)B.box(.025,.01,.5,blk,x0+len*.2+i*len*.07,gy+.2605,zc-.1);
 const n=k.w<75?0:k.w<190?1:k.w<300?2:3;for(let i=0;i<n;i++){const px=x0+len-.34-i*.46;B.bbox(.4,.12,.16,mat('#0b0c10',{roughness:.6}),px,gy+.06,zf+.04);for(let r=0;r<2;r++)for(let c=0;c<4;c++)B.box(.05,.035,.02,HM.gold(),px-.14+c*.093,gy+.06+(r?-.03:.03),zf+.122);B.box(.3,.03,.03,blk,px,gy+.125,zf+.07)}
 B.bbox(.05,.64,1.1,stl,x0,gy,zc);for(let i=0;i<7;i++)B.box(.06,.04,.9,blk,x0,gy-.22+i*.073,zc);B.bbox(.3,.64,.04,stl,x0+.1,gy,z+1.19);
 B.box(.04,.5,.04,acc,x0+len*.5,gy+.1,zf+.001);B.flush(fn,tip);
 label(g,k.name.replace(/.*class /,''),Math.min(1.5,len*.5),.17,x0+len*.4,gy+.155,zf+.012,lt?'#111':'#fff');
 for(let i=0;i<k.fans;i++)fanMesh(g,Math.min(.4,len/k.fans/2-.04),'#14161c',x0+len*(i+.5)/k.fans,gy-.255,zc,'y',q.color);
 [.18,-.18].forEach((dy,i)=>screwAt(g,q,i,x0+.1,gy+dy,z+1.22,'z'))}

// ================= power supply =================
function psuDetail(g,px,fz){const u=S.psu,k=P[u.id],cx=px+.42,body=C(u.color),face=mat(u.color,{metalness:.55,roughness:.42});
 const s=new THREE.Shape();rrect(s,0,0,.88,.78,.05);rrect(s,0,0,.74,.74,.37,true);const plate=mesh(new THREE.ExtrudeGeometry(s,{depth:.17,bevelEnabled:false,curveSegments:14}),face,g,cx,.45,fz-.2);plate.userData.fn=()=>select('psu');plate.userData.tip=k.name;
 const B=new Bt(g),m=HM.dark();[.34,.25,.16].forEach(r=>{const seg=48;for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2;B.box(r*6.3/seg,.012,.012,m,cx+Math.cos(a)*r,.45+Math.sin(a)*r,fz+.002,0,0,a+Math.PI/2)}});
 for(let i=0;i<4;i++)B.box(.7,.012,.012,m,cx,.45,fz+.002,0,0,i*Math.PI/4);B.cyl(.07,.012,m,cx,.45,fz+.002,'z',16);
B.flush(()=>select('psu'),k.name);
 fanMesh(g,.34,'#3a3e4c',cx,.45,fz-.1,'z');
 decal(g,'psu'+u.id,.56,.66,px-.38,.45,fz+.004,(g2,W,H)=>{g2.fillStyle='#f1f2f5';g2.fillRect(0,0,W,H);g2.fillStyle='#14161c';g2.font='700 '+H*.1+'px sans-serif';g2.fillText(k.w+' W',W*.06,H*.14);g2.font='700 '+H*.065+'px sans-serif';g2.fillText(k.name.replace(/\d+W /,'').toUpperCase().slice(0,16),W*.06,H*.24);
  g2.fillStyle='#e8a317';g2.fillRect(W*.06,H*.3,W*.32,H*.1);g2.fillStyle='#111';g2.font='700 '+H*.05+'px sans-serif';g2.fillText('80 PLUS',W*.09,H*.375);
  g2.font='600 '+H*.04+'px monospace';[['+3.3V','24A'],['+5V','24A'],['+12V',Math.round(k.w/12.5)+'A'],['-12V','.3A']].forEach((r,i)=>{g2.fillText(r[0]+'   '+r[1],W*.06,H*(.5+i*.07))});g2.fillRect(W*.06,H*.85,W*.88,H*.07);g2.fillStyle='#f1f2f5';for(let i=0;i<40;i++)g2.fillRect(W*.07+i*W*.021,H*.855,i%3?2:4,H*.06)},{roughness:.4});}

// ================= drives =================
function driveSticker(g2,W,H,o,k,kind){g2.fillStyle=kind==='hdd'?'#eceef3':'#f4f5f8';g2.fillRect(0,0,W,H);g2.fillStyle=o.color;g2.fillRect(0,0,W,H*.2);g2.fillStyle=lumOf(o.color)>.6?'#111':'#fff';g2.font='700 '+H*.13+'px sans-serif';g2.fillText(kind==='hdd'?'DATAVAULT':'SOLIDRIVE',W*.05,H*.15);
 g2.fillStyle='#14161c';g2.font='700 '+H*.17+'px sans-serif';g2.fillText(k.gb>=1000?k.gb/1000+' TB':k.gb+' GB',W*.05,H*.42);g2.font='600 '+H*.065+'px monospace';g2.fillText((kind==='hdd'?'SATA 6Gb/s · '+(k.mbs>200?'7200':'5400')+' RPM':'SATA III · '+k.mbs+' MB/s'),W*.05,H*.54);g2.fillText('P/N '+(k.gb*13)+'-2'+k.mbs+'  REV A',W*.05,H*.63);
 for(let i=0;i<60;i++)g2.fillRect(W*.05+i*W*.014,H*.72,i%3?2:4,H*.12);g2.font='600 '+H*.05+'px monospace';g2.fillText('MADE IN MALAYSIA  S/N ZR'+(k.gb*77),W*.05,H*.94)}
function buildDrive(g,o,i,b,s,z,hd,fn){const k=P[o.id],m=group(g,b[0],b[1],z),B=new Bt(m);
 if(hd){const cov=mat(o.color,{metalness:.85,roughness:.34,bumpMap:brushTex(),bumpScale:.05});B.bbox(1,.1,1.4,mat('#2a2d36',{metalness:.7,roughness:.45}),0,-.09,0);B.bbox(.98,.13,1.38,cov,0,.045,0);
  B.bbox(.4,.17,.1,HM.plastic(),-.28,-.03,.72);B.bbox(.18,.17,.1,HM.plastic(),.22,-.03,.72);for(let q=0;q<7;q++)B.box(.022,.04,.02,HM.gold(),-.44+q*.047,-.03,.775);for(let q=0;q<4;q++)B.box(.022,.04,.02,HM.gold(),.15+q*.045,-.03,.775);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>B.cyl(.03,.012,HM.nickel(),a[0]*.4,.112,a[1]*.55,'y',8));B.box(.97,.012,1.36,HM.black(),0,.0,0);
  B.flush(fn,k.name);decal(m,'hd'+o.id+o.color,.82,1.0,0,.113,0,(g2,W,H)=>driveSticker(g2,W,H,o,k,'hdd'),null,[-Math.PI/2,0,0])}
 else{const cs=mat(o.color,{metalness:.8,roughness:.36,bumpMap:brushTex(),bumpScale:.05});B.bbox(.7,.95,.09,cs,0,0,0);B.bbox(.62,.88,.012,mat('#101218',{roughness:.5}),0,0,.05);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>B.cyl(.03,.012,HM.nickel(),a[0]*.3,a[1]*.4,.05,'z',8));B.bbox(.34,.1,.07,HM.plastic(),-.15,-.5,0);for(let q=0;q<7;q++)B.box(.02,.03,.075,HM.gold(),-.28+q*.04,-.52,0);B.flush(fn,k.name);
  decal(m,'ss'+o.id+o.color,.6,.78,0,.02,.058,(g2,W,H)=>driveSticker(g2,W,H,o,k,'ssd'))}
 return m}
function driveWireEnd(b,hd,bz,zc){return hd?[b[0]-.3,b[1]-.03,zc+.8]:[b[0]-.15,b[1]-.55,bz+.12]}

// ================= wires =================
function plugGeo(B,kind,x,y,z,dir){ // connector shell with pin holes, facing +z
 const cr=mat('#17181d',{roughness:.5});
 if(kind==='atx'){B.bbox(.17,.86,.2,cr,x,y,z+.05);for(let r=0;r<12;r++)for(let k=0;k<2;k++)B.box(.04,.04,.012,HM.gold(),x-.03+k*.06,y-.34+r*.062,z+.155);B.box(.02,.8,.04,HM.black(),x+.09,y,z+.06)}
 else if(kind==='cpu8'){B.bbox(.56,.16,.2,cr,x,y,z+.05);for(let r=0;r<2;r++)for(let c=0;c<4;c++)B.box(.06,.04,.012,HM.gold(),x-.19+c*.126,y-.035+r*.07,z+.155)}
 else if(kind==='gpu'){B.bbox(.42,.14,.2,cr,x,y,z+.05);for(let r=0;r<2;r++)for(let c=0;c<4;c++)B.box(.05,.035,.012,HM.gold(),x-.15+c*.1,y-.03+r*.06,z+.155)}
 else if(kind==='fp'){B.bbox(.5,.13,.12,cr,x,y,z+.03)}
 else B.bbox(.22,.14,.14,cr,x,y,z+.04)}
function buildWires(g,c,mx,my,bz,bays,px){
 if(!S.mobo)return;const bh=P[S.mobo.id].form==='mATX'?2.44:3.05,top=my+bh/2,z=bz+.2;const psu=[px+.8,.6,bz+.5];
 const V=a=>new THREE.Vector3(a[0],a[1],a[2]);
 wiresNeeded().forEach(k=>{let a=psu,b,bk=k;
  if(k==='atx')b=[mx+1.12,my+.2,z+.23];else if(k==='cpu8')b=[mx-.6,top-.1,z+.23];else if(k==='fp'){a=[c.W/2-.3,c.H-.1,bz+.5];b=[mx+.95,my-bh/2+.12,z+.1]}
  else if(k==='gpu')b=[mx-1.22+P[S.gpu.id].len*.65,top-1.525-.63+.3,z+1];else{const si=+k[4],s=bays[si],hd=s[2]==='hdd';b=driveWireEnd(s,hd,bz,-c.D/2+.75);bk='sata'}
  if(S.wires[k]){const thick=k==='atx'?.2:.07,mid=[(a[0]+b[0])/2+.15,(a[1]+b[1])/2-.15,Math.max(a[2],b[2])+(k==='gpu'?.4:.28)];
   const pts=[a,[a[0]-.15,a[1]+.05,a[2]+.2],mid,[b[0]+(bk==='sata'?0:.0),b[1],b[2]+.06],b];
   const m=sleeve(g,pts,S.wireColor,k==='atx'?.1:.06,k==='atx'?.2:0,()=>{S.wires[k]=false;sfx('unplug');commit()},wireName(k)+' (click to unplug)');
   const P2=new Bt(g);plugGeo(P2,bk,b[0],b[1],b[2]-(bk==='atx'||bk==='cpu8'||bk==='gpu'?.08:0));P2.flush(()=>{S.wires[k]=false;sfx('unplug');commit()},wireName(k)+' (click to unplug)');
   const tie=new Bt(g);const cur=new THREE.CatmullRomCurve3(pts.map(V));[.3,.55].forEach(t=>{const p=cur.getPointAt(t);tie.cyl(k==='atx'?.13:.08,.03,mat('#e9e9e9',{roughness:.7}),p.x,p.y,p.z,'x',10)});tie.flush()}
  else if(!selInv&&!cableTool){const h=mesh(new THREE.OctahedronGeometry(.12),glow('#48c6ff',{depthTest:false,transparent:true,opacity:.85}),g,b[0],b[1],b[2]+.2);h.renderOrder=6;h.userData.pulse=true;rgbs.pulse=true;act(h,()=>{S.wires[k]=true;sfx('plug');commit()},'Plug in: '+wireName(k))}});
}

// ================= the case =================
function buildCase(){
 const c=P[S.case.id],col=S.case.color,{W,H,D}=c,p=posOf('case');
 const g=caseG=group(world,p.x,p.y,p.z);world.updateMatrixWorld(true);
 const shell=phys(col,{metalness:.55,roughness:.4,clearcoat:.5,bumpMap:brushTex(),bumpScale:.12}),inner=mat(shade(col,.55),{metalness:.6,roughness:.5,bumpMap:brushTex(),bumpScale:.06}),t=.1,cfn=()=>select('case');
 const bz=-D/2+.06,mx=-W/2+.15+1.22,need=selInv&&P[selInv.id].cat;
 // tray with cable cut-outs (a dark cable chamber shows through them)
 const ts=new THREE.Shape();rrect(ts,0,H/2,W,H,.06);
 const cuts=[[.34,H*.55,.26,H*.5,.1],[.92,H*.52,.34,H*.5,.12],[-W/2+2.4,1.3,2.0,.28,.1]];if(c.look!=='open')cuts.forEach(a=>rrect(ts,a[0],a[1],a[2],a[3],a[4],true));
 const tray=mesh(new THREE.ExtrudeGeometry(ts,{depth:t,bevelEnabled:false,curveSegments:8}),inner,g,0,0,-D/2-t);act(tray,cfn,c.name);
 if(c.look!=='open'){const dz=.32,zb=-D/2-t-dz/2,rc=new Bt(g);rc.bbox(W,H,.06,shell,0,H/2,-D/2-t-dz);rc.bbox(W,.06,dz,shell,0,.03,zb);rc.bbox(W,.06,dz,shell,0,H-.03,zb);rc.bbox(.06,H,dz,shell,-W/2+.03,H/2,zb);rc.bbox(.06,H,dz,shell,W/2-.03,H/2,zb);rc.flush(cfn,c.name);
  const dark=box(g,W-.1,H-.1,.01,'#050608',0,H/2,-D/2-t-dz+.04);dark.castShadow=false;
  cuts.forEach(a=>{const e=new Bt(g);e.bbox(a[2]+.05,.03,.05,HM.rubber(),a[0],a[1]+a[3]/2+.0,-D/2+.0);e.bbox(a[2]+.05,.03,.05,HM.rubber(),a[0],a[1]-a[3]/2,-D/2+.0);e.bbox(.03,a[3],.05,HM.rubber(),a[0]-a[2]/2,a[1],-D/2);e.bbox(.03,a[3],.05,HM.rubber(),a[0]+a[2]/2,a[1],-D/2);e.flush()})}
 box(g,W,t,D,shell,0,-t/2,0);
 if(c.look==='open'){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(a=>box(g,.14,H,.14,shell,a[0]*W/2,H/2,a[1]*D/2));box(g,W,.14,.14,shell,0,H,D/2);box(g,W,.14,.14,shell,0,H,-D/2)}
 else{const top=box(g,W,t,D,shell,0,H+t/2,0);act(top,cfn,c.name);const side=box(g,t,H,D,shell,-W/2-t/2,H/2,0);act(side,cfn,c.name);
  if(c.look==='mesh'){const pt=cached('perf'+D.toFixed(1)+'x'+H.toFixed(1),()=>{const t=perfTex().clone();t.needsUpdate=true;t.repeat.set(D*.36,H*.36);return t});const pm=new THREE.MeshStandardMaterial({color:C(col),metalness:.5,roughness:.45,alphaMap:pt,alphaTest:.5,side:THREE.DoubleSide});const pl=mesh(new THREE.PlaneGeometry(D,H),pm,g,W/2+.04,H/2,0);pl.rotation.y=Math.PI/2}
  else box(g,.05,H,D,phys('#cfe8ff',{transparent:true,opacity:.14,roughness:.02,metalness:0,clearcoat:1,clearcoatRoughness:0}),W/2,H/2,0);
  // front bezel frame, top vents, rear expansion covers, power-supply inlet plate
  const F=new Bt(g),fr=shell;F.bbox(.1,.2,D+.1,fr,W/2+.06,H-.1,0);F.bbox(.1,.28,D+.1,fr,W/2+.06,.14,0);F.bbox(.1,H,.18,fr,W/2+.06,H/2,D/2-.04);F.bbox(.1,H,.18,fr,W/2+.06,H/2,-D/2+.04);
  for(let i=0;i<11;i++)F.box(.06,.012,D*.64,HM.black(),W/2-.4-i*.16,H+t+.004,0);
  const slotsY=[];for(let i=0;i<7;i++)slotsY.push(H-2.19-i*.222);  for(let i=0;i<7;i++){F.bbox(.03,.2,.62,HM.steel(),-W/2-t-.02,slotsY[i],-D/2+.7);for(let q=0;q<5;q++)F.box(.036,.03,.46,HM.black(),-W/2-t-.025,slotsY[i]-.07+q*.035,-D/2+.7)}
  F.bbox(.04,.34,.62,HM.steel(),-W/2-t-.02,.45,-D/2+.8);
  for(let i=0;i<3;i++)F.cyl(.05,.07,HM.nickel(),W/2+.06,H*.85-i*.18,D/2-.04,'z',10);
  F.flush(cfn,c.name);
  decal(g,'lg'+c.id+col,.9,.2,W/2+.115,.5,0,(g2,W2,H2)=>{g2.fillStyle=lumOf(col)>.6?'#1b1f2a':'#e8ecf5';g2.font='700 '+H2*.55+'px sans-serif';g2.textAlign='center';g2.fillText(c.name.split(' ')[0].toUpperCase().slice(0,10),W2/2,H2*.75)},{transparent:true},[0,Math.PI/2,0])}
 // rubber feet
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(a=>{const f=cyl(g,.22,.2,'#0b0c10',a[0]*(W/2-.4),-t-.1,a[1]*(D/2-.4),'y',16);f.castShadow=false});
 // glow strip + I/O panel + power button
 box(g,.06,H*.7,.04,rgbMat('#31bdf5'),W/2+.02,H/2,D/2+.02);
 const io=new Bt(g);io.bbox(.62,.05,1.3,HM.dark(),W/2-.55,H+t+.02,-.1);[-.5,-.2].forEach(zz=>{io.box(.12,.03,.28,HM.black(),W/2-.55,H+t+.05,zz);io.box(.09,.012,.2,mat('#2563eb'),W/2-.55,H+t+.06,zz)});io.box(.14,.03,.14,HM.black(),W/2-.55,H+t+.05,.12);io.cyl(.03,.03,HM.black(),W/2-.55,H+t+.05,.38,'y',10);io.flush(cfn,c.name);
 const btn=cyl(g,.16,.09,rgbMat(S.power?'#3ee6a8':'#ff5d73'),W/2-.45,H+.12,D/2-.35,'y');act(btn,powerButton,'Power button');mesh(new THREE.TorusGeometry(.19,.025,8,24),HM.nickel(),g,W/2-.45,H+.1,D/2-.35).rotation.x=Math.PI/2;
 // power supply shroud with vents and trim
 if(c.look!=='open'){const sh=new Bt(g),sm=mat('#10131a',{metalness:.5,roughness:.45});sh.bbox(2.3,.07,D-.3,sm,-W/2+1.2,.96,0);sh.bbox(.07,.3,D-.3,sm,-W/2+2.34,.82,0);for(let i=0;i<9;i++)sh.box(.04,.012,D*.5,HM.black(),-W/2+.4+i*.2,1.0,0);sh.box(.5,.012,.018,rgbMat('#31bdf5'),-W/2+1.8,1.0,D/2-.25);sh.flush(cfn,c.name)}
 if((S.dust||0)>.05)box(g,W-.4,.01,D-.2,mat('#8a8578',{transparent:true,opacity:Math.min(.55,S.dust*.6),roughness:1}),0,.012,0);
 // PSU
 const px=-W/2+.85;
 if(S.psu){const body=new Bt(g),k=P[S.psu.id];body.bbox(1.6,.86,1.33,mat(S.psu.color,{metalness:.55,roughness:.45,bumpMap:brushTex(),bumpScale:.05}),px,.45,-D/2+.715);body.box(1.58,.012,1.31,HM.black(),px,.45,-D/2+.715);
  for(let i=0;i<5;i++)body.box(.012,.5,.9,HM.black(),px+.81,.45,-D/2+.8-.2+i*.0+(i-2)*.0);body.flush(()=>select('psu'),k.name);psuDetail(g,px,-D/2+1.58);
  [[-.7,.14],[.7,.14],[-.7,.76],[.7,.76]].forEach((a,i)=>screwAt(g,S.psu,i,px+a[0],a[1],-D/2+1.57,'z'));
  port('pc:ac','ac',g,-W/2-.12,.45,-D/2+.8,-1,0,0,'PSU power inlet')}
 else if(need==='psu')ghost(g,1.6,.86,1.5,px,.45,-D/2+.8,()=>place('psu'),'Put power supply here');
 // drives
 const bays=[[W/2-.85,.28,'hdd'],[W/2-.85,.72,'hdd'],[W/2-.75,2,'ssd'],[W/2-.75,3.1,'ssd']];
 bays.forEach((b,i)=>{const hd=b[2]==='hdd',o=S.drives[i];const s=hd?[1,.28,1.4]:[.7,.95,.09];const z=hd?-D/2+.75:bz+.05;
  const R=new Bt(g);if(hd){R.bbox(1.1,.025,1.5,HM.steel(),b[0],b[1]-.16,z);R.bbox(.025,.34,1.5,HM.steel(),b[0]-.55,b[1]-.02,z);R.bbox(.025,.34,1.5,HM.steel(),b[0]+.55,b[1]-.02,z)}else{R.bbox(.8,1.05,.02,mat('#1c1f29',{metalness:.7,roughness:.5}),b[0],b[1],bz+.005);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>R.cyl(.04,.05,HM.gold(),b[0]+a[0]*.3,b[1]+a[1]*.4,bz+.03,'z',6))}R.flush();
  if(o){buildDrive(g,o,i,b,s,z,hd,()=>select('drive',i));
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
 const b=S.mobo&&P[S.mobo.id],bh=b&&b.form==='mATX'?2.44:3.05,my=H-.3-bh/2;
 if(!b){if(need==='mobo'){const h=P[selInv.id].form==='mATX'?2.44:3.05;ghost(g,2.44,h,.12,mx,H-.3-h/2,bz+.14,()=>place('mobo'),'Motherboard standoffs')}
   const so=new Bt(g);[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]].forEach(a=>{so.cyl(.06,.12,HM.gold(),mx+a[0]*1.08,H-1.85+a[1]*1.3,bz+.05,'z',6)});so.flush()}
 else buildBoard(g,b,mx,my,bh,bz+.14,c,need);
 if(S.panel){const gl=box(g,W,H,.07,mat(c.look==='glass'?'#bfe3ff':col,{transparent:true,opacity:c.look==='glass'?.17:.55}),0,H/2,D/2+.04);act(gl,togglePanel,'Side panel (click to open)');
  const pf=new Bt(g);pf.bbox(W,.12,.1,shell,0,H-.06,D/2+.04);pf.bbox(W,.12,.1,shell,0,.06,D/2+.04);pf.bbox(.12,H,.1,shell,-W/2+.06,H/2,D/2+.04);pf.bbox(.12,H,.1,shell,W/2-.06,H/2,D/2+.04);pf.flush(togglePanel,'Side panel (click to open)');
  [[-1,1],[-1,-1]].forEach(a=>{const k=cyl(g,.11,.14,'#d8dce6',a[0]*(W/2-.2),H/2+a[1]*(H/2-.25),D/2+.11,'z',16);mesh(new THREE.TorusGeometry(.115,.014,6,20),HM.nickel(),g,a[0]*(W/2-.2),H/2+a[1]*(H/2-.25),D/2+.17)})}
 buildWires(g,c,mx,my,bz,bays,px);
 buildLoopHW(g,c,mx,need);
}
