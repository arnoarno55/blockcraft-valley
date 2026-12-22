const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const out=path.resolve(process.argv[3]||'test-results');fs.mkdirSync(out,{recursive:true});
const entry=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:820}});
 page.on('console',m=>{if(m.type()!=='warning')console.log(m.text())});
 page.on('pageerror',e=>console.log(e));
 await page.goto(entry);await page.waitForTimeout(1050);
 for(let [width,height] of [[1366,820],[390,844],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(550);
  console.log(await page.evaluate(()=>[document.querySelector('#load').hidden,document.querySelector('#load').textContent,typeof renderer==='object'?renderer.info.render:null]));
  await page.screenshot({path:path.join(out,width+'.jpg'),quality:94})
 }
}finally{await browser.close()}
})()
