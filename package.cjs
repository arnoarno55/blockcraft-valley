// Bundle without a server, custom runtime, network services or install step.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const data = (file,mime) => 'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
let html=read('index.html');
const css=read('brand/brand.css').replaceAll(/\.\/fonts\/(\w+).woff2/g,(_,font)=>data('brand/fonts/'+font+'.woff2','font/woff2'))+'\n'+read('style.css');
html=html.replace('<link rel="stylesheet" href="brand/brand.css">',()=>'<style>\n'+css+'\n</style>').replace('<link rel="stylesheet" href="style.css">','');
html=html.replaceAll(/<script src="(.+?)"><\/script>/g,(_,file)=>'<script>\n'+read(file).replaceAll(/<\/script/gi,'<\\/script')+'\n</script>');
for(let [file,mime] of [['brand/pilot-light.svg','image/svg+xml'],['brand/icons/favicon.svg','image/svg+xml'],['brand/icons/apple-touch-icon.png','image/png']])html=html.replaceAll(file,data(file,mime));
const licenses=['vendor/Three-LICENSE.txt','brand/fonts/dmsans.txt','brand/fonts/fredoka.txt','brand/fonts/outfit.txt'].map(read).join('\n\n');
html=html.replace('</body>',()=>'<script type="text/plain" id="licences">\n'+licenses+'\n</script>\n</body>');
const target=path.resolve(process.argv[2]||'BlockCraft Valley.html');
fs.writeFileSync(target,html,'utf8');
console.log('Built',path.basename(target),fs.statSync(target).size,'bytes');
