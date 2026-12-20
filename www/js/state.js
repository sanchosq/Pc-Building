const KEY='rigworkshop_beta3';
function fresh(){return{room:0,wall:null,floor:null,inv:[],desk:null,case:null,mobo:null,psu:null,cpu:null,paste:null,cooler:null,ram:[null,null,null,null],gpu:null,nvme:[null,null],drives:[null,null,null,null],fans:{},monitor:null,keyboard:null,mouse:null,router:null,usb:null,sockets:[],cables:[],wires:{},panel:false,cableColor:'#31bdf5',wireColor:'#ffc21a',rgb:'static',power:false,lever:false,os:null,hz:60,driver:false,oc:{mult:0,volt:1.2,core:0,mem:0,xmp:false},paint:{},uid:1,sound:true,ambient:22,dust:0}}
let S=fresh();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.ram)S=Object.assign(fresh(),s,{power:false})}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const DEF={monitor:[-1.5,-11.8],keyboard:[-1.5,-7.6],mouse:[2,-7.6],router:[-7.6,-11.6],case:[6,-10.6]};
function inst(it,extra){return Object.assign({id:it.id,color:it.color,uid:it.uid,lot:it.lot||1},extra)}
const screws=n=>Array(n).fill(0);
const tight=o=>o&&o.screws.every(v=>v>=1);
const deskTop=7.5;
