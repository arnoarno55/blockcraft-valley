const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const {pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce',colorScheme:'light'});
  await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await p.waitForSelector('#load',{state:'hidden'});await p.evaluate(()=>document.fonts.ready);
  await p.addStyleTag({content:'#task,#worldtools,#nametag,#legend,#quick,#help,#audio,#languages,#belt small{visibility:hidden}#dock{bottom:0;--size:52px}header{height:62px}'});
  await p.waitForTimeout(250);
  for(let quality=94;quality>55;quality--){
   const data=await p.screenshot({type:'jpeg',quality});
   if(data.includes(Buffer.from([60,63])))continue;
   console.log('JPEG',quality,data.length);fs.writeFileSync(path.resolve(__dirname,'../web/share.jpg'),data);return
  }
  throw Error('Try capturing another frame')
 }finally{await browser.close()}
})()
