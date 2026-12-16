// Збирає mafia/index.html і mafia/en/index.html з teksty.js:  node mafia/_build.js
const fs=require('fs'),path=require('path'),D=__dirname;global.window=global;global.HRA=require(D+'/hra.js');global.matchMedia=()=>({matches:true});require(D+'/teksty.js');require(D+'/scena.js');
const V=process.argv[2]||Date.now().toString(36),B='https://molodprostir.com.ua/mafia/';
const LOGO=fs.readFileSync(D+'/../privatnist.html','utf8').match(/<a class="brand"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];
const H='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21C5 16 2 12.500 2 8.500A5.500 5.500 0 0 1 12 5.500a5.500 5.500 0 0 1 10 3c0 4-3 7.500-10 12.500z"/></svg>';
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
for(const l of ['uk','en']){const T=TXT[l],en=l==='en',u=en?B+'en/':B,br=en?'“Believe in Yourself”':'«Повір у себе»';
const ds=en?'Play Mafia online with friends on webcam. Free, in your browser: random roles, an animated night city and a ready script for the host.':'Грайте в мафію онлайн з друзями й вебкамерами. Безкоштовно, просто в браузері: випадкові ролі, нічне місто й готові слова для ведучого.';
const ld={"@context":"https://schema.org","@type":"WebApplication",name:en?'Mafia online':'Мафія онлайн',url:u,description:ds,applicationCategory:'GameApplication',operatingSystem:'Any',inLanguage:l,isAccessibleForFree:true,offers:{"@type":"Offer",price:"0",priceCurrency:"UAH"},publisher:{"@type":"Organization",name:'Молодіжний простір «Повір у себе»',url:'https://molodprostir.com.ua/'}};
const ex=en?'The city wakes up. The mafia came for a victim, but the doctor was there. Everyone is alive!':'Місто прокидається. Уночі мафія прийшла по свою жертву, але лікар був поруч. Усі живі!';
const roli=['civ','maf','don','cop','doc'].map(r=>`<li style="--c1:${MIASTO.ART[r][0]};--c2:${r==='cop'?'#fff':'#1B2559'}">${MIASTO.emblema(r)}<h3>${T.roli[r][0]}</h3><p>${T.roli[r][1]}</p></li>`).join('');
const lg=`<a class="lg" href="https://molodprostir.com.ua/">${LOGO}<span><b>${en?'Believe in Yourself':'Повір у себе'}</b><small>${en?'youth space':'молодіжний простір'}</small></span></a>`;
const h=`<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${T.t}</title>
<meta name="description" content="${ds}">
<link rel="canonical" href="${u}"><link rel="alternate" hreflang="uk" href="${B}"><link rel="alternate" hreflang="en" href="${B}en/"><link rel="alternate" hreflang="x-default" href="${B}en/">
<meta property="og:title" content="${T.t}"><meta property="og:description" content="${ds}"><meta property="og:url" content="${u}"><meta property="og:type" content="website"><meta property="og:image" content="${B}img/og-${l}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0D1446">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700;800&family=Unbounded:wght@700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/mafia/style.css?v=${V}">
</head>
<body>
<div id="home">
<header class="h-top"><div class="wrap">${lg}<nav><button class="btn sm sun dn" type="button" data-donat aria-label="${T.donate}">${H}<span>${T.donate}</span></button><a class="btn tem sm" href="${en?'/mafia/':'/mafia/en/'}" hreflang="${en?'uk':'en'}">${T.mova}</a></nav></div></header>
<main>
<section class="hero"><canvas aria-hidden="true"></canvas><div class="wrap"><h1>${T.h1}</h1><p class="lead">${T.lead}</p><p class="h-note">${T.nofree}</p><div class="h-act"><button class="btn" type="button" data-new>${T.create}</button><form class="h-join" novalidate><input name="kod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="90" placeholder="${T.codePh}" aria-label="${T.codePh}"><button class="btn" type="submit">${T.join}</button></form></div><p class="h-err" role="alert"></p></div></section>
<section class="sek"><div class="wrap"><h2>${T.how}</h2><ol class="kr">${[1,2,3,4].map(i=>`<li><h3>${T['how'+i]}</h3><p>${T['how'+i+'t']}</p></li>`).join('')}</ol></div></section>
<section class="sek roli"><div class="wrap"><h2>${T.rolesH}</h2><ul class="rl">${roli}</ul></div></section>
<section class="sek hst"><div class="wrap"><div><h2>${T.hostH}</h2><p class="p1">${T.hostT}</p></div><div class="repl"><b>${T.hostEx}</b><p>${ex}</p></div></div></section>
<section class="sek"><div class="wrap"><h2>${T.faqH}</h2><div class="faq">${T.faq.map(x=>`<details><summary>${E(x[0])}</summary><p>${E(x[1])}</p></details>`).join('')}</div></div></section>
<section class="kin"><div class="wrap"><div><h2>${T.donT}</h2><p>${T.donP}</p></div><button class="btn" type="button" data-donat>${H}${T.donate}</button></div></section>
</main>
<footer class="pid"><div class="wrap"><a class="lg" href="https://molodprostir.com.ua/">${LOGO}<span><small>${T.by}</small><b>${br}</b></span></a><a href="https://molodprostir.com.ua/privatnist.html">${en?'Privacy (in Ukrainian)':'Конфіденційність'}</a></div></footer>
</div>
<div id="app"></div>
<script src="/mafia/nalasht.js?v=${V}"></script><script src="/mafia/peerjs.min.js"></script><script src="/mafia/hra.js?v=${V}"></script><script src="/mafia/teksty.js?v=${V}"></script><script src="/mafia/scena.js?v=${V}"></script><script src="/mafia/merezha.js?v=${V}"></script><script src="/mafia/app.js?v=${V}"></script>
</body>
</html>
`;fs.writeFileSync(D+(en?'/en':'')+'/index.html',h)}
