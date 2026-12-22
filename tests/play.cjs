// Run with Node, Playwright and a local Chrome installation. Isolated profiles only.
const {chromium}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('assert/strict');
const out=path.resolve(process.argv[3]||'test-results');fs.mkdirSync(out,{recursive:true});
const entry=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
const failures=[],network=[],summary={};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 async function open(w,h,phone=false,hash='',disabled=false){
  let p=await browser.newPage({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'});
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text())});
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await p.context().setOffline(true);
  if(disabled)await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})});
  await p.goto(entry+hash);
  await ready(p);
  return p
 }
 async function ready(p){await p.waitForSelector('#load',{state:'hidden'});await p.evaluate(()=>document.fonts.ready)}
 const save=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('blockCraftValley.world.v1')));
 const photo=async(p,id)=>{await p.waitForTimeout(230);await p.screenshot({path:path.join(out,id+'.jpg'),quality:95})};
 const spot=(p,i)=>p.locator('#spaces button').nth(i);
 const isWon=async p=>p.waitForSelector('#task.won');
 const size=async(p,width,height)=>{
  await p.setViewportSize({width,height});await p.waitForTimeout(225);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#belt').getBoundingClientRect().left>=0));
 };
 try{
 let p=await open(1280,760);
 assert.equal(await p.locator('html').getAttribute('lang'),'en-CA');
 assert.equal(await p.locator('#count').innerText(),'0/3');
 await photo(p,'start');
 await spot(p,0).click();assert.equal(await p.locator('#count').innerText(),'1/3');
 await p.keyboard.press('2');await spot(p,1).click();assert.equal(await p.locator('#count').innerText(),'2/3');
 await p.locator('#undo').click();assert.equal(await p.locator('#count').innerText(),'1/3');
 await p.locator('#lang-fr').click();assert.equal(await p.locator('#goal').innerText(),'Un pont pour Pip');
 await p.reload();await ready(p);assert.equal(await p.locator('#count').innerText(),'1/3');
 await p.locator('#blocks button').nth(0).click();await spot(p,1).click();await spot(p,2).click();
 await p.waitForTimeout(810);await photo(p,'hopping');
 await isWon(p);await photo(p,'won');
 assert.equal((await save(p)).changes.length,3);
 await p.locator('#lang-en').click();
 await p.reload();await ready(p);await isWon(p);
 await p.locator('#audio').click();assert.equal((await save(p)).muted,true);
 await p.keyboard.press('4');
 let point=await p.evaluate(()=>{const [x,y]=project(-3,.012,2);return [x,y+document.querySelector('header').offsetHeight]});
 await p.mouse.move(...point);await photo(p,'preview');await p.mouse.click(...point);
 let added=(await save(p)).changes;console.log('Free building',added);assert.equal(added.length,4);
 assert.equal(added.at(-1)[1],'brick');
 let pos=await p.evaluate(()=>{const [x,y]=project(-3,1.01,2);return [x,y+document.querySelector('header').offsetHeight]});
 await p.locator('#erase').click();await p.mouse.click(...pos);assert.equal((await save(p)).changes.length,3);
 await p.keyboard.press('z');assert.deepEqual((await save(p)).changes,added);
 await p.locator('#help').click();await photo(p,'help');await p.locator('#replay').click();
 assert.equal((await save(p)).changes.length,1);assert.equal(await p.locator('#count').innerText(),'0/3');
 await p.keyboard.press('1');
 for(let i=0;i<3;i++)await p.keyboard.press('Enter');
 await isWon(p);
 let orig=await p.evaluate(()=>camera.position.toArray());
 await p.keyboard.down('w');await p.waitForTimeout(525);await p.keyboard.up('w');
 let moved=await p.evaluate(()=>camera.position.toArray());
 assert(Math.abs(moved[2]-orig[2])>.35);
 await p.keyboard.press('Space');await p.waitForTimeout(220);assert(await p.evaluate(()=>foot>.2));
 await p.keyboard.press('h');
 await p.mouse.move(400,400);await p.mouse.down();await p.mouse.move(740,300,{steps:12});await p.mouse.up();
 assert(await p.evaluate(()=>Math.abs(yaw)>.25&&!homeView));
 await p.locator('#home').click();assert(await p.evaluate(()=>homeView));
 if(await p.locator('#full').isVisible()){
   await p.locator('#full').click();await p.waitForFunction(()=>!!document.fullscreenElement);
   await p.locator('#full').click();await p.waitForFunction(()=>!document.fullscreenElement);
 }
 await size(p,640,380);await p.locator('#lang-fr').click();await p.locator('#help').click();await p.locator('#resume').scrollIntoViewIfNeeded();await p.keyboard.press('Escape');
 await p.locator('footer').scrollIntoViewIfNeeded();assert.equal(await p.locator('footer a').count(),7);
 summary.desktop='Build and erase, undo, reload, bilingual switch, keyboard, camera, jump, replay, help and footer passed';
 await p.close();
 p=await open(390,844,true,'#fr');
 assert.equal(await p.locator('html').getAttribute('lang'),'fr-CA');assert.equal((await save(p)).reduced,true);
 assert.equal(await p.evaluate(()=>scrollY),0);await photo(p,'phone-fr');
 await spot(p,0).tap();await p.locator('#lang-en').tap();await spot(p,1).tap();
 await size(p,844,390);await photo(p,'rotate');
 await spot(p,2).tap();await isWon(p);
 await p.locator('#help').tap();await p.locator('#motion').tap();assert.equal((await save(p)).reduced,false);
 await p.locator('#replay').tap();assert.equal(await p.locator('#count').innerText(),'0/3');
 await size(p,320,640);await p.locator('#lang-fr').tap();await photo(p,'small-fr');
 for(let i of [2,0,1])await spot(p,i).tap();
 await isWon(p);
 await p.locator('#help').tap();await photo(p,'help-fr');await p.locator('#resume').tap();
 await size(p,390,844);await p.locator('#jump').tap();await p.waitForTimeout(180);assert(await p.evaluate(()=>foot>.2));
 const dev=await p.context().newCDPSession(p);
 const rect=await p.locator('#stick').boundingBox();
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+5}]});
 await p.waitForTimeout(560);
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert(await p.evaluate(()=>!homeView&&camera.position.z<6));
 await p.locator('#home').tap();await p.locator('#audio').tap();await p.reload();await ready(p);await isWon(p);
 assert.equal((await save(p)).muted,true);
 summary.touch='French link, tapping, reduced motion, rotation, joystick, jump, mute, reload, 320 and 390 px passed';
 await p.close();
 p=await open(1024,720,false,'',true);await spot(p,0).click();await p.locator('#help').click();
 assert((await p.locator('#saveStatus').innerText()).includes('off'));
 summary.storageBlocked='Gameplay still works with a warning in Help';
 assert.deepEqual(network,[]);assert.deepEqual(failures,[]);
 summary.errors=failures;summary.externalRequests=network;
 console.log(JSON.stringify(summary,null,2));fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(summary,null,2))
 }catch(err){console.error(failures);throw err}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
