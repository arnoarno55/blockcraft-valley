'use strict';
const T=THREE, $=id=>document.getElementById(id), vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
const tileNames=['plain','grass','bank','soil','wood','rock','brick','leaves','purple','honey','log','end','sand','roof','pine','pink','clay','green'];
const palette=['wood','grass','rock','brick','leaves','purple','honey'];
const saveKey='blockCraftValley.world.v1';
let saved={},storage=true;
try{saved=JSON.parse(localStorage.getItem(saveKey))||{}}catch(e){storage=false}
const seedRand=(seed=1)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const rand=seedRand(76);
const cHex=(color,mul)=>{let n=parseInt(color.slice(1),16);return 'rgb('+[16,8,0].map(k=>clamp(Math.round(((n>>k)&255)*mul),0,255)).join(',')+')'};
const atlas=document.createElement('canvas'),brush=atlas.getContext('2d');
atlas.width=128;atlas.height=64;
function paintTile(name,id){
 let r=seedRand(id+60),c=brush;
 c.save();c.translate((id%8)*16,Math.floor(id/8)*16);
 function rect(x,y,w,h,col,a=1){c.fillStyle=a===1?col:cHex(col,a);c.fillRect(x,y,w,h)}
 const scatter=(num,colors,w=3,h=2)=>{for(let i=0;i<num;i++)rect(~~(r()*15),~~(r()*15),1+~~(r()*w),1+~~(r()*h),colors[~~(r()*colors.length)])};
 c.beginPath();c.rect(0,0,16,16);c.clip();
 let base=['#ffffff','#93d752','#b57646','#b57646','#df9d52','#a2adbe','#dc6850','#58b948','#b593ff','#ffc23e','#996035','#c28a49','#ffdc92','#d95132','#217e57','#ff96ae','#ffe6b4','#459c40'][id];
 rect(0,0,16,16,base);
 switch(name){
 case 'grass':scatter(32,['#9cda52','#a7df60','#86cf49','#90d152','#b4e762'],2,2);break;
 case 'bank':case 'soil':case 'sand':case 'rock':
 scatter(35,[.82,.91,1.05,1.12].map(v=>cHex(base,v)),3,2);
 if(name==='bank'){
 for(let i=0;i<16;i+=2){let d=3+~~(r()*3);rect(i,0,2,d+1,'#79512f',1.04);rect(i,0,2,d,'#6cb738',.93+r()*.18)}
 rect(0,0,16,2,'#93d752');scatter(6,['#ffe0ac'],1,1);
 }else if(name==='rock'){rect(0,0,16,1,'#c2cbd2');rect(0,15,16,1,'#7e899e')}
 break;
 case 'wood':case 'brick':case 'roof':
 for(let i=0;i<4;i++){
   let x=(i%2)*8;
   rect(0,i*4,16,4,base,.97+r()*.07);
   rect(0,i*4,16,1,base,1.16);rect(0,i*4+3,16,1,name==='brick'?'#ffc392':cHex(base,.75));
   if(name==='wood'){rect(~~(r()*12),i*4+2,2+~~(r()*6),1,base,.88);if(i===1||i===3)rect((i*4),i*4,1,3,'#a96a38')}
   else rect(x,i*4,1,4,name==='brick'?'#ffc392':cHex(base,.82))
 }break;
 case 'leaves':case 'pink':case 'pine':case 'green':
 scatter(66,[.75,.87,1.09,1.19,1.03].map(m=>cHex(base,m)),4,3);
 for(let i=0;i<8;i++)rect(~~(r()*16),~~(r()*16),2,1,base,1.29);break;
 case 'log':
 for(let x=0;x<16;x+=2){rect(x,0,2,16,base,.75+r()*.43);rect(x,~~(r()*12),1,4+~~(r()*6),'#6f4125')}break;
 case 'end':for(let i=0;i<7;i+=2){rect(i,i,16-2*i,16-2*i,'#9c6135');rect(i+1,i+1,14-2*i,14-2*i,'#e3a954')}break;
 case 'clay':scatter(16,['#ffdda5','#ffefd1']);break;
 case 'purple':case 'honey':
 rect(1,1,14,14,base,.86);rect(2,2,12,12,base,1.06);rect(3,3,10,1,base,1.3);
 rect(3,4,1,6,base,1.3);rect(5,6,2,2,'#fffcd7');rect(7,4,2,2,'#fffcd7');rect(9,10,3,2,base,.9);break;
 }
 c.restore()
}
tileNames.forEach(paintTile);
const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestMipmapLinearFilter;texture.generateMipmaps=true;
const lit=new T.MeshLambertMaterial({map:texture,vertexColors:true}),flat=new T.MeshBasicMaterial({map:texture,vertexColors:true});
const axes=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const field=new Map(),baseField=new Map(),heights=new Map(),changes=new Map(),decor=new Map();
const key=(x,y,z)=>x+','+y+','+z,column=(x,z)=>x+','+z;
const at=(x,y,z)=>field.get(key(x,y,z)),put=(x,y,z,k)=>field.set(key(x,y,z),k);
const faceTile=(tile,f)=>tile==='grass'?(f===2?'grass':f===3?'soil':'bank'):tile==='log'&&[2,3].includes(f)?'end':tile;
class Batch{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
 box(x,y,z,w,h,d,col='#ffffff',tile='plain',voxel=false){
   const tint=new T.Color(col),len=[w,h,d],pos=[x,y,z];
   for(let f=0;f<6;f++){
    let [n,u,v]=axes[f],a=x+n[0],b=y+.5+n[1],c=z+n[2];
    if(voxel&&(at(a,b,c)||b< -2))continue;
    let id=tileNames.indexOf(faceTile(tile,f)),i=this.p.length/3;
    const solid=(s,t)=>at(a+s*u[0]+t*v[0],b+s*u[1]+t*v[1],c+s*u[2]+t*v[2]);
    for(let [s,t] of corners){
      for(let j=0;j<3;j++)this.p.push(pos[j]+len[j]*(n[j]+s*u[j]+t*v[j])/2);
      this.n.push(...n);
      let ao=1;
      if(voxel){const sides=!!solid(s,0)+!!solid(0,t);ao=1-(sides===2?3:sides+!!solid(s,t))*.135}
      this.c.push(tint.r*ao,tint.g*ao,tint.b*ao);
      this.u.push(((id%8)*16+(s<0?.04:15.96))/128,1-(Math.floor(id/8)*16+(t>0?.04:15.96))/64);
    }
    this.i.push(i,i+1,i+2,i,i+2,i+3);
   }
   return this
 }
 mesh(parent,material=lit,shadow=true){
  const geo=new T.BufferGeometry();
  for(const [a,data,k] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])geo.setAttribute(a,new T.Float32BufferAttribute(data,k));
  geo.setIndex(this.i);
  const m=new T.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=material===lit;parent.add(m);
  return m
 }
}
function dispose(obj){if(obj){obj.removeFromParent();obj.geometry.dispose()}}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.035,92);
camera.rotation.order='YXZ';
let renderer;
function startRenderer(){
 renderer=new T.WebGLRenderer({canvas:$('view'),alpha:false,antialias:true,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene.background=new T.Color('#bdecff');scene.fog=new T.FogExp2('#b3e6fa',.0245);
 const sky=new T.Mesh(new T.SphereGeometry(76,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 pos; void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 pos;
 void main(){
 vec3 d=normalize(pos);float h=clamp(d.y*3.25,0.,1.);
 vec3 color=mix(vec3(.60,.90,1.),vec3(.05,.48,1.),pow(h,.66));
 float sun=distance(d,normalize(vec3(-.38,.38,-.87)));
 color+=vec3(1.,.76,.38)*.46*pow(max(0.,1.-sun),6.);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`}));
 sky.name='sky';sky.renderOrder=-5;scene.add(sky);
 scene.add(new T.HemisphereLight(0xfffafa,0xd8e6ff,1.55));
 const light=new T.DirectionalLight(0xfff5e1,2.00);
 light.position.set(-18,26,4);light.castShadow=true;light.shadow.mapSize.set(2048,2048);
 Object.assign(light.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.4,far:68});
 light.shadow.normalBias=.02;light.shadow.bias=-.00025;
 scene.add(light);
}
const brook=z=>z< -2?Math.round(-1.8+Math.cos((z+2)*.29)*1.8):z>3?Math.round(Math.sin((z-3)*.32)*1.25):0;
const waterCell=(x,z)=>Math.abs(x-brook(z))<=1;
const ground=(x,z)=>heights.get(column(x,z))??0;
const range=20;
function terrain(){
 for(let x=-range;x<=range;x++)for(let z=-range;z<=range;z++){
   let edge=Math.abs(x-brook(z));
   let h=waterCell(x,z)?-1:Math.max(0,Math.floor((Math.abs(x)*.8+Math.abs(z)*.4-7)*.32+.85*Math.sin(x*.6)+.66*Math.sin(z*.48)+.55));
   if(edge<4&&h>0)h=0;
   if(x>=-7&&x<=10&&z>=-7&&z<=7&&h>=0)h=0;
   if(x>4&&x<=15&&z>=-10&&z<=-2)h=(x>=9&&z<=-4)?1:0;
   heights.set(column(x,z),h);
   for(let y=-2;y<=h;y++)put(x,y,z,y===h?(h===-1?'sand':'grass'):y< -1?'rock':'soil');
 }
 function tree(x,z,type='leaves',tall=4){
  if(waterCell(x,z))x=brook(z)+2;
  let y=ground(x,z);
  for(let a=1;a<=tall;a++)put(x,y+a,z,'log');
  for(let j=-1;j<=2;j++){
    let size=type==='pine'?[2,1,1,0][j+1]:[1,2,2,1][j+1];
    for(let a=-size;a<=size;a++)for(let b=-size;b<=size;b++){
     const dist=Math.abs(a)+Math.abs(b);
     if((dist===4&&rand()<.95)||(dist===3&&rand()<.32)||(!dist&&j<=0))continue;
     put(x+a,y+tall+j,z+b,type)
    }
  }
 }
 for(const args of [[-7,-5,'leaves',4],[-10,-1,'pink',5],[-8,8,'leaves',4],[1,-11,'pink',4],[9,2,'leaves',4],[8,6,'leaves',4],[3,10,'pink',4],[-3,-10,'pine',5],[-10,-9,'green',5]])tree(...args);
 for(let x=-18;x<=18;x+=4)for(let z=-18;z<=18;z+=4){
   let a=x+~~(rand()*2),b=z+~~(rand()*2);
   if(((Math.abs(a)>13||Math.abs(b)>11)&&!(a>=1&&a<=13&&b< -7)&&!(a>=9&&b> -9&&b<=0))&&Math.abs(a-brook(b))>=3&&rand()<.8)tree(a,b,['pine','green','leaves','pine','pink'][~~(rand()*5)],3+~~(rand()*4));
 }
 const house=(x,y,z,k)=>put(x+5,y,z-2,k);
 for(let x=5;x<=9;x++)for(let z=-7;z<=-4;z++){
  if(x===5||x===9||z===-7||z===-4)for(let y=2;y<=4;y++)
   if(!(x===7&&z===-4&&y<4))house(x,y,z,(x===5||x===9)&&(z===-4||z===-7)?'log':'clay');
  if(z===-7||z===-4)for(let j=0;j<=1;j++)if(Math.abs(x-7)<=1-j)house(x,5+j,z,'wood')
 }
 for(let j=0;j<=3;j++)for(let z=-8;z<=-3;z++)for(let side of [-1,1])house(7+side*(3-j),4+j,z,'roof');
 for(let y=6;y<=8;y++)house(6,y,-6,'brick');
 for(const [k,v] of field)baseField.set(k,v);
 for(let [k,v] of Array.isArray(saved.changes)?saved.changes:[]){
   if(!/^-?\d{1,2},-?\d{1,2},-?\d{1,2}$/.test(k)||(!tileNames.includes(v)&&v!==null))continue;
   changes.set(k,v);if(v)field.set(k,v);else field.delete(k)
 }
}
const chunks=new Map();
function rebuild(cx,cz){
 let name=column(cx,cz);dispose(chunks.get(name));
 const b=new Batch();
 for(let x=cx*8;x<cx*8+8;x++)for(let z=cz*8;z<cz*8+8;z++)for(let y=-2;y<=14;y++){
  let k=at(x,y,z);if(!k)continue;
  let a=(Math.sin(x*13.3+z*72.41+y*3.54)*.5+.5);
  let tint=k==='grass'?(a<.4?'#efffcf':a>.78?'#ffeaca':'#faffef'):['leaves','pine','pink','green'].includes(k)?(a<.25?'#d0e6cd':a>.7?'#ffe5d3':'#ffffff'):'#ffffff';
  b.box(x,y-.5,z,1,1,1,tint,k,true);
 }
 if(b.i.length){let mesh=b.mesh(scene);mesh.userData.land=true;chunks.set(name,mesh)}else chunks.delete(name);
}
function refresh(x,z){
 let xs=new Set([Math.floor((x-1)/8),Math.floor((x+1)/8)]),zs=new Set([Math.floor((z-1)/8),Math.floor((z+1)/8)]);
 for(let i of xs)for(let j of zs)rebuild(i,j);
 renderer.shadowMap.needsUpdate=true;
}
function distant(){
 let hills=new Batch(),clouds=new Batch();
 for(let n=0;n<46;n++){
   let r=33+rand()*14,a=n*6.28/46,x=Math.sin(a)*r,z=Math.cos(a)*r,h=3+Math.floor(rand()*6),w=4+Math.floor(rand()*6);
   for(let j=0;j<h;j+=2){
    let s=w*(1-j/(h+2));
    hills.box(x,j-1,z,s*2,4,s*1.8,j>=h-2&&h>5?'#f2fcff':j>3?'#829ac5':'#6cabb4')
   }
 }
 // Tiered blue mountains close the far side of the valley.
 for(const [x,z,h] of [[10,-24,7],[13,-26,8],[16,-23,6],[-11,-25,7],[-17,-25,9]]){
   for(let j=0;j<h;j++){
    let r=(h-j)*.86;
    hills.box(x,j-.3,z,r*1.85,1.6,r*1.76,j>=h-2?'#f7fdff':j>3?'#7895be':'#557a9c')
   }
 }
 hills.mesh(scene,lit,false);
 for(let i=0;i<27;i++){
  let a=i*6.28/27,r=23+rand()*21,x=r*Math.sin(a),y=6+rand()*5,z=r*Math.cos(a);
  clouds.box(x,y,z,5+rand()*6,.9,3.5).box(x+1,y+.7,z,3.2,1.2,2.5).box(x-2,y+.5,z,.9,1.1,2.6)
 }
 const cloudMat=new T.MeshBasicMaterial({vertexColors:true,fog:false});
 const skyClouds=clouds.mesh(scene,cloudMat,false);skyClouds.name='clouds';
}
let ripples;
function river(){
 let water=new Batch(),wave=new Batch();
 for(let z=-23;z<=23;z++)for(let x=-7;x<=7;x++){
 if(!waterCell(x,z))continue;
 let edge=Math.abs(x-brook(z))===1;
 water.box(x,-.615,z,1,.32,1,(edge?['#49d8da','#57dfd8','#4ed7df']:['#22c2e0','#32c9e6','#2ec3dd'])[~~(rand()*3)]);
 for(let j=0;j<3;j++)wave.box(x-.45+rand()*.8,-.447+rand()*.006,z-.45+rand()*.86,.06+rand()*.36,.005,.035+rand()*.04,j===0?'#cffbff':'#79e5ef');
 for(let s of [-1,1])if(!waterCell(x+s,z))water.box(x+s*.461,-.448,z,.09,.016,1,'#9bf4e9')
 }
 const stream=water.mesh(scene,flat,false);stream.name='water';
 ripples=wave.mesh(scene,flat,false);
}
