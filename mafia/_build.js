// Збирає mafia/index.html і mafia/en/index.html з teksty.js:  node mafia/_build.js
const fs=require('fs'),path=require('path'),D=__dirname;global.window=global;global.HRA=require(D+'/hra.js');global.matchMedia=()=>({matches:true});require(D+'/teksty.js');require(D+'/scena.js');
const V=process.argv[2]||Date.now().toString(36),B='https://molodprostir.com.ua/mafia/';
const LOGO=fs.readFileSync(D+'/../privatnist.html','utf8').match(/<a class="brand"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];
const H='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21C5 16 2 12.500 2 8.500A5.500 5.500 0 0 1 12 5.500a5.500 5.500 0 0 1 10 3c0 4-3 7.500-10 12.500z"/></svg>';
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');

// Нічна вулиця для гри з ліхтариком. Мафіозі сховані за речами
function vul(){const W=1600,H=620,n=[];const rc=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const dim=(x,w,f,top)=>{let s=rc(x,top,w,520-top,f);return s};
const vk=(x,y,f,in1='')=>`<g transform="translate(${x} ${y})">${rc(-6,-6,82,102,'#fff',4)}${rc(0,0,70,90,f)}${in1}<path d="M35 0v90M0 45h70" stroke="#fff" stroke-width="5"/>${rc(-10,92,90,10,'#DCE3FB',3)}</g>`;
const maf=(x,y,m=1)=>`<g transform="translate(${x} ${y}) scale(${m})"><path d="M22 120c0-34 14-46 28-46s28 12 28 46z" fill="#1B2559"/><path d="M50 78l-8 14 8 28 8-28z" fill="#fff"/><path d="M50 84l-4 8 4 24 4-24z" fill="#FF5C8A"/><ellipse cx="50" cy="56" rx="21" ry="24" fill="#EBB48C"/>${MIASTO.ART.maf[2]}<path d="M42 72c5 5 13 4 17-2" stroke="#8E3B3B" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const kv=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-3 0c-2-14-12-14-16-22 10 0 16 4 18 12 0-12 4-20 12-26 2 14-2 24-10 36z" fill="#3E9B6E"/><circle cx="-18" cy="-24" r="7" fill="${c}"/><circle cx="12" cy="-38" r="8" fill="${c}"/>${rc(-16,0,30,24,'#C9552F',3)}</g>`;
const s=`<rect width="${W}" height="${H}" fill="#3A49C9"/>`
+dim(0,330,'#FF8870',60)+dim(330,390,'#FFC93C',120)+dim(720,360,'#8FE0C6',40)+dim(1080,520,'#FF5C8A',95)
+Array.from({length:26},(_,i)=>rc(14+(i*73)%300,80+(i*47)%420,26,9,'#EE7257',2)).join('')+Array.from({length:20},(_,i)=>rc(1100+(i*97)%460,115+(i*53)%380,28,9,'#E24577',2)).join('')
+vk(50,110,'#2B3FD6')+vk(200,110,'#FFDC7C',`<ellipse cx="35" cy="72" rx="17" ry="20" fill="#1B2559"/><circle cx="35" cy="46" r="13" fill="#1B2559"/><path d="M24 40l2-14 9 8 9-8 2 14z" fill="#1B2559"/><circle cx="30" cy="46" r="2.500" fill="#DAF767"/><circle cx="40" cy="46" r="2.500" fill="#DAF767"/>`)
+vk(390,170,'#8496FF')+vk(560,170,'#2B3FD6')+vk(780,90,'#FFDC7C')+vk(940,90,'#2B3FD6')+vk(1150,145,'#FFDC7C',kv(35,66,'#FF8870'))+vk(1310,145,'#2B3FD6')+vk(1470,145,'#8496FF')
+`<g>${rc(96,300,130,220,'#1B2559',8)}${rc(108,312,106,200,'#2B3FD6',4)}<circle cx="200" cy="415" r="6" fill="#FFC93C"/></g>`
+`<g>${rc(380,330,300,190,'#fff',6)}${rc(394,344,272,120,'#B9C4FF')}<path d="M366 330h328l-18-46H384z" fill="#FF5C8A"/><path d="M420 284l-10 46h54l2-46zM512 284l2 46h54l-6-46zM606 284l10 46h54l-22-46z" fill="#fff"/>${rc(430,410,60,54,'#C9552F',4)}${kv(540,440,'#FFC93C')}${kv(610,440,'#FF5C8A')}</g>`
+maf(792,236,1.55).replace('<g ','<g class="m0" ')+`<g>${rc(740,330,150,190,'#1B2559',8)}${rc(752,342,126,170,'#4BB594',4)}<circle cx="862" cy="430" r="6" fill="#FFC93C"/></g>`
+`<g><path d="M1000 520V300" stroke="#5B3420" stroke-width="26"/><circle cx="1000" cy="250" r="92" fill="#3E9B6E"/><circle cx="930" cy="300" r="58" fill="#3E9B6E"/><circle cx="1066" cy="296" r="62" fill="#4DB07F"/><circle cx="980" cy="200" r="52" fill="#4DB07F"/></g>`
+`<g>${rc(1300,320,150,200,'#1B2559',8)}${rc(1312,332,126,180,'#7A4BD6',4)}<circle cx="1330" cy="425" r="6" fill="#FFC93C"/></g>`
+rc(0,515,W,H-515,'#8E97C9')+rc(0,560,W,H-560,'#2A3168')+Array.from({length:14},(_,i)=>rc(20+i*120,586,64,8,'#FFC93C',3)).join('')
+maf(1110,372,1.4)+`<g>${rc(1090,438,180,18,'#C9552F',5)}${rc(1090,466,180,18,'#C9552F',5)}${rc(1104,484,14,58,'#1B2559')}${rc(1242,484,14,58,'#1B2559')}${rc(1104,440,14,50,'#1B2559')}${rc(1242,440,14,50,'#1B2559')}</g>`
+maf(246,384,1.35)+`<g><path d="M226 452h132l-12 100H238z" fill="#3E9B6E"/>${rc(218,436,148,18,'#2E7D57',6)}<path d="M262 472l5 66M292 472v66M322 472l-5 66" stroke="#2E7D57" stroke-width="7" stroke-linecap="round"/></g>`
+`<g transform="translate(560 470)">${rc(0,24,230,52,'#2B3FD6',20)}<path d="M40 28 70-12h84l36 40z" fill="#2B3FD6"/><path d="M58 24 78-2h32v26zM118-2h30l22 26h-52z" fill="#BFE9FF"/><circle cx="52" cy="78" r="23" fill="#14102E"/><circle cx="52" cy="78" r="10" fill="#DCE3FB"/><circle cx="180" cy="78" r="23" fill="#14102E"/><circle cx="180" cy="78" r="10" fill="#DCE3FB"/><circle cx="221" cy="46" r="7" fill="#FFE9A8"/></g>`
+`<g><path d="M1520 540V250q0-34 34-34" stroke="#1B2559" stroke-width="11" fill="none"/><ellipse cx="1558" cy="218" rx="24" ry="10" fill="#1B2559"/></g>`;
const sv=c=>`<svg class="${c}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
return `<div class="lih-k">${sv('t')}${sv('s')}<div class="lih-b">${[[54.1,52],[73.6,74],[19.6,74]].map(p=>`<button type="button" aria-label="@MAF@" style="left:${p[0]}%;top:${p[1]}%"></button>`).join('')}</div></div>`}
for(const l of ['uk','en']){const T=TXT[l],en=l==='en',u=en?B+'en/':B,br=en?'“Believe in Yourself”':'«Повір у себе»';
const ds=en?'Play Mafia online with friends on webcam. Free, in your browser: random roles, an animated night city and a ready script for the host.':'Грайте в мафію онлайн з друзями й вебкамерами. Безкоштовно, просто в браузері: випадкові ролі, нічне місто й готові слова для ведучого.';
const ld={"@context":"https://schema.org","@type":"WebApplication",name:en?'Mafia online':'Мафія онлайн',url:u,description:ds,applicationCategory:'GameApplication',operatingSystem:'Any',inLanguage:l,isAccessibleForFree:true,offers:{"@type":"Offer",price:"0",priceCurrency:"UAH"},publisher:{"@type":"Organization",name:'Молодіжний простір «Повір у себе»',url:'https://molodprostir.com.ua/'}};
const ex=en?'The city wakes up. The mafia came for a victim, but the doctor was there. Everyone is alive!':'Місто прокидається. Уночі мафія прийшла по свою жертву, але лікар був поруч. Усі живі!';
const roli=['civ','maf','don','cop','doc'].map(r=>`<li><div class="rk" style="--c1:${MIASTO.ART[r][0]};--c2:${r==='cop'?'#fff':'#1B2559'}"><div class="ra">${LOGO}</div><div class="rb1">${MIASTO.emblema(r)}<h3>${T.roli[r][0]}</h3><p>${T.roli[r][1]}</p></div></div></li>`).join('');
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
<link rel="stylesheet" href="/mafia/golovna.css?v=${V}">
</head>
<body>
<div id="home">
<header class="h-top"><div class="wrap">${lg}<nav><button class="btn sm sun dn" type="button" data-donat aria-label="${T.donate}">${H}<span>${T.donate}</span></button><a class="btn tem sm" href="${en?'/mafia/':'/mafia/en/'}" hreflang="${en?'uk':'en'}">${T.mova}</a></nav></div></header>
<main>
<div class="svt"><div class="svt-c"><canvas aria-hidden="true"></canvas></div>
<section class="hero"><div class="wrap"><h1 aria-label="${T.h1}">${[...T.h1].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</h1><p class="lead">${T.lead}</p><p class="h-note">${T.nofree}</p><div class="h-act"><button class="btn" type="button" data-new>${T.create}</button><form class="h-join" novalidate><input name="kod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="90" placeholder="${T.codePh}" aria-label="${T.codePh}"><button class="btn" type="submit">${T.join}</button></form></div><p class="h-err" role="alert"></p></div><p class="h-skr">${T.skrol}</p></section>
<section class="nch" data-s="0"><div class="nch-l"><div class="wrap"><div class="nch-t"><h2>${T.nT}</h2><ol>${T.nich.map((x,i)=>`<li${i?'':' class="on"'}><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol><div class="nch-p" aria-hidden="true">${T.nich.map(()=>'<i></i>').join('')}</div></div>
<div class="ekr" aria-hidden="true"><div class="ekr-s">${[0,1,2,3,4,5].map(i=>`<div class="vk1" data-i="${i}">${MIASTO.liudyna(i)}<b>${(en?['Olivia','Nick','Sofia','Max','Lisa','Tim']:['Оля','Назар','Софія','Максим','Ліза','Тимур'])[i]}</b><div class="kr1"><i>${LOGO}</i><em class="${i===3?'m':''}">${MIASTO.emblema(i===3?'maf':i===1?'cop':i===4?'doc':'civ')}</em></div>${i===0?'<svg class="tri" viewBox="0 0 160 90" preserveAspectRatio="none"><path pathLength="100" d="M92 0 81 22 94 34 74 52 86 63 70 90M81 22 52 14 30 20M94 34l28 4 38-12M74 52 44 50 22 64 0 61M86 63l30 10 22 17"/></svg>':''}${i===3?`<div class="vrn"><svg viewBox="0 0 24 24"><path pathLength="1" d="M4 12.500 9.500 18 20 6.500"/></svg><span>${T.nV}</span></div>`:''}</div>`).join('')}<svg class="lin" viewBox="0 0 300 200" preserveAspectRatio="none"><path pathLength="1" d="M150 50Q100 100 60 150"/><path pathLength="1" d="M250 50Q160 90 60 150"/><path pathLength="1" d="M150 150Q105 185 60 150"/></svg><div class="pv1"></div><div class="pn1"></div><div class="spl"><span>${T.sleeping}</span></div><svg class="kur" viewBox="0 0 24 24"><path d="M5 2l14 11-6.500.8L16 21l-3 1.300-3.300-7.200L5 19z" fill="#fff" stroke="#0D1446" stroke-width="1.500" stroke-linejoin="round"/></svg></div></div>
</div></div></section></div>
<section class="sek roli"><div class="wrap"><h2>${T.rolesH}</h2><ul class="rl">${roli}</ul></div></section>
<section class="lih"><div class="wrap lih-h"><h2>${T.shT}</h2><p>${T.shP}</p><p class="lih-n" role="status">${T.shN.replace('{n}','0')}</p></div><div class="lih-v">${vul().replace(/@MAF@/g,T.shB)}</div><div class="lih-ok" hidden><h3>${T.shOk}</h3><p>${T.shOkP}</p><button class="btn" type="button" data-new>${T.create}</button></div></section>
<section class="sek hst"><div class="wrap"><div><h2>${T.hostH}</h2><p class="p1">${T.hostT}</p></div><div class="repl"><b>${T.hostEx}<span class="hv" aria-hidden="true">${'<i></i>'.repeat(14)}</span></b><p>${ex.split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ')}</p></div></div></section>
<section class="sek"><div class="wrap"><h2>${T.faqH}</h2><div class="faq">${T.faq.map(x=>`<details><summary>${E(x[0])}</summary><p>${E(x[1])}</p></details>`).join('')}</div></div></section>
<section class="fnl"><div class="wrap"><h2>${T.finT}</h2><p>${T.finP}</p><button class="btn" type="button" data-new>${T.create}</button></div><div class="fnl-l" aria-hidden="true">${[5,2,1,4,3,0].map(i=>`<div>${MIASTO.liudyna(i)}</div>`).join('')}</div></section>
<section class="kin"><div class="wrap"><div><h2>${T.donT}</h2><p>${T.donP}</p></div><button class="btn" type="button" data-donat>${H}${T.donate}</button></div></section>
</main>
<footer class="pid"><div class="wrap"><a class="lg" href="https://molodprostir.com.ua/">${LOGO}<span><small>${T.by}</small><b>${br}</b></span></a><a href="https://molodprostir.com.ua/privatnist.html">${en?'Privacy (in Ukrainian)':'Конфіденційність'}</a></div></footer>
</div>
<div id="app"></div>
<script src="/mafia/nalasht.js?v=${V}"></script><script src="/mafia/peerjs.min.js"></script><script src="/mafia/hra.js?v=${V}"></script><script src="/mafia/teksty.js?v=${V}"></script><script src="/mafia/scena.js?v=${V}"></script><script src="/mafia/merezha.js?v=${V}"></script><script src="/mafia/golovna.js?v=${V}"></script><script src="/mafia/app.js?v=${V}"></script>
</body>
</html>
`;fs.writeFileSync(D+(en?'/en':'')+'/index.html',h)}
