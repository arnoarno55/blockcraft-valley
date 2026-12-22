'use strict';
function garden(){
 const planters=new Map();
 function add(x,z,y,fn,top=true){
  const k=key(x,y,z);
  if(!planters.has(k))planters.set(k,[]);
  planters.get(k).push({fn,top});
 }
 function detail(x,y,z,fn,top=false){add(x,z,y,fn,top)}
 for(let z=-15;z<=15;z++)for(let x=-15;x<=15;x++){
  let y=ground(x,z);
  if(y<0||at(x,y+1,z)||Math.abs(z)<1&&Math.abs(x)<6)continue;
  if(x>=2&&x<=5&&z>=-1&&z<=1)continue;
  if(x>=5&&x<=10&&z>=-8&&z<=-3)continue;
  const p=rand(),seed=~~(rand()*9999);
  if(p<.45)continue;
  add(x,z,y,b=>{
    const r=seedRand(seed);
    let xx=x+r()*.61-.3,zz=z+r()*.61-.3;
    for(let i=-1;i<=1;i++){
     let h=.11+r()*.21;
     b.box(xx+i*.085,y+h/2,zz+r()*.13,.058,h,.064,['#63ac31','#8fcc32','#559b32'][i+1])
    }
    if(p<.60||p>.97){
     let h=.26+r()*.3,col=['#ff7084','#ffbd2c','#fffbe1','#f06d54','#fffce5','#c992fe'][~~(r()*6)];
     b.box(xx,y+h/2,zz,.055,h,.05,'#438d39').box(xx-.07,y+h*.5,zz,.16,.068,.09,'#6bb439');
     for(let a of [-1,1])for(let d of [-1,1])b.box(xx+a*.067,y+h,zz+d*.067,.13,.14,.13,col);
     b.box(xx,y+h+.03,zz,.15,.16,.15,'#ffbe32')
    }else if(p>.91){
     for(let i=0;i<2;i++){
      let k=i===0?1:.65,a=xx+i*.27,c=zz+i*.18;
      b.box(a,y+.12*k,c,.15*k,.24*k,.15*k,'#ffecc0').box(a,y+.27*k,c,.39*k,.16*k,.39*k,'#e95037').box(a,y+.37*k,c,.22*k,.06*k,.22*k,'#fff4d9')
     }
    }
  })
 }
 for(let x=3;x<=4;x++)for(let z=-1;z<=1;z++)add(x,z,0,b=>{
   b.box(x,.016,z,.999,.036,.999,'#9e6239','soil');
   for(let j of [-.24,.24]){
    let a=x+j;
    b.box(a,.15,z,.22,.28,.22,'#ff8023').box(a,.29,z,.31,.19,.31,'#ff9526').box(a-.01,.36,z,.25,.09,.25,'#ffb435');
    b.box(a,.54,z,.09,.39,.09,'#4caa36').box(a-.082,.51,z,.08,.23,.14,'#8ad12e').box(a+.085,.54,z,.08,.29,.12,'#63bb32')
   }
 });
 for(let z=-1;z<=1;z++)add(5,z,0,b=>{
  b.box(5,.42,z,.18,.84,.18,'#bd753d').box(5,.85,z,.21,.07,.21,'#f6c379');
  b.box(5,.3,z,.12,.12,1,'#df9b51').box(5,.61,z,.12,.12,1,'#eaae64')
 });
 for(let z of [-2,2])for(let x=3;x<=5;x++)add(x,z,0,b=>{
  b.box(x,.42,z,.18,.84,.18,'#bd753d').box(x,.85,z,.21,.07,.21,'#f6c379');
  b.box(x,.3,z,1,.12,.12,'#df9b51').box(x,.61,z,1,.12,.12,'#eaae64')
 });
 // The cottage looks out over a trail down to the brook.
 for(let z of [-7,-8])detail(10,3,z,b=>{
   b.box(9.48,2.66,z,.16,1.02,.84,'#673c2c').box(9.38,2.66,z,.07,.86,.7,'#ffca58');
   b.box(9.32,2.66,z,.052,.86,.08,'#ffffdd').box(9.25,2.04,z,.43,.24,.94,'#c16a38');
   for(let i=-1;i<=1;i++)b.box(9.26,2.27,z+i*.29,.2,.27,.24,'#57802b').box(9.19,2.47,z+i*.29,.21,.17,.2,i?'#ff7183':'#fff1cc')
 });
 detail(11,8,-8,b=>b.box(11,8.03,-8,1.18,.2,1.18,'#7d4634'));
 for(const [x,z] of [[12,-5],[11,-5],[11,-4],[10,-4],[10,-3],[9,-3],[8,-3],[7,-3],[7,-2],[7,-1],[6,-1],[6,0]]){
   let y=ground(x,z);
   add(x,z,y,b=>b.box(x,y+.008,z,.95,.033,.96,'#edc587','sand').box(x+.24,y+.03,z+.22,.25,.039,.14,'#c69155'))
 }
 for(let x of [11,13])detail(x,3,-6,b=>{
  b.box(x,2.58,-5.48,.84,.9,.11,'#623927').box(x,2.58,-5.41,.68,.76,.05,'#83dcee').box(x,2.58,-5.37,.07,.8,.04,'#fff4d0');
  b.box(x,2.07,-5.37,.92,.13,.36,'#d38d4d');
 });
 detail(12,4,-6,b=>{
  b.box(12,1.97,-5.91,.95,1.94,.12,'#247e89').box(12,2.53,-5.83,.45,.5,.05,'#ffde77').box(12.3,1.8,-5.81,.09,.09,.1,'#ffd445')
 });
 detail(12,6,-6,b=>b.box(12,5.35,-5.48,.72,.72,.12,'#844d2a').box(12,5.35,-5.38,.5,.5,.06,'#ffd568'));
 for(let z of [-8,-4,-3,2,4,7,8,11]){
   let x=brook(z)+(z%2?1:-1);
   add(x,z,-1,b=>{
    b.box(x,-.42,z,.57,.055,.5,'#61b53c').box(x+.18,-.42,z+.23,.3,.055,.2,'#78c83d');
    if(z%2===0)b.box(x,-.35,z,.23,.11,.23,'#ff9cbc').box(x,-.28,z,.12,.07,.12,'#ffdd72')
   })
 }
 for(let z of [-6,-2,3,5,9,-10]){
  let x=brook(z)+(z%2?-1:1);
  add(x,z,-1,b=>{for(let i=0;i<4;i++){
   let a=x-.17+i*.12,h=.38+.23*(i%3);
   b.box(a,h/2-.45,z+.06*(i%2),.08,h,.08,'#8fca3d');
   if(i%3)b.box(a,h-.36,z+.06*(i%2),.11,.27,.11,'#ad6035')
  }})
 }
 // Regenerate the little plants only when their supporting block changes.
 let mesh;
 return function redraw(){
  dispose(mesh);
  let b=new Batch();
  for(const [k,items] of planters){
   if(!field.has(k)||changes.has(k))continue;
   let [x,y,z]=k.split(',').map(Number);
   for(let {fn,top} of items)if(!top||!at(x,y+1,z))fn(b)
  }
  mesh=b.mesh(scene)
 }
}
const pip=new T.Group(),head=new T.Group(),ears=[],paws=[];
let eyes,shade,duck,smoke=[],petUntil=0;
function makePip(){
 scene.add(pip);pip.add(head);
 const fur='#fffaf0',cream='#f0e3d9',pink='#ffa2aa',ink='#2a2132';
 let body=new Batch();
 body.box(0,.44,-.09,.81,.71,.77,fur).box(0,.45,-.225,.87,.59,.6,cream).box(0,.44,-.58,.32,.31,.32,fur);
 body.box(0,.715,.01,.85,.16,.78,'#199da6').box(0,.608,.409,.37,.12,.09,'#20b9bc').box(0,.524,.41,.18,.07,.09,'#259aa6');
 for(let s of [-1,1]){
   body.box(s*.325,.17,-.1,.35,.31,.56,cream).box(s*.34,.105,.19,.32,.21,.43,fur);
   let paw=new Batch().box(0,0,0,.215,.3,.235,fur).box(0,-.12,.03,.223,.12,.243,cream).mesh(pip,lit,false);
   paw.position.set(.205*s,.27,.325);paws.push(paw);
 }
 body.mesh(pip,lit,false);
 head.position.set(0,1.08,.115);
 const face=new Batch().box(0,0,0,1.016,.737,.789,fur).box(0,-.075,.01,1.093,.487,.71,fur);
 const eye=new Batch();
 for(let s of [-1,1]){
  face.box(s*.378,-.136,.398,.188,.108,.037,pink);
  eye.box(s*.256,.02,.406,.144,.204,.052,ink).box(s*.256-.026,.071,.437,.058,.069,.018,'#ffffff').box(s*.256+.034,-.035,.436,.031,.03,.014,'#bda5da');
  const ear=new Batch().box(0,.302,0,.25,.692,.23,fur).box(0,.662,0,.21,.072,.206,fur).box(0,.295,.12,.132,.518,.02,pink).mesh(head,lit,false);
  ear.position.set(s*.245,.318,-.036);ear.rotation.z=-s*.145;ears.push(ear)
 }
 face.box(0,-.145,.411,.36,.195,.06,'#fffdf7').box(0,-.086,.46,.115,.078,.046,'#f5878a').box(0,-.155,.451,.028,.065,.03,'#6e4143');
 for(let s of [-1,1])face.box(s*.045,-.189,.45,.078,.027,.03,'#6e4143');
 face.mesh(head,lit,false);eyes=eye.mesh(head,lit,false);
 shade=new T.Mesh(new T.CircleGeometry(.57,24),new T.MeshBasicMaterial({color:0x324629,transparent:true,opacity:.24,depthWrite:false}));shade.rotation.x=-Math.PI/2;scene.add(shade);
}
const butterflies=[];
function makeBugs(){
 duck=new T.Group();scene.add(duck);
 let duckBody=new Batch().box(0,.154,-.04,.5,.33,.6,'#ffbc2c').box(0,.414,.11,.415,.4,.39,'#ffda39');
 duckBody.box(0,.347,.351,.31,.095,.15,'#ff7615').box(0,.25,-.336,.21,.14,.16,'#ffcf2b');
 for(let s of [-1,1])duckBody.box(s*.124,.464,.309,.059,.075,.028,'#242844').box(s*.247,.19,-.075,.098,.208,.358,'#ffdf58');
 duckBody.mesh(duck,lit,false);
 const white=new T.MeshBasicMaterial({color:'#fffdf8',transparent:true,opacity:.78,depthWrite:false});
 for(let i=0;i<4;i++)smoke.push(new Batch().box(0,0,0,.56,.5,.6).mesh(scene,white.clone(),false));
 for(let [x,y,z,col] of [[-3.6,1.4,-2.2,'#ffb621'],[2.8,1.46,2,'#fb74b1'],[.2,1.38,-4,'#ffe16b'],[-7,1.56,4.1,'#9676ff'],[4,2,5,'#35cfff']]){
  let g=new T.Group();scene.add(g);
  new Batch().box(0,0,0,.04,.05,.18,'#513039').mesh(g,lit,false);
  for(let s of [-1,1])new Batch().box(s*.09,.04,0,.17,.04,.2,col).box(s*.167,.04,-.076,.082,.045,.084,'#fff3a6').mesh(g,lit,false);
  butterflies.push({x,y,z,g})
 }
}
function friends(t,progress,reduce){
 for(let [j,s] of smoke.entries()){
   let tween=((t*.43+j*.25)%1);
   s.position.set(11+tween*tween*2,8.45+3.15*tween,-8);
   s.visible=!!at(11,8,-8);s.scale.setScalar(.66+tween);s.material.opacity=.8*(1-tween)
 }
 duck.position.set(.7+.105*Math.sin(t*1.55),-.426+.025*Math.cos(t*3.7),1.44+.11*Math.cos(t*1.06));
 duck.rotation.y=-.65+Math.sin(t*1.35)*.46;
 duck.rotation.z=Math.cos(t*2.1)*.08;
 duck.visible=!at(1,0,1)&&!at(1,0,2)&&!at(1,1,1);
 let q=progress*5,jump=Math.abs(Math.sin(q*Math.PI));
 let xx=-2.38+4.72*progress,h=jump*.56;
 if(!reduce&&petUntil>t&&(progress===0||progress===1))h=.21*Math.sin(Math.PI*(petUntil-t)/.43);
 if(reduce)h=0;
 pip.position.set(xx,h,0);
 const running=progress>0&&progress<1;
 pip.rotation.y=running?Math.PI/2:Math.atan2(camera.position.x-xx,camera.position.z)+.14;
 head.position.y=1.09+Math.sin(t*2.7)*.019;
 head.rotation.z=running?0:Math.sin(t*1.73)*.054;
 head.rotation.x=running?-.12:clamp((1.15-camera.position.y)*.041,-.18,.07);
 eyes.scale.y=t%3.4>3.26?.1:1;
 ears[0].rotation.z=.145+.08*Math.sin(t*3.2);
 ears[1].rotation.z=-.2+.11*Math.sin(t*3.2+.75);
 paws.forEach(p=>p.rotation.x=-jump*.7);
 shade.position.set(xx,.014,0);shade.scale.setScalar(1-h*.4);
 for(let {g,x,y,z} of butterflies){
   g.position.set(x+Math.sin(t*1.3+x)*.63,y+.15*Math.sin(t*3+x),z+Math.cos(t+z)*.36);
   g.rotation.y=t+z;
   g.children[1].rotation.z=-.55-.51*Math.sin(t*18);g.children[2].rotation.z=-g.children[1].rotation.z
 }
}
const pads=[];
function makePads(){
 for(let x=-1;x<=1;x++){
   let group=new T.Group();group.position.set(x,.013,0);scene.add(group);
   const mat=new T.MeshBasicMaterial({color:'#ffdc59',transparent:true,opacity:.4,depthWrite:false});
   const slab=new T.Mesh(new T.BoxGeometry(.95,.066,.95),mat);group.add(slab);
   let edge=new Batch();
   for(let s of [-1,1]){
    edge.box(.448*s,.05,0,.056,.04,.94,'#fffaca').box(0,.05,.448*s,.94,.04,.056,'#fffaca');
    for(let k of [-1,1])edge.box(.43*s,.076,.43*k,.12,.078,.12,'#ffcb38')
   }
   edge.mesh(group,flat,false);
   let arrow=new Batch();
   for(let j=-2;j<3;j++)arrow.box(j*.1,.077*Math.abs(j),0,.101,.138,.09,'#ffdd3a').box(j*.1,.077*Math.abs(j)-.029,0,.118,.169,.07,'#c47b12');
   let cue=arrow.mesh(group,flat,false);
   pads.push({group,mat,cue})
 }
}
