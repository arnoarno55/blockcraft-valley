'use strict';
let lang=(location.hash.match(/^#(en|fr)$/)?.[1]||saved.lang)==='fr'?'fr':'en';
const tr=(en,fr)=>lang==='fr'?fr:en;
let muted=saved.muted===true,reduced=saved.reduced??matchMedia('(prefers-reduced-motion: reduce)').matches;
let touch=matchMedia('(pointer:coarse)').matches,selected=clamp(saved.selected|0,0,6),erasing=false;
let historyList=Array.isArray(saved.undo)?saved.undo.slice(-80):[];
let redrawPlants,preview,outline,audioCtx,toastTimer;
let width=0,height=0,buildCount=0,travel=0,crossing=false,passed=false;
let yaw=0,pitch=0,eyeY=0,vy=0,foot=0,grounded=true,homeView=true;
let pointer=null,drag=null,joy=null,keyboard=false,time=0,last=0,stickX=0,stickY=0;
const held=new Set(),ray=new T.Raycaster(),canvas=$('view'),panel=$('panel'),play=$('play');
let glows=[];
const paths={
 audio:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 10 5 5m0-5-5 5"/>',
 help:'<path d="M8 8a4 4 0 1 1 6 3.46q-2 1-2 3.04M12 18.5v.4" stroke-width="2.8"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 small:'<path d="M3 9h6V3m6 0v6h6M9 21v-6H3m18 0h-6v6"/>',
 home:'<path d="m2 11 10-8 10 8M5 10v10h5v-6h4v6h5V10"/>',
 undo:'<path d="m9 4-6 6 6 6M4 10h9q8 0 8 8v2" stroke-width="2.6"/>',
 erase:'<path d="m3 14 9-11q1-1 2 0l7 6q1 1 0 2l-8 10H9l-6-5q-1-1 0-2" fill="#ff9384" stroke="#152948" stroke-width="1.6"/><path d="m7 9 9 8-3 4H9l-6-5q-1-1 0-2Z" fill="#fffaf2" stroke="#152948" stroke-width="1.6"/><path d="M12 21h10" stroke-width="1.7"/>',
 jump:'<path d="m5 11 7-7 7 7m-7-6v12M5 21h14" stroke-width="2.8"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M5 10h14M12 2v8"/>',
 look:'<path d="M2 12Q12-4 22 12Q12 28 2 12"/><circle cx="12" cy="12" r="3"/>',
 move:'<rect x="3" y="8" width="18" height="13" rx="4"/><path d="m8 14 4-3 4 3m-4-2v5M9 4h6"/>',
 block:'<path d="m12 2 10 5v10l-10 5-10-5V7zm0 10L2 7m10 5 10-5m-10 5v10"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
 play:'<path d="m6 3 14 9-14 9Z" fill="currentColor"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+paths[name]+'</svg>'}
function label(el,str){el.title=str;el.setAttribute('aria-label',str)}
function setIcon(id,name,str){$(id).innerHTML=icon(name);label($(id),str)}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({changes:[...changes],undo:historyList,lang,muted,reduced,selected}));storage=true}catch(e){storage=false}
}
function sound(notes,volume=.07,duration=.19){
 if(muted)return;
 try{
  if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  notes.forEach((hz,i)=>{
   let osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime+i*.108;
   osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
   osc.connect(gain).connect(audioCtx.destination);osc.start(t);osc.stop(t+duration+.02)
  })
 }catch(e){}
}
function toast(text){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text;
 toastTimer=setTimeout(()=>$('toast').hidden=true,2150)
}
function celebrate(){
 sound([523,659,784,1047,1319],.09,.35);
 toast(tr('Pip made it! Keep building!','Bravo, Pip a traversé! Continue!'));
 if(reduced)return;
 for(let i=0;i<60;i++){
  let p=document.createElement('i'),a=Math.random()*2-1;
  p.style.background=['#ffbf37','#62e9fa','#ff896d','#fffeb8','#a992fb'][i%5];
  $('confetti').append(p);
  p.animate([{transform:'translate(0,0)'},{transform:'translate('+a*42+'vw,-'+(18+Math.random()*40)+'vh) rotate(270deg)',offset:.43},{transform:'translate('+a*53+'vw,60vh) rotate(720deg)'}],{duration:1300+Math.random()*860,easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
function blockIcon(tile){
 let a=document.createElement('canvas');a.width=a.height=100;a.setAttribute('aria-hidden','true');
 let c=a.getContext('2d');c.imageSmoothingEnabled=false;
 function side(id,x,y,dx,dy,ex,ey,shade){
   let i=tileNames.indexOf(id);
   c.save();c.setTransform(dx/16,dy/16,ex/16,ey/16,x,y);
   c.drawImage(atlas,(i%8)*16,Math.floor(i/8)*16,16,16,0,0,16,16);
   c.fillStyle='rgba(14,26,58,'+shade+')';c.fillRect(0,0,16,16);
   c.restore()
 }
 c.beginPath();c.moveTo(50,3);for(let p of [[92,24],[92,73],[50,96],[8,73],[8,24]])c.lineTo(...p);c.closePath();
 c.strokeStyle='#112444';c.lineWidth=5;c.lineJoin='round';c.stroke();c.fill();
 side(faceTile(tile,0),8,24,42,21,0,49,.085);side(faceTile(tile,1),50,45,42,-21,0,49,.31);
 side(faceTile(tile,2),50,3,42,21,-42,21,0);return a
}
function ui(){
 palette.forEach((tile,i)=>{
   let b=document.createElement('button');b.append(blockIcon(tile));let k=document.createElement('small');k.textContent=i+1;b.append(k);
   b.onclick=()=>select(i);$('blocks').append(b)
 });
 for(let i=0;i<3;i++){
   let b=document.createElement('button');b.className='spot';$('spaces').append(b);glows.push(b);
   b.onclick=()=>{if(erasing)select(selected);edit({x:i-1,y:0,z:0})}
 }
 $('help').onclick=openHelp;$('close').onclick=$('resume').onclick=()=>panel.close();
 $('audio').onclick=()=>{muted=!muted;localize();sound([523,784]);save()};
 $('motion').onclick=()=>{reduced=!reduced;localize();save()};
 $('home').onclick=()=>{home();sound([330,494])};
 $('replay').onclick=replay;$('undo').onclick=undo;
 $('erase').onclick=()=>select(selected,!erasing);
 for(let l of ['en','fr'])$('lang-'+l).onclick=()=>{lang=l;try{history.replaceState(null,'','#'+l)}catch(e){}localize();save()};
 window.addEventListener('hashchange',()=>{if(/^#(en|fr)$/.test(location.hash)){lang=location.hash.slice(1);localize();save()}});
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen()}catch(e){toast(tr('Full screen is unavailable.','Plein écran indisponible.'))}};
 document.addEventListener('fullscreenchange',localize);
 panel.addEventListener('close',()=>{last=0;canvas.focus({preventScroll:true})});
 panel.addEventListener('click',e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)panel.close()}});
 localize()
}
const names=()=>tr(['Oak planks','Grass','Stone','Brick','Leaves','Amethyst','Gold'],['Planches','Gazon','Pierre','Brique','Feuilles','Améthyste','Or']);
function select(i,erase=false){
 selected=i;erasing=erase;updateTools();sound(erase?[245]:[340+i*43],.044,.1);save();
}
function updateTools(){
 [...$('blocks').children].forEach((el,i)=>{el.setAttribute('aria-pressed',!erasing&&i===selected);label(el,names()[i]+' ('+(i+1)+')')});
 $('erase').setAttribute('aria-pressed',erasing);$('undo').disabled=!historyList.length||crossing;
 $('quick').textContent=erasing?tr('Eraser','Gomme'):names()[selected];
}
function task(){
 buildCount=[-1,0,1].filter(x=>at(x,0,0)).length;
 $('task').classList.toggle('won',passed);
 $('goal').textContent=passed?tr('Free build','Construction libre'):crossing?tr('Go, Pip!','Vas-y, Pip!'):tr('Build Pip a bridge','Un pont pour Pip');
 $('hint').textContent=passed?tr('What will you make?','Que vas-tu créer?'):crossing?tr('Watch Pip hop across.','Regarde Pip traverser.'):touch?tr('Tap the glowing squares','Touche les cases dorées'):tr('Click the glowing squares','Clique sur les cases dorées');
 $('count').innerHTML=passed?icon('check'):buildCount+'/3';
 for(let i=0;i<3;i++)glows[i].setAttribute('aria-label',tr('Place bridge block ','Poser le bloc du pont ')+(i+1));
 updateTools()
}
function localize(){
 document.documentElement.lang=lang+'-CA';
 document.title=tr('BlockCraft Valley · 3D block game','BlockCraft Valley · Jeu de construction 3D')+' | Arnaud Joakim';
 if(location.protocol==='https:'&&location.hostname==='arnaudjoakim.com'){
   try{localStorage.setItem('aj.language.v1',lang)}catch(e){}
 }
 document.querySelector('meta[name=description]').content=tr('Build Pip a bridge and explore a peaceful world of blocks.','Construis un pont pour Pip et explore un monde paisible de blocs.');
 $('lang-en').setAttribute('aria-pressed',lang==='en');$('lang-fr').setAttribute('aria-pressed',lang==='fr');
 $('toast').hidden=true;
 setIcon('audio',muted?'mute':'audio',muted?tr('Turn sound on','Activer le son'):tr('Mute sound','Couper le son'));
 setIcon('help','help',tr('How to play','Comment jouer'));
 setIcon('jump','jump',tr('Jump','Sauter'));
 setIcon('home','home',tr('Back to Pip (H)','Retour à Pip (H)'));
 setIcon('full',document.fullscreenElement?'small':'full',document.fullscreenElement?tr('Exit full screen','Quitter le plein écran'):tr('Full screen','Plein écran'));
 setIcon('erase','erase',tr('Eraser (E)','Gomme (E)'));
 setIcon('undo','undo',tr('Undo (Z)','Annuler (Z)'));
 setIcon('close','close',tr('Close','Fermer'));
 canvas.setAttribute('aria-label',tr('Your block world. Press Enter to build, H to return to Pip.','Ton monde de blocs. Entrée pour bâtir, H pour revenir à Pip.'));
 $('legend').innerHTML=[['<kbd>W A S D</kbd>',tr('Move','Bouger')],['<kbd>'+tr('Space','Espace')+'</kbd>',tr('Jump','Sauter')],[icon('look'),tr('Drag to look','Glisse pour regarder')],[icon('mouse'),tr('Click to build','Clique pour bâtir')]].map(([i,s])=>'<span>'+i+s+'</span>').join('');
 $('dialogTitle').textContent=tr('How to play','Comment jouer');
 let help=[
 ['block',tr('Pick a block. Fill the three glowing squares to help Pip reach the carrots.','Choisis un bloc. Remplis les trois cases dorées pour aider Pip à atteindre les carottes.')],
 ['mouse',touch?tr('Tap a block to build on it. Drag to look around.','Touche un bloc pour bâtir dessus. Glisse pour regarder autour de toi.'):tr('Click a face to add a block. Drag to look around. Right-click to erase.','Clique sur une face pour ajouter un bloc. Glisse pour regarder autour de toi. Clic droit pour effacer.')],
 ['move',touch?tr('Use the round pad to move. Tap the arrow to jump.','Bouge avec le disque. Touche la flèche pour sauter.'):tr('Move with W A S D. Space jumps. Use the arrow keys to aim and Enter to build.','Bouge avec W A S D. Saute avec Espace. Vise avec les flèches et bâtis avec Entrée.')],
 ['erase',tr('Pick the eraser to remove a block. Undo brings it back.','Choisis la gomme pour effacer un bloc. Annuler le remet en place.')],
 ['home',tr('The house button takes you back to Pip.','Le bouton maison te ramène à Pip.')]];
 $('instructions').innerHTML=help.map(([i,s])=>'<div>'+icon(i)+'<span>'+s+'</span></div>').join('');
 $('motion').textContent=reduced?tr('Motion reduced','Mouvements réduits'):tr('Reduce motion','Réduire les mouvements');
 $('motion').setAttribute('aria-pressed',reduced);
 $('replay').textContent=tr('Replay bridge','Refaire le pont');
 $('replay').disabled=crossing||!buildCount;
 $('saveStatus').textContent=storage?tr('Your world saves in this browser.','Ton monde se sauvegarde dans ce navigateur.'):tr('Saving is off in this browser.','Sauvegarde désactivée dans ce navigateur.');
 $('resume').textContent=tr('Keep playing','Continuer');
 $('game').classList.toggle('touch',touch);$('stick').hidden=$('jump').hidden=!touch;
 const root='https://arnaudjoakim.com/';
 $('footer').innerHTML='<div><a class="aj-sign" href="'+root+'"><img src="brand/pilot-light.svg" alt="">Arnaud Joakim</a><br>© 2026 · '+tr('Analytics off','Statistiques désactivées')+'</div><nav>'+
 [['#tools',tr('Tools','Outils')],['#profile',tr('Profile','Profil')],['https://www.linkedin.com/in/arnaudjoakim/','LinkedIn'],['contact/',tr('Contact','Me joindre')],['privacy/',tr('Privacy','Confidentialité')]].map(([u,s])=>'<a rel="noopener noreferrer" target="_blank" href="'+(u.startsWith('https')?u:root+u)+'">'+s+'</a>').join('')+'<a href="#game">'+tr('Back to top','Haut de page')+'</a></nav>';
 task()
}
function openHelp(){resetHands();localize();panel.showModal()}

function writeCell(x,y,z,tile){
 const k=key(x,y,z);
 if(tile)field.set(k,tile);else field.delete(k);
 if((baseField.get(k)||null)===(tile||null))changes.delete(k);else changes.set(k,tile||null);
 refresh(x,z);redrawPlants()
}
function isBridge(x,y,z){return y===0&&Math.abs(x)<=1&&z===0}
function isBlocked(x,y,z,remove){
 if(Math.abs(x)>range-1||Math.abs(z)>range-1||y<=-2||y>13)return true;
 if(z===0&&y>=0&&Math.abs(x)===2&&y<=3)return true;
 if(isBridge(x,y,z)&&crossing)return true;
 if(!passed&&Math.abs(x)<=1&&z===0&&y>0&&y<=3)return true;
 if(remove)return !at(x,y,z);
 if(at(x,y,z))return true;
 if(Math.abs(x-camera.position.x)<.78&&Math.abs(z-camera.position.z)<.78&&y>foot+.04&&y-1<camera.position.y+.2)return true;
 return false
}
function updateQuest(animate){
 const complete=[-1,0,1].every(x=>at(x,0,0));
 if(!complete){passed=false;crossing=false;travel=0}
 else if(!passed&&!crossing){
   if(animate){travel=0;crossing=true}
   else{travel=1;passed=true}
 }
 task();save()
}
function edit(hit,remove=false){
 if(!hit)return;
 let {x,y,z}=hit;
 if(isBlocked(x,y,z,remove)){
  toast(Math.abs(x)<=2&&z===0?tr('Leave room for Pip!','Laisse de la place à Pip!'):tr('Try a different spot.','Essaie ailleurs.'));return
 }
 let old=at(x,y,z)||null;
 historyList.push([x,y,z,old]);if(historyList.length>80)historyList.shift();
 writeCell(x,y,z,remove?null:palette[selected]);
 if(remove)sound([220,155],.04,.12);else sound(isBridge(x,y,z)?[[392,523],[494,659],[659,784]][buildCount]||[659]:[350+selected*36],.07,.17);
 updateQuest(true)
}
function undo(){
 if(crossing||!historyList.length)return;
 let [x,y,z,t]=historyList.pop();
 writeCell(x,y,z,t);updateQuest(false);sound([330,262],.055,.14);
 if(t&&Math.abs(x-camera.position.x)<.78&&Math.abs(z-camera.position.z)<.78&&y>foot&&y<=camera.position.y+1)home()
}
function replay(){
 if(crossing)return;
 for(let i=-1;i<=1;i++)if(at(i,0,0))writeCell(i,0,0,null);
 historyList=historyList.filter(([x,y,z])=>!isBridge(x,y,z));
 erasing=false;updateQuest(false);home();panel.close();sound([392,523])
}
function surface(x,z,limit){
 x=Math.round(x);z=Math.round(z);
 for(let y=Math.min(14,Math.floor(limit));y>=-2;y--)if(at(x,y,z))return y;
 return -2
}
function resize(){
 width=play.clientWidth;height=play.clientHeight;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(2300000/(width*height))));
 renderer.setSize(width,height,false);
 camera.aspect=width/height;
 camera.fov=clamp(61+Math.max(0,1.28-camera.aspect)*14,56,75);
 camera.updateProjectionMatrix();
 if(homeView)home()
}
function home(){
 const narrow=clamp((1.28-camera.aspect)/.8,0,1);
 let x=-4.15-narrow*.26,z=5.25+narrow*1.37;
 camera.position.set(x,0,z);
 yaw=-Math.atan2(-x,z)+.052+narrow*.034;pitch=-.238-narrow*.06;
 if(height<610)pitch-=.12*clamp((610-height)/275,0,1);
 foot=surface(x,z,14);eyeY=2.78+narrow*.68;vy=0;grounded=true;
 camera.position.y=foot+eyeY;homeView=true;pointer=null;keyboard=false;rotateCamera()
}
function canSee(target){
 const dir=target.clone().sub(camera.position),distance=dir.length();
 ray.set(camera.position,dir.normalize());ray.far=Math.max(0,distance-.13);
 return !ray.intersectObjects([...chunks.values()],false).length
}
function rotateCamera(){
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
}
function jump(){
 if(!grounded||panel.open)return;
 vy=7.25;grounded=false;homeView=false;sound([290,416],.04,.115)
}
function move(dt){
 let x=stickX+held.has('KeyD')-held.has('KeyA'),z=stickY+held.has('KeyS')-held.has('KeyW');
 let dx=held.has('ArrowRight')-held.has('ArrowLeft'),dy=held.has('ArrowUp')-held.has('ArrowDown');
 if(dx||dy){
  yaw-=dx*dt*1.55;pitch=clamp(pitch+dy*dt*1.18,-1.445,1.36);homeView=false;
 }
 let p=camera.position,scale=dt*4.32/Math.max(1,Math.hypot(x,z));
 if(x||z){
  homeView=false;
  let mx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*scale,mz=(-Math.sin(yaw)*x+Math.cos(yaw)*z)*scale;
  const allowed=(a,b)=>{
    if(Math.abs(a)>18.6||Math.abs(b)>18.6)return false;
    for(let i of [-.21,.21])for(let k of [-.21,.21]){
     let xx=Math.round(a+i),zz=Math.round(b+k);
     for(let y=Math.floor(foot+1.035)+1;y<=Math.ceil(foot+eyeY+.11);y++)if(at(xx,y,zz))return false;
    }
    return true
  };
  if(allowed(p.x+mx,p.z))p.x+=mx;
  if(allowed(p.x,p.z+mz))p.z+=mz
 }
 if(!homeView)eyeY+=(2.14-eyeY)*(1-Math.exp(-dt*3.5));
 let floor=surface(p.x,p.z,foot+1.035);
 if(!grounded||foot>floor+.01){
   vy-=19.5*dt;foot+=vy*dt;grounded=false;
   if(foot<=floor){foot=floor;vy=0;grounded=true}
 }else foot=floor;
 const target=foot+eyeY;
 p.y+=(target-p.y)*(1-Math.exp(-dt*(grounded?13:26)));
 rotateCamera()
}
function pointerPos(e){
 const b=canvas.getBoundingClientRect();
 return {x:e.clientX-b.left,y:e.clientY-b.top}
}
function getHit(pos,remove){
 if(!pos)return null;
 ray.setFromCamera({x:2*pos.x/width-1,y:1-2*pos.y/height},camera);
 ray.far=14;
 let land=ray.intersectObjects([...chunks.values()],false)[0];
 if(!remove&&!passed){
  let hit=ray.ray.intersectPlane(new T.Plane(vec(0,1,0),-.05),vec());
  if(hit&&Math.abs(hit.x)<1.55&&Math.abs(hit.z)<.66&&hit.distanceTo(camera.position)<14&&(!land||land.distance>hit.distanceTo(camera.position)-.1)&&!at(Math.round(hit.x),0,0))return {x:Math.round(hit.x),y:0,z:0}
 }
 if(!land)return null;
 let p=land.point.clone().addScaledVector(land.face.normal,remove?-.012:.012);
 let cell={x:Math.round(p.x),y:Math.ceil(p.y),z:Math.round(p.z)};

 return cell
}
// A tap on a friend is a greeting. A wall between the player and the
// animal should still be editable, so compare the two ray distances.
function friendAt(pos){
 ray.setFromCamera({x:2*pos.x/width-1,y:1-2*pos.y/height},camera);
 ray.far=14;
 const pick=ray.intersectObjects(duck.visible?[duck,pip]:[pip],true)[0];
 if(!pick)return null;
 const terrain=ray.intersectObjects([...chunks.values()],false)[0];
 if(terrain&&terrain.distance<pick.distance)return null;
 return pick.object.parent===duck?duck:pip
}
function greet(friend){
 const bunny=friend===pip;
 if(bunny)petUntil=time+.43;
 sound(bunny?[784,1047]:[384,315,390],.06,.18);
 const [left,top]=project(friend.position.x,friend.position.y+(bunny?1.63:.7),friend.position.z);
 let heart=document.createElement('span');
 heart.className='heart';heart.innerHTML='<svg viewBox="0 0 16 14" aria-hidden="true"><path d="M1 2H3V1H6V2H7V3H9V2H10V1H13V2H15V7H13V9H11V11H9V13H7V11H5V9H3V7H1Z" fill="#ff6579" stroke="#fffaf2"/><path d="M3 3H5V5H3Z" fill="white"/></svg>';
 heart.style.left=left+'px';heart.style.top=top+'px';$('confetti').append(heart);
 if(reduced)setTimeout(()=>heart.remove(),600);
 else heart.animate([{transform:'translate(-50%,0)'},{transform:'translate(-50%,-90px)',opacity:0}],{duration:900}).onfinish=()=>heart.remove()
}
function interact(pos,remove=erasing){
 let friend=friendAt(pos);
 if(friend){greet(friend);return}
 let hit=getHit(pos,remove);
 if(hit)edit(hit,remove);else toast(tr('Move closer to build.','Approche-toi pour bâtir.'))
}
function controls(){
 canvas.oncontextmenu=e=>e.preventDefault();
 function checkTouch(e){
  if(e.pointerType==='touch'&&!touch){touch=true;localize()}
 }
 play.addEventListener('pointerdown',checkTouch,true);
 $('game').addEventListener('click',e=>{
   if(e.detail>0&&!panel.open&&e.target.closest('button'))canvas.focus({preventScroll:true})
 });
 canvas.onpointerdown=e=>{
   if(drag||e.button===1)return;
   canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
   let pos=pointerPos(e);keyboard=false;
   drag={id:e.pointerId,start:pos,prev:pos,moved:false,right:e.button===2}
 };
 canvas.onpointermove=e=>{
   let p=pointerPos(e);
   if(!drag){if(e.pointerType==='mouse'){pointer=p;keyboard=false}return}
   if(drag.id!==e.pointerId)return;
   if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>6)drag.moved=true;
   if(drag.moved){
    canvas.classList.add('drag');homeView=false;
    let speed=2.6/Math.min(850,Math.max(460,width));
    yaw+=(p.x-drag.prev.x)*speed;pitch=clamp(pitch+(p.y-drag.prev.y)*speed,-1.445,1.36);
    pointer=null;rotateCamera()
   }
   drag.prev=p
 };
 canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   if(!drag.moved)interact(pointerPos(e),drag.right||erasing);
   drag=null;canvas.classList.remove('drag');pointer=null
 };
 canvas.onpointerleave=()=>pointer=null;
 canvas.onpointercancel=()=>{drag=null;canvas.classList.remove('drag')};
 const stick=$('stick');
 stick.onpointerdown=e=>{
  if(joy!=null)return;
  joy=e.pointerId;stick.setPointerCapture(joy);stick.onpointermove(e)
 };
 stick.onpointermove=e=>{
  if(e.pointerId!==joy)return;
  let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  let d=Math.max(b.width*.29,Math.hypot(x,y));stickX=x/d;stickY=y/d;
  $('knob').style.transform='translate('+stickX*25+'px,'+stickY*25+'px)'
 };
 stick.onlostpointercapture=stopStick;
 $('jump').onpointerdown=e=>{e.preventDefault();jump()};
 $('jump').onclick=e=>{if(!e.detail)jump()};
 window.addEventListener('blur',resetHands);
 document.addEventListener('visibilitychange',()=>{resetHands();last=0});
 window.addEventListener('keydown',e=>{
   let k=e.code;if(panel.open||e.metaKey||e.altKey||e.ctrlKey&&k!=='KeyZ')return;
   if((k==='Enter'||k==='Space')&&e.target.closest('button,a'))return;
   if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){
    e.preventDefault();held.add(k);keyboard=true;pointer=null;canvas.focus({preventScroll:true});return
   }
   if(e.repeat)return;
   if(k==='Space'){e.preventDefault();jump()}
   if(/^Digit[1-7]$/.test(k))select(Number(k.slice(-1))-1);
   if(k==='KeyE')select(selected,!erasing);
   if(k==='KeyH')home();
   if(k==='KeyZ'){e.preventDefault();undo()}
   if(k==='KeyM')$('audio').click();
   if(k==='Slash')openHelp();
   if(k==='Enter'){
    e.preventDefault();
    if(homeView&&!passed&&!erasing){
     let i=[-1,0,1].find(x=>!at(x,0,0));if(i!==undefined)edit({x:i,y:0,z:0})
    }else{keyboard=true;interact({x:width/2,y:height/2})}
   }
 });
 window.addEventListener('keyup',e=>held.delete(e.code))
}
function stopStick(){joy=null;stickX=stickY=0;$('knob').style.transform=''}
function resetHands(){stopStick();held.clear();drag=null;pointer=null;canvas.classList.remove('drag')}
function project(x,y,z){
 let p=vec(x,y,z).project(camera);
 return [(1+p.x)*width*.5,(1-p.y)*height*.5,p.z<1&&p.z>0]
}
function positionElements(){
 let [a,b,visible]=project(pip.position.x,pip.position.y+2.28,0);
 let tag=$('nametag');
 tag.hidden=!visible||(!homeView&&!canSee(pip.position.clone().add(vec(0,1.1,0))))||a<28||a>width-28||b<38||b>height-80||camera.position.distanceTo(pip.position)>13||(a<$('task').offsetWidth+30&&b<$('task').offsetHeight+76);
 tag.style.left=a+'px';tag.style.top=b+'px';
 let next=true;
 pads.forEach(({group,mat,cue},i)=>{
  const x=i-1,p=project(x,.054,0),el=glows[i];
  group.visible=!at(x,0,0);el.hidden=!group.visible||!p[2]||p[0]<0||p[0]>width||p[1]<0||p[1]>height||camera.position.distanceTo(group.position)>14;
  if(!group.visible)return;
  if(!el.hidden&&!canSee(vec(x,.055,0)))el.hidden=true;
  cue.visible=next;next=false;cue.position.y=.41+.055*Math.sin(time*4);cue.quaternion.copy(camera.quaternion);
  mat.opacity=.53+.12*Math.sin(time*3+i);
  if(!el.hidden){
    el.style.left=p[0]+'px';el.style.top=p[1]+'px'
  }
 });
 let target=keyboard?{x:width/2,y:height/2}:pointer;
 $('aim').hidden=!keyboard;$('aim').style.left=width/2+'px';$('aim').style.top=height/2+'px';
 let overFriend=target&&friendAt(target);
 let hit=overFriend?null:getHit(target,erasing);
 let ok=!!hit&&!isBlocked(hit.x,hit.y,hit.z,erasing);
 canvas.classList.toggle('ready',!!(ok||overFriend)&&!drag);
 preview.visible=outline.visible=ok&&!(isBridge(hit.x,hit.y,hit.z)&&!erasing);
 if(outline.visible){
  preview.position.set(hit.x,hit.y-.5,hit.z);
  outline.position.copy(preview.position);
  preview.material.color.set(erasing?0xff7260:0xfff1af);
  outline.material.color.set(erasing?0xff4b49:0xfff9cd)
 }
}
function frame(now){
 requestAnimationFrame(frame);
 if(panel.open||document.hidden)return;
 let dt=last?Math.min(.075,(now-last)*.001):.016;last=now;
 if(!reduced)time+=dt;
 move(dt);
 if(crossing){
  travel=Math.min(1,travel+dt/(reduced?.24:2.05));
  if(travel>=1){passed=true;crossing=false;task();celebrate();save()}
 }
 friends(time,travel,reduced);
 positionElements();
 ripples.position.z=Math.sin(time*.94)*.094;
 scene.getObjectByName('sky').position.copy(camera.position);
 scene.getObjectByName('clouds').rotation.y=time*.0023;
 renderer.render(scene,camera)
}
function start(){
 startRenderer();terrain();river();distant();
 for(let i=-3;i<=2;i++)for(let j=-3;j<=2;j++)rebuild(i,j);
 redrawPlants=garden();redrawPlants();
 makePip();makeBugs();makePads();
 const box=new T.BoxGeometry(1.006,1.006,1.006);
 preview=new T.Mesh(box,new T.MeshBasicMaterial({transparent:true,opacity:.28,depthWrite:false}));
 outline=new T.LineSegments(new T.EdgesGeometry(box),new T.LineBasicMaterial());
 scene.add(preview,outline);
 ui();controls();resize();updateQuest(false);
 new ResizeObserver(resize).observe(play);
 frame(performance.now());$('load').hidden=true
}
try{start()}catch(error){$('load').textContent=tr('BlockCraft Valley needs 3D graphics. Open this file in Chrome or Edge with graphics acceleration turned on.','BlockCraft Valley a besoin de la 3D. Ouvre ce fichier dans Chrome ou Edge avec l’accélération graphique activée.');console.error(error)}

