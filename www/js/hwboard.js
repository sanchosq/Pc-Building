// ---- BETA 4: motherboard, CPU, memory, coolers (replaces the simple versions in world.js / detail.js) ----
function boardTex(color,bh){return cached('bt4'+color+bh,()=>{const W=1024,H=Math.round(W*(bh-.05)/2.4),lt=lumOf(color)>.55,ink=lt?'20,26,40':'255,255,255';
 return canvasTex(W,H,(g)=>{const r=rnd((color.charCodeAt(1)*7+color.charCodeAt(4)*3+Math.round(bh*100))|0);
  const X=dx=>(dx+1.2)/2.4*W,Y=dl=>(1-((bh/2-1.525+dl)+(bh-.05)/2)/(bh-.05))*H;g.clearRect(0,0,W,H);
  const line=(a,w)=>{g.strokeStyle=`rgba(${ink},${a})`;g.lineWidth=w};
  // memory bus: dense parallel traces from the CPU to the DIMM slots
  line(.3,1.6);for(let i=0;i<56;i++){const y=Y(.02+i*.023),j=(r()-.5)*.03;g.beginPath();g.moveTo(X(.37),y);g.lineTo(X(.44+r()*.05),y+j*H*.2);g.lineTo(X(.56),y+j*H*.2);g.lineTo(X(.62),y);g.stroke()}
  // PCIe lanes and chipset link
  line(.27,1.7);for(let i=0;i<30;i++){const x=X(-.95+i*.035),y0=Y(-.3);g.beginPath();g.moveTo(x,y0);g.lineTo(x,Y(-.7-r()*.15));g.lineTo(x+(r()*30-5),Y(-.95-r()*.1));g.stroke()}
  for(let i=0;i<24;i++){const y=Y(-.1+i*.018);g.beginPath();g.moveTo(X(-.2),y);g.lineTo(X(.2+r()*.2),y+10);g.lineTo(X(.46),Y(-.8+i*.015));g.stroke()}
  // power planes around the CPU
  line(.2,5);g.strokeRect(X(-.72),Y(1.06),(.98)/2.4*W,(.78)/(bh-.05)*H);
  // vias and pads
  g.fillStyle=`rgba(${ink},.32)`;for(let i=0;i<520;i++){g.beginPath();g.arc(r()*W,r()*H,1.2+r()*1.4,0,6.3);g.fill()}
  g.fillStyle=`rgba(${ink},.4)`;for(let i=0;i<14;i++)for(let j=0;j<14;j++){g.beginPath();g.arc(X(-.3+i*.028),Y(.36+j*.028),1.4,0,6.3);g.fill()}
  // silkscreen
  g.fillStyle=`rgba(${lt?'30,36,52':'235,238,245'},.78)`;g.font='600 12px monospace';
  const T=(t,dx,dl,s)=>{g.font=`600 ${s||12}px monospace`;g.fillText(t,X(dx),Y(dl))};
  T('PCIEX16_1',-1.14,-.36);T('PCIEX1_1',-1.12,-.74);T('M2_1',-.55,.1);T('M2_2',-.55,-.93);T('DDR5_A1',.56,1.5,10);T('DDR5_B1',.9,1.5,10);T('CPU_FAN',.3,1.47,10);T('EATX12V',-1.0,1.5,10);
  T('SATA6G_1-4',.66,-1.5+1.0-.06,10);T('JFP1',.72,-1.43,10);T('JUSB3',.2,-1.43,10);T('CLR_CMOS',-.5,-1.15,9);T('BAT1',-.78,-1.28,9);T('AUDIO',-1.12,-1.14,10);
  g.save();g.translate(X(1.17),Y(.2));g.rotate(-Math.PI/2);g.font='600 11px monospace';g.fillText('ATX_PWR',-30,0);g.restore();
  g.font='700 34px sans-serif';g.fillStyle=`rgba(${lt?'30,36,52':'235,238,245'},.22)`;g.fillText('Rev 1.02',X(-.2),Y(-1.38));
  // board outline
  g.strokeStyle=`rgba(${ink},.25)`;g.lineWidth=3;g.strokeRect(6,6,W-12,H-12)})})}
function lgaTex(){return cached('lga',()=>canvasTex(128,128,(g,W,H)=>{g.fillStyle='#14161b';g.fillRect(0,0,W,H);g.fillStyle='#d9b44a';for(let i=0;i<24;i++)for(let j=0;j<24;j++){g.fillRect(4+i*5,4+j*5,2,2)}}))}
function m2Tex(color,name,gb){return cached('m2'+color+name,()=>canvasTex(512,140,(g,W,H)=>{g.fillStyle='#e9ebf0';g.fillRect(0,0,W,H);g.fillStyle=color;g.fillRect(0,0,W,H*.34);g.fillStyle=lumOf(color)>.55?'#111':'#fff';g.font='700 40px sans-serif';g.fillText(name.replace(/NVMe |Gen\d /,'').slice(0,18),14,H*.24);g.fillStyle='#1a1d27';g.font='600 30px sans-serif';g.fillText((gb>=1000?gb/1000+' TB':gb+' GB')+' · PCIe M.2',14,H*.66);for(let i=0;i<46;i++)g.fillRect(250+i*5+(i%3),H*.74,i%2?2:3,H*.18);g.font='600 18px monospace';g.fillText('S/N 2C8F-'+(gb*7)+'-X',14,H*.92)}))}

function finStack(B,mt,w,h,d,x,y,z,n,axis){ // n fins; axis 'y' stacks fins along y, 'x' along x
 for(let i=0;i<n;i++){const f=(i+.5)/n-.5;if(axis==='y')B.box(w,h/n*.52,d,mt,x,y+f*h,z);else B.box(w/n*.52,h,d,mt,x+f*w,y,z)}}

function buildBoard(g,b,mx,my,bh,z,c,need){
 const o=S.mobo,top=my+bh/2,bot=my-bh/2,L=(dx,dy)=>[mx+dx,top-1.525+dy],fn=()=>select('mobo'),tip=b.name,lt=lumOf(o.color)>.55;
 const pcb=box(g,2.44,bh,.08,o.color,mx,my,z,{roughness:.62});act(pcb,fn,tip);
 mesh(new THREE.PlaneGeometry(2.4,bh-.05),mat('#ffffff',{map:boardTex(o.color,bh),roughness:.5,metalness:.1,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),g,mx,my,z+.0442);
 const B=new Bt(g),hsC=mix(o.color,lt?'#ffffff':'#a8aec0',lt?.25:.42);
 const hs=mat(hsC,{metalness:.88,roughness:.3,bumpMap:brushTex(),bumpScale:.05}),hsD=mat(shade(hsC,.5),{metalness:.85,roughness:.38}),
  chip=HM.chip(),gold=HM.gold(),stl=HM.steel(),cap=HM.capTop(),pla=HM.plastic(),cr=HM.cream(),acc=rgbMat('#b64ff0'),acc2=rgbMat('#31bdf5');
 // --- VRM heatsinks: fin stacks under angled covers, joined by a heat pipe
 let [x,y]=L(-.96,.64);finStack(B,hsD,.44,.72,.17,x,y,z+.13,9,'y');B.bbox(.46,.74,.05,hs,x,y,z+.065);B.bbox(.46,.2,.07,hs,x,y+.27,z+.25);B.bbox(.46,.12,.05,hs,x,y-.31,z+.23);
 B.box(.035,.5,.02,acc,x-.1,y-.02,z+.215);B.box(.2,.02,.02,hsD,x+.08,y+.12,z+.29);
 [x,y]=L(-.3,1.18);finStack(B,hsD,1.0,.22,.17,x,y,z+.13,12,'x');B.bbox(1.02,.06,.05,hs,x,y-.12,z+.2);B.bbox(.5,.24,.06,hs,x-.26,y,z+.27);B.box(.4,.03,.02,acc,x-.26,y,z+.31);
 B.cyl(.03,.98,HM.nickel(),x,y+.115,z+.2,'x',10);
 // chokes, capacitors and MOSFETs between the sinks and the socket
 const [cx,cy]=L(.05,.7);
 for(let r=0;r<6;r++){const yy=cy-.34+r*.135;B.bbox(.12,.1,.095,chip,cx-.55,yy,z+.095);B.cyl(.035,.11,cap,cx-.4,yy,z+.095,'z',10);B.cyl(.036,.015,pla,cx-.4,yy,z+.15,'z',10);B.bbox(.12,.1,.095,chip,cx-.3,yy,z+.095)}
 for(let i=0;i<9;i++){B.box(.06,.03,.03,chip,cx-.6+i*.12,cy+.36,z+.065);B.cyl(.03,.09,cap,cx-.58+i*.12,cy+.45,z+.09,'z',10)}
 // --- DIMM slots
 for(let i=0;i<4;i++){const [rx,ry]=L(.66+i*.13,.7);B.bbox(.062,1.4,.09,i%2?HM.plastic():mat('#cfd2da',{metalness:.3,roughness:.5}),rx,ry,z+.075);
  B.box(.03,.04,.1,pla,rx,ry,z+.075);[1,-1].forEach(s=>{B.bbox(.045,.12,.1,cr,rx,ry+s*.72,z+.09);B.box(.04,.03,.12,cr,rx,ry+s*.69,z+.13)})}
 // --- 24-pin and 8-pin power sockets with pin holes
 const [px,py]=[mx+1.12,my+.2];B.bbox(.15,.82,.22,cr,px,py,z+.12);B.box(.03,.78,.03,pla,px+.085,py,z+.18);for(let r=0;r<12;r++)for(let k=0;k<2;k++)B.box(.045,.04,.02,chip,px-.03+k*.06,py-.34+r*.062,z+.232);
 const [ex,ey]=[mx-.6,top-.1];B.bbox(.55,.15,.22,cr,ex,ey,z+.12);for(let r=0;r<2;r++)for(let k=0;k<4;k++)B.box(.06,.045,.02,chip,ex-.19+k*.126,ey-.035+r*.07,z+.232);B.box(.5,.03,.03,pla,ex,ey+.085,z+.18);
 [[mx+.45,top-.08],[mx-.05,bot+.1],[mx+.1,top-.08]].forEach((a,i)=>{B.bbox(.2,.09,.1,i?pla:cr,a[0],a[1],z+.09);for(let k=0;k<4;k++)B.box(.03,.04,.02,gold,a[0]-.07+k*.047,a[1],z+.145)});
 // --- bottom edge: headers, SATA ports, codec, audio capacitors, battery, BIOS chip
 for(let i=0;i<4;i++){const sy=bot+.6+i*.105;B.bbox(.22,.09,.1,pla,mx+1.04,sy,z+.09);B.box(.14,.03,.03,gold,mx+1.0,sy,z+.145);B.box(.04,.09,.03,chip,mx+1.12,sy,z+.12)}
 B.bbox(.52,.12,.14,pla,mx+.95,bot+.12,z+.1);for(let r=0;r<2;r++)for(let k=0;k<9;k++)B.box(.02,.02,.04,gold,mx+.73+k*.05,bot+.09+r*.05,z+.19);
 for(let i=0;i<6;i++)B.cyl(.034,.1,mat('#caa24a',{metalness:.9,roughness:.35}),mx-1.0+i*.085,bot+.64,z+.09,'z',10);
 B.bbox(.2,.2,.04,chip,mx-.62,bot+.72,z+.06);B.bbox(.13,.09,.04,chip,mx+.25,bot+.3,z+.06);
 B.cyl(.19,.05,HM.dark(),mx-.55,bot+.35,z+.065,'z',20);B.cyl(.15,.06,HM.nickel(),mx-.55,bot+.35,z+.09,'z',20);
 // --- chipset heatsink
 const hx=mx+.7,hy=bot+.45;B.bbox(.52,.52,.1,hs,hx,hy,z+.1);for(let i=0;i<5;i++)B.box(.46,.022,.07,hsD,hx,hy-.16+i*.08,z+.175);B.box(.4,.035,.02,acc2,hx,hy+.21,z+.155);
 // --- PCIe slots: reinforced x16, plus a short x1
 const [sx,sy]=L(-.3,-.36);B.bbox(1.0,.075,.1,stl,sx,sy,z+.085);B.box(.96,.035,.12,HM.black(),sx,sy,z+.09);B.box(.05,.12,.1,pla,sx+.5,sy,z+.1);B.box(.06,.09,.05,pla,sx-.5,sy,z+.12);
 B.bbox(.42,.06,.08,pla,sx-.55,sy-.5,z+.08);B.box(.38,.025,.1,HM.black(),sx-.55,sy-.5,z+.085);
 B.flush(fn,tip);
 // (screws / lever / socket live outside the batch so they can be clicked)
 [[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]].forEach((a,i)=>screwAt(g,o,i,mx+a[0]*1.12,my+a[1]*(bh/2-.1),z+.07,'z'));
 // --- CPU socket: steel frame, pin field, load plate bars and the lever
 const S2=new Bt(g);S2.bbox(.68,.68,.05,stl,cx,cy,z+.065);S2.bbox(.62,.08,.04,stl,cx,cy+.27,z+.1);S2.bbox(.62,.08,.04,stl,cx,cy-.27,z+.1);S2.bbox(.08,.5,.04,stl,cx-.27,cy,z+.1);S2.bbox(.08,.5,.04,stl,cx+.27,cy,z+.1);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>S2.cyl(.035,.03,HM.nickel(),cx+a[0]*.31,cy+a[1]*.31,z+.095,'z',8));S2.flush(fn,tip);
 const lga=mesh(new THREE.PlaneGeometry(.46,.46),new THREE.MeshStandardMaterial({map:lgaTex(),roughness:.5,metalness:.4}),g,cx,cy,z+.092);
 const lever=group(g,cx+.38,cy-.32,z+.1);if(S.lever)lever.rotation.x=1.25;const lb=new Bt(lever);lb.cyl(.02,.64,HM.steel(),0,.32,0,'y',8);lb.cyl(.025,.12,HM.steel(),0,.64,.0,'x',8);lb.flush();
 if(!S.cooler){const h=box(lever,.14,.1,.08,'#ffbc2e',0,.66,0);act(h,toggleLever,'CPU socket lever')}
 if(S.cpu){const q=group(g,cx,cy,z+.12);q.rotation.z=S.cpu.rot*Math.PI/2;const Q=new Bt(q);Q.bbox(.56,.56,.025,mat('#1f6b45',{roughness:.55,metalness:.1}),0,0,-.04);
  Q.bbox(.46,.46,.06,mat('#c9ced8',{metalness:.92,roughness:.2,bumpMap:brushTex(),bumpScale:.05}),0,0,0);Q.box(.5,.05,.05,mat('#c9ced8',{metalness:.9,roughness:.25}),0,.24,-.005);
  for(let i=0;i<6;i++){Q.box(.025,.02,.012,chip,-.22+i*.02,-.27,-.026);Q.box(.025,.02,.012,chip,.1+i*.02,.27,-.026)}Q.flush(()=>select('cpu'),P[S.cpu.id].name);
  decal(q,'cpu'+S.cpu.id,.4,.4,0,0,.032,(g2,W,H)=>{g2.fillStyle='rgba(30,34,46,.8)';g2.font='700 '+Math.round(H*.1)+'px sans-serif';g2.textAlign='center';g2.fillText(P[S.cpu.id].name.replace(/.*class /,'').slice(0,16),W/2,H*.4);g2.font='600 '+Math.round(H*.065)+'px monospace';g2.fillText(P[S.cpu.id].socket+' · '+P[S.cpu.id].cores+'C · '+P[S.cpu.id].ghz+'GHz',W/2,H*.56);g2.fillText('TAIWAN  L1A2-'+P[S.cpu.id].cores*113,W/2,H*.7)},{transparent:true,roughness:.4,metalness:.5});
  const tri=new THREE.Shape();tri.moveTo(-.28,-.28);tri.lineTo(-.15,-.28);tri.lineTo(-.28,-.15);mesh(new THREE.ShapeGeometry(tri),glow('#ffbc2e'),q,0,0,.04)}
 else if(need==='cpu')ghost(g,.54,.54,.12,cx,cy,z+.13,()=>place('cpu'),'CPU socket');
 if(S.paste&&S.cpu&&!S.cooler){const m=cyl(g,.04+S.paste.amt*.19,.04,P[S.paste.id].color,cx,cy,z+.18,'z');act(m,()=>select('paste'),'Thermal paste')}
 if(S.cpu&&!S.paste&&need==='paste')ghost(g,.3,.3,.08,cx,cy,z+.2,()=>place('paste'),'Apply paste here');
 // --- cooler
 if(S.cooler){const k=P[S.cooler.id],col=S.cooler.color,cfn=()=>select('cooler');
  if(k.type==='air')buildAirCooler(g,k,col,cx,cy,z,cfn);else if(k.type==='block')buildBlock(g,S.cooler,cx,cy,z);else buildAIO(g,c,mx,k,col,cx,cy,z,cfn);
  const o2=S.cooler;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach((a,i)=>screwAt(g,o2,i,cx+a[0]*.43,cy+a[1]*.46,z+.3,'z'))}
 else if(need==='cooler')ghost(g,.8,.85,.8,cx,cy,z+.55,()=>place('cooler'),'Mount cooler on CPU');
 // --- memory
 for(let i=0;i<4;i++){const [rx,ry]=L(.66+i*.13,.7);const s=S.ram[i];
  if(s){const k=P[s.id],seat=s.screws[0],zz=z+.27+(1-seat)*.12;const m=group(g,rx,ry,zz),M=new Bt(m),sp=mat(s.color,{metalness:.7,roughness:.3,bumpMap:brushTex(),bumpScale:.04});
   M.bbox(.016,1.33,.3,HM.chip(),0,0,0);M.bbox(.02,1.33,.29,sp,-.019,0,0);M.bbox(.02,1.33,.29,sp,.019,0,0);M.box(.06,1.3,.012,sp,0,0,.15);
   for(let t=0;t<11;t++)M.box(.05,.07,.045,sp,0,-.58+t*.116,.16);M.box(.052,1.0,.01,rgbMat(s.color),0,0,-.1);
   M.flush(()=>select('ram',i),k.name);
   const lg=mesh(rgeo(.066,1.2,.05),rgbMat(s.color),m,0,0,.18);lg.userData.fn=()=>select('ram',i);lg.userData.tip=k.name;
   if(seat<1){const gh=box(g,.12,1.35,.4,glow('#ffbc2e',{transparent:true,opacity:.28,depthWrite:false}),rx,ry,zz+.05);gh.userData.screw={obj:s,i:0,head:m,label:'press'};gh.userData.tip='Hold to press the stick in until it clicks'}}
  else if(need==='ram')ghost(g,.09,1.35,.3,rx,ry,z+.25,()=>place('ram',i),`RAM slot ${['A1','A2','B1','B2'][i]}${i%2?' (recommended)':''}`)}
 // --- M.2 slots
 [[0,-.02],[.05,-1.05]].forEach((q,i)=>{const [nx,ny]=L(q[0]-.1,q[1]);const o2=S.nvme[i],K=new Bt(g);K.bbox(.12,.26,.08,HM.black(),nx-.46,ny,z+.07);K.box(.05,.2,.06,gold,nx-.5,ny,z+.1);K.cyl(.05,.05,gold,nx+.47,ny,z+.07,'z',6);K.flush();
  if(o2){const k=P[o2.id],m=group(g,nx,ny,z+.1),M=new Bt(m),hsk=/Heatsink|Gen5/.test(k.name);M.bbox(.82,.23,.018,mat('#14171d',{roughness:.5}),0,0,0);
   if(hsk){M.bbox(.8,.22,.07,mat(shade(o2.color,.9),{metalness:.85,roughness:.32,bumpMap:brushTex(),bumpScale:.05}),0,0,.04);for(let t=0;t<7;t++)M.box(.04,.2,.03,HM.dark(),-.3+t*.1,0,.08)}
   else{M.bbox(.2,.16,.014,HM.chip(),-.2,0,.016);M.bbox(.2,.16,.014,HM.chip(),.08,0,.016);M.bbox(.1,.1,.014,HM.chip(),.3,0,.016);M.box(.78,.2,.002,mat('#e9ebf0',{roughness:.5}),0,0,.026)}
   M.flush(()=>select('nvme',i),k.name);if(!hsk)decal(m,'m2'+o2.id,.78,.2,0,0,.031,m2Tex(o2.color,k.name,k.gb)&&((g2,W,H)=>{g2.drawImage(m2Tex(o2.color,k.name,k.gb).image,0,0,W,H)}),null);
   screwAt(g,o2,0,nx+.47,ny,z+.14,'z')}
  else if(need==='nvme')ghost(g,.85,.24,.12,nx,ny,z+.14,()=>place('nvme',i),'M.2 slot '+(i+1))});
 // --- graphics card
 const gy=sy-.27,x0=mx-1.22;
 if(S.gpu){const k=P[S.gpu.id];buildGPU(g,k,S.gpu,x0,gy,z);
  ['dp','dp2','hdmi',k.dvi?'dvi':'dp3'].forEach((n,i)=>{const ty=n.replace(/\d/,'');port('pc:gpu_'+n,ty,g,-c.W/2-.12,gy,z+.25+i*.27,-1,0,0,'Graphics card '+ty.toUpperCase())})}
 else if(need==='gpu'){const k=P[selInv.id];ghost(g,k.len,.46,1.05,x0+k.len/2,gy,z+.62,()=>place('gpu'),'PCIe x16 slot')}
 // --- rear I/O shield with ports
 const io=[['usb2a','usb2','USB 2.0'],['usb2b','usb2','USB 2.0'],['usb3a','usb3','USB 3.0'],['usb3b','usb3','USB 3.0'],['usbc','usbc','USB-C'],['hdmi','hdmi','Motherboard HDMI'],['dp','dp','Motherboard DisplayPort'],['lan','lan','Ethernet (LAN)']];if(b.vga)io.push(['vga','vga','Motherboard VGA']);
 const shield=box(g,.04,1.35,.75,mat('#12141a',{metalness:.6,roughness:.4}),-c.W/2-.1,top-.75,z+.3);
 io.forEach((a,i)=>port('pc:'+a[0],a[1],g,-c.W/2-.14,top-.2-Math.floor(i/2)*.25,z+.13+(i%2)*.32,-1,0,0,a[2]));
 const au=new Bt(g);for(let i=0;i<3;i++)au.cyl(.045,.05,[mat('#2fa84a'),mat('#e86aa6'),mat('#3ba0e6')][i],-c.W/2-.14,top-1.1+i*.0,z+.1+i*.22,'x',12);au.flush();
}

// ================= CPU coolers =================
function buildAirCooler(g,k,col,cx,cy,z,fn){
 const B=new Bt(g),tip=k.name,al=mat('#c9ced8',{metalness:.9,roughness:.34,bumpMap:brushTex(),bumpScale:.03}),cap=mat(col,{metalness:.65,roughness:.32,bumpMap:brushTex(),bumpScale:.05}),
  cu=HM.nickel(),dk=HM.plastic(),fr=lumOf(col)>.75?'#e8ecf5':'#171a22';
 if(k.cap<100){ // stock puck: mounting frame, radial fin ring, small fan
  B.bbox(.9,.94,.05,dk,cx,cy,z+.24);B.cyl(.38,.1,cu,cx,cy,z+.2,'z',24);
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2;B.box(.15,.026,.3,al,cx+Math.cos(a)*.3,cy+Math.sin(a)*.3,z+.42,0,0,a)}
  B.cyl(.2,.3,al,cx,cy,z+.4,'z',16);B.flush(fn,tip);fanMesh(g,.3,col,cx,cy,z+.62,'z').traverse(m=>{if(m.isMesh)act(m,fn,tip)});return}
 const dual=k.size>1.2,w=dual?.44:.52,fy=.96,hz=.9+.35*k.size,fz=z+.5,n=Math.round((hz-.22)/.048);
 const towers=dual?[cx-.4,cx+.27]:[cx];
 B.bbox(.9,.94,.05,dk,cx,cy,z+.24);B.bbox(.58,.58,.08,cu,cx,cy,z+.19);B.box(.6,.03,.1,cu,cx,cy,z+.2);
 towers.forEach(tx=>{for(let i=0;i<n;i++)B.box(w,fy,.02,al,tx,cy,fz+.05+i*.048);B.bbox(w+.04,fy+.04,.05,cap,tx,cy,fz+n*.048+.09);B.bbox(w+.02,fy+.02,.045,cap,tx,cy,fz+.015);
  [[-.13,-.3],[.13,-.3],[-.13,0],[.13,0],[-.13,.3],[.13,.3]].forEach(p=>B.cyl(.04,.4,cu,tx+p[0]*(w/.52),cy+p[1],z+.4,'z',8))});
 B.flush(fn,tip);
 const fz2=fz+(n*.048+.1)/2,front=towers[towers.length-1]+w/2+.13;
 const lbl=decal(g,'tw'+k.id+col,.36,.12,towers[towers.length-1],cy,fz+n*.048+.121,(g2,W,H)=>{g2.fillStyle=lumOf(col)>.6?'#161a24':'#f2f4fa';g2.font='700 '+Math.round(H*.6)+'px sans-serif';g2.textAlign='center';g2.fillText(k.name.split(' ').slice(0,2).join(' ').toUpperCase().slice(0,14),W/2,H*.7)});
 [lbl].forEach(m=>{act(m,fn,tip)});
 fanMesh(g,.43,col,front,cy,fz2,'x').traverse(m=>{if(m.isMesh)act(m,fn,tip)});
 if(dual)fanMesh(g,.43,col,(towers[0]+towers[1])/2+.01,cy,fz2,'x').traverse(m=>{if(m.isMesh)act(m,fn,tip)});
 // fan wire clips
 [[-1],[1]].forEach(s=>{const c=new Bt(g);c.box(.012,.012,hz*.8,HM.steel(),front-.12,cy+s[0]*.42,fz2);c.flush()})}

function buildAIO(g,c,mx,k,col,cx,cy,z,fn){
 const tip=k.name,B=new Bt(g),cap=mat(col,{metalness:.6,roughness:.3,bumpMap:brushTex(),bumpScale:.04});
 B.bbox(.9,.94,.05,HM.plastic(),cx,cy,z+.24);B.cyl(.4,.32,mat('#15171e',{metalness:.5,roughness:.4}),cx,cy,z+.42,'z',32);B.cyl(.36,.05,cap,cx,cy,z+.6,'z',32);B.cyl(.28,.03,HM.mirror(),cx,cy,z+.63,'z',32);
 B.flush(fn,tip);mesh(new THREE.TorusGeometry(.31,.022,8,40),rgbMat('#31bdf5'),g,cx,cy,z+.64);
 if(k.size>=3&&k.id==='k8'){decal(g,'lcd'+col,.4,.4,cx,cy,z+.648,(g2,W,H)=>{const gr=g2.createRadialGradient(W/2,H/2,5,W/2,H/2,W/2);gr.addColorStop(0,'#7b3ff2');gr.addColorStop(1,'#0b0d1c');g2.fillStyle=gr;g2.beginPath();g2.arc(W/2,H/2,W/2,0,7);g2.fill();g2.fillStyle='#fff';g2.font='700 '+W*.22+'px sans-serif';g2.textAlign='center';g2.fillText('42°C',W/2,H*.56)},{transparent:true})}
 else decal(g,'tide'+col+k.id,.36,.12,cx,cy,z+.648,(g2,W,H)=>{g2.fillStyle='#161a24';g2.font='700 '+H*.7+'px sans-serif';g2.textAlign='center';g2.fillText('TIDE',W/2,H*.75)},{transparent:true});
 // radiator on the roof of the case: fin core, end tanks, fittings, fans
 const n=k.size,rw=n*1.02+.1,ry=c.H-.2,rx=Math.min(mx,0),R=new Bt(g);
 const core=mesh(rgeo(rw-.3,.22,1),new THREE.MeshStandardMaterial({color:C('#d8dce6'),map:finTex(),metalness:.75,roughness:.45}),g,rx,ry,-.05);act(core,fn,tip);
 R.bbox(.16,.26,1.04,mat('#12141b',{metalness:.5,roughness:.45}),rx-rw/2+.06,ry,-.05);R.bbox(.16,.26,1.04,mat('#12141b',{metalness:.5,roughness:.45}),rx+rw/2-.06,ry,-.05);
 R.cyl(.06,.1,HM.nickel(),rx+rw/2-.06,ry-.0,-.05+.55,'z',12);R.cyl(.06,.1,HM.nickel(),rx+rw/2-.06,ry,-.05-.55,'z',12);R.bbox(rw,.03,1.04,mat('#12141b',{metalness:.6,roughness:.4}),rx,ry+.12,-.05);R.flush(fn,tip);
 for(let i=0;i<n;i++)fanMesh(g,.46,col,rx-rw/2+.55+i*1.02,ry-.27,-.05,'y');
 [-.12,.12].forEach(d=>{const p0=[cx+d,cy+.2,z+.5],p3=[rx+rw/2-.06,ry-.05,-.05+(d<0?-.55:.55)];const pts=[p0,[cx+d+.15,cy+.5,z+.9],[cx+d*3,cy+1.2,z+.9],[(cx+p3[0])/2,ry-.6,(z+.6+p3[2])/2],p3];
  sleeve(g,pts,'#16181f',.12,0,fn,tip)})}
