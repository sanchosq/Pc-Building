// Extra hardware detail: parts you can see once the side panel is off.
function boardDetail(g,o,mx,my,bh,top,z){
 const Lp=(dx,dy)=>[mx+dx,top-1.525+dy],dark='#0b0c10';
 const art=mat('#ffffff',{map:pcbTex(o.color),roughness:.5,metalness:.1,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 mesh(new THREE.PlaneGeometry(2.4,bh-.05),art,g,mx,my,z+.0442);
 // VRM heatsink fins
 let [x,y]=Lp(-.95,.95);for(let i=0;i<7;i++)box(g,.4,.014,.37,dark,x,y-.4+i*.13,z+.2);
 [x,y]=Lp(-.3,1.34);for(let i=0;i<8;i++)box(g,.012,.22,.24,dark,x-.38+i*.11,y,z+.13);
 // chipset heatsink with fins and a light strip
 const hx=mx+.7,hy=my-bh/2+.45;
 box(g,.5,.5,.15,mat(o.color,{metalness:.75,roughness:.3}),hx,hy,z+.12);
 for(let i=0;i<4;i++)box(g,.42,.012,.16,dark,hx,hy-.17+i*.11,z+.14);
 box(g,.4,.035,.02,rgbMat('#31bdf5'),hx,hy+.21,z+.2);
 // capacitors around the CPU
 const [cx,cy]=Lp(.05,.7);
 const cap=(x,y)=>{cyl(g,.04,.11,'#9aa0ac',x,y,z+.1,'z',10);cyl(g,.041,.02,'#22252e',x,y,z+.155,'z',10)};
 for(let i=0;i<7;i++)cap(cx-.6,cy-.5+i*.16);
 for(let i=0;i<5;i++)cap(cx-.4+i*.2,cy+.5);
 // DIMM latches
 for(let i=0;i<4;i++){const [rx,ry]=Lp(.66+i*.13,.7);box(g,.04,.1,.1,'#e8e8e8',rx,ry+.72,z+.09);box(g,.04,.1,.1,'#e8e8e8',rx,ry-.72,z+.09)}
 // power connectors, front panel header, battery
 box(g,.14,.8,.22,'#ece9df',mx+1.12,my+.2,z+.12);
 box(g,.55,.14,.22,'#ece9df',mx-.6,top-.1,z+.12);
 box(g,.5,.1,.14,'#101114',mx+.95,my-bh/2+.12,z+.09);
 cyl(g,.15,.05,mat('#c9ced8',{metalness:.9,roughness:.25}),mx-.55,my-bh/2+.35,z+.08,'z',20);
}
function gpuDetail(g,k,q,x0,gy,z){const gx=x0+k.len/2;
 box(g,.38,.1,.22,'#14161c',x0+k.len*.82,gy+.31,z+.66);
 box(g,k.len*.96,.025,.05,rgbMat(q.color),gx,gy+.29,z+1.02);
 for(let i=0;i<6;i++)box(g,.012,.34,.02,'#08090c',x0+k.len-.28+i*.045,gy,z+1.16);
}
function psuDetail(g,px,fz){const cx=px+.42,m=mat('#2b2e38',{metalness:.8,roughness:.35});
 [.34,.24,.14].forEach(r=>mesh(new THREE.TorusGeometry(r,.012,6,40),m,g,cx,.45,fz));
 for(let i=0;i<4;i++){const s=group(g,cx,.45,fz);s.rotation.z=i*Math.PI/4;box(s,.012,.68,.012,m,0,0,0)}
}
