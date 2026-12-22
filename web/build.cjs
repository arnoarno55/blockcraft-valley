// Rebuild the exact four public files in site/. No external build services.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const out=path.join(__dirname,'../site'),root='/blockcraft-valley/',origin='https://arnaudjoakim.com';
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
fs.mkdirSync(path.join(out,'fr'),{recursive:true});
execFileSync(process.execPath,[path.join(__dirname,'../package.cjs'),path.join(out,'play.html')],{stdio:'inherit'});
fs.copyFileSync(path.join(__dirname,'share.jpg'),path.join(out,'share.jpg'));
for(let language of ['en','fr']){
 const fr=language==='fr',pick=(a,b)=>fr?b:a;
 const url=origin+root+pick('','fr/'),next=root+pick('fr/','#en');
 const title='BlockCraft Valley · '+pick('Free 3D block-building game for kids','Jeu de construction 3D gratuit pour enfants')+' | Arnaud Joakim';
 const description=pick('Build a bridge for Pip the rabbit, then create houses and towers with seven kinds of blocks. Play free in your browser with no ads or account.','Aide Pip le lapin à traverser le ruisseau, puis construis des maisons et des tours avec sept types de blocs. Joue gratuitement, sans publicité ni compte.');
 const alt=pick('Pip waits beside three glowing bridge spaces, with a duck in the brook.','Pip attend près des trois cases dorées du pont. Un canard nage dans le ruisseau.');
 const structured={'@context':'https://schema.org','@type':'VideoGame',name:'BlockCraft Valley',description,url,image:origin+root+'share.jpg',genre:pick('Sandbox','Construction libre'),inLanguage:language+'-CA',gamePlatform:'Web browser',playMode:'https://schema.org/SinglePlayer',isAccessibleForFree:true,author:{'@type':'Person',name:'Arnaud Joakim',url:origin+'/'}};
 const html=`<!doctype html>
<html lang="${language}-CA"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-CA" href="${origin+root}">
<link rel="alternate" hreflang="fr-CA" href="${origin+root}fr/">
<link rel="alternate" hreflang="x-default" href="${origin+root}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:image" content="${origin+root}share.jpg">
<meta property="og:image:alt" content="${alt}">
<meta property="og:locale" content="${language}_CA">
<link rel="icon" href="/brand/icons/favicon.svg">
<link rel="apple-touch-icon" href="/brand/icons/apple-touch-icon.png">
<link rel="stylesheet" href="/brand/brand.css">
<link rel="stylesheet" href="/brand/site.css">
<script type="application/ld+json">${JSON.stringify(structured)}</script>
<script>
try{
 const key='aj.language.v1',lc='${language}';
 if(lc==='en'&&location.hash!=='#en'&&localStorage.getItem(key)==='fr'){
   window.switchingLanguage=true;location.replace('${root}fr/')
 }else localStorage.setItem(key,lc)
}catch(e){}
</script>
${read('measurement.html').replace('if (!secure) return;', 'if (!secure || window.switchingLanguage) return;')}
<style>
${read('welcome.css')}
</style>
</head>
<body id="top" class="aj-app">
<header class="wrap"><a class="aj-sign" href="/"><img src="/brand/pilot-light.svg" width="42" height="42" alt="">Arnaud Joakim</a>
<a class="languages" id="language" href="${next}" aria-label="${pick('Switch to French','Passer en anglais')}"><span lang="en">EN</span><span lang="fr">FR</span></a></header>
<main class="wrap">
<section class="intro">
<div class="copy">
<p class="category">${pick('Free 3D block-building game','Jeu de construction 3D gratuit')}</p>
<h1>BlockCraft <em>Valley</em></h1>
<p>${pick('Build a bridge to the carrots for Pip the rabbit. Or skip the bridge and make a castle of your own.','Construis un pont pour que Pip le lapin puisse atteindre les carottes. Tu peux aussi commencer par ton propre château.')}</p>
<a id="begin" class="aj-button" href="${root}play.html#${language}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 2 18 10 4 18Z"/></svg>${pick('Play now','Jouer')}</a>
</div>
<div class="art"><img fetchpriority="high" src="${root}share.jpg" width="1200" height="630" alt="${alt}"></div>
</section>
<section class="how"><h2>${pick('Your first three blocks','Tes trois premiers blocs')}</h2>
<ol>
<li>${pick('Pick one of seven blocks. You can use as many as you like.','Choisis un des sept blocs. Tu peux en utiliser autant que tu veux.')}</li>
<li>${pick('Tap or click the three glowing spots on the water. Watch Pip hop across!','Touche les trois cases dorées sur l’eau ou clique dessus. Regarde Pip traverser!')}</li>
<li>${pick('Stack more blocks to build a tower. Try the eraser or Undo to change it.','Empile des blocs pour bâtir une tour. Utilise la gomme ou le bouton Annuler pour la modifier.')}</li>
</ol>
<details><summary>${pick('How to move and build','Comment bouger et construire')}</summary>
<p>${pick('Drag to look around. On a keyboard, move with W A S D and jump with Space. Use the arrows to aim and Enter to place a block. On a touchscreen, move with the round pad and jump with the up arrow. Use the house button to return to Pip.','Glisse pour regarder autour de toi. Au clavier, bouge avec W A S D et saute avec la barre d’espace. Vise avec les flèches et pose un bloc avec Entrée. Sur un écran tactile, déplace-toi avec le disque et saute avec la flèche vers le haut. La maison te ramène à Pip.')}</p></details>
<details><summary>${pick('For families','Pour les familles')}</summary>
<p>${pick('This single-player game has no ads, chat, purchases or accounts. This introduction uses the site’s optional statistics. The game runs without analytics. Your world saves in the current browser when storage is available. Clearing browser data can erase it.','Ce jeu solo ne comporte ni publicité, ni clavardage, ni achats, ni compte. Cette page de présentation utilise les statistiques facultatives du site. Le jeu fonctionne sans outil de suivi. Le monde est sauvegardé dans le navigateur si le stockage est disponible. Effacer les données du navigateur peut supprimer la partie.')}</p>
<p>${pick('A browser with WebGL is required. Sound and motion controls are in the game.','Un navigateur compatible avec WebGL est nécessaire. Le jeu permet de régler le son et de réduire les mouvements.')}</p></details>
</section>
</main>
${read('footer.html')}
</body></html>`;
 fs.writeFileSync(path.join(out,fr?'fr/index.html':'index.html'),html)
}
