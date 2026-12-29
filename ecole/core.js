/* Appli école : données, sauvegarde partagée avec Ascend, calculs (rappels, soirée, moyennes). */
'use strict';
var LSE='ecole-v1',LSI='ecole-img-v1',LSA='cuisine-app-v1',GHK='mv-gh-v1';
var $=function(s){return document.querySelector(s)};
var pad=function(n){return String(n).padStart(2,'0')};
var uid=function(){return Math.random().toString(36).slice(2,9)};
var key=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var parse=function(k){var a=k.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
var addD=function(k,n){var d=parse(k);d.setDate(d.getDate()+n);return key(d)};
var diffD=function(a,b){var x=parse(a),y=parse(b);return Math.round((Date.UTC(y.getFullYear(),y.getMonth(),y.getDate())-Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()))/864e5)};
var todayK=function(){return key(new Date())};
var mondayOf=function(k){var d=parse(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return key(d)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var tmin=function(t){return t?(+t.slice(0,2))*60+(+t.slice(3,5)):0};
var thm=function(m){m=Math.max(0,Math.round(m));return pad(Math.floor(m/60)%24)+':'+pad(m%60)};
var dur=function(m){m=Math.round(m);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+pad(m%60):'')};
var nf=function(x,d){return x==null||isNaN(x)?'–':(Math.round(x*Math.pow(10,d==null?1:d))/Math.pow(10,d==null?1:d)).toFixed(d==null?1:d).replace('.',',')};
var num=function(v){v=parseFloat(String(v||'').replace(',','.'));return isNaN(v)?null:v};
var JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],JC=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var dLong=function(k){var d=parse(k);return JOURS[d.getDay()]+' '+d.getDate()+' '+MOIS[d.getMonth()]};
var dShort=function(k){var d=parse(k);return JC[d.getDay()]+' '+d.getDate()+' '+MC[d.getMonth()]};
var dRel=function(k){var n=diffD(todayK(),k);return n===0?'aujourd’hui':n===1?'demain':n===-1?'hier':n>1&&n<7?JOURS[parse(k).getDay()]:dShort(k)};

/* matières de Raphaël (Terminale générale, spé SVT + PC, maths complémentaires) */
var SUBJ=[
 {id:'svt',n:'SVT',ab:'SVT',c:'#3F6B48',s:'#DCE7D6',spe:1},
 {id:'pc',n:'Physique-chimie',ab:'PC',c:'#3E6F8A',s:'#DCE8EF',spe:1},
 {id:'maths',n:'Maths compl.',ab:'Maths',c:'#5161A8',s:'#E1E4F4'},
 {id:'philo',n:'Philosophie',ab:'Philo',c:'#6B4FB3',s:'#E8E4F7'},
 {id:'es',n:'Ens. scientifique',ab:'ES',c:'#4F8A7E',s:'#DCEDE8'},
 {id:'hg',n:'Histoire-géo',ab:'HG',c:'#C8643B',s:'#F6DFD3'},
 {id:'ang',n:'Anglais',ab:'Ang.',c:'#A0426B',s:'#F3DCE6'},
 {id:'lv2',n:'LV2',ab:'LV2',c:'#B8871C',s:'#F3E6C4'},
 {id:'eps',n:'EPS',ab:'EPS',c:'#7A7A3A',s:'#ECEBD2'}
];
var SVTCH=[['Génotype','L’origine du génotype des individus'],['Transferts','Transferts horizontaux et endosymbioses'],['Populations','L’évolution des populations'],['Diversité','La diversification des génomes'],['Passé géol.','À la recherche du passé géologique'],['Plantes','La plante, productrice de matière'],['Climats','Les climats de la Terre'],['Nerfs','Comportements et nerfs'],['Muscle','Produire le mouvement'],['Stress','Le stress']];
var METH=[
 {id:'decouverte',n:'Découverte',d:'Le jour du cours : compréhension globale. Lecture active, puis tu l’expliques comme à un enfant de 5 ans.',st:[['Pré-test','Lis les titres et devine 3 questions qu’on pourrait te poser',.1],['Lecture active','Crayon en main, reformule chaque partie',.5],['Explique-le à un enfant de 5 ans','À voix haute ou sur une feuille blanche',.25],['Qu’est-ce que je n’ai pas compris ?','Note-le : ce sera la mission de ton R1',.15]]},
 {id:'blanche',n:'Feuille blanche',d:'Tu écris tout ce dont tu te souviens sans regarder, puis tu compares avec ta fiche.',st:[['Écris tout ce dont tu te souviens','Sans regarder ton cours',.55],['Compare avec ta fiche','Entoure ce qui manque',.25],['Note ce qui t’a manqué','Ce sera ta priorité au prochain rappel',.2]]},
 {id:'fiche',n:'Relecture + preuve',d:'Tu restitues d’abord, puis tu relis ta fiche et tu prouves que tu sais avec un exercice. Jamais de relecture seule.',st:[['Restitue sans regarder','5 min de feuille blanche',.25],['Relis ta fiche et complète-la','Ce qui manquait devient ta mission',.35],['Prouve-le','Un exercice ou une question d’annale',.4]]},
 {id:'exos',n:'Exercices et annales',d:'Tu refais des exercices ou un sujet de bac.',st:[['Fais les exercices','Sans regarder la correction',.75],['Corrige-toi','Note tes erreurs',.25]]},
 {id:'cartes',n:'Cartes',d:'Question, texte à trous ou schéma à légender. Chaque carte a son propre rythme : ratée, elle revient vite ; sue, elle s’espace.',st:[['Passe tes cartes','Seules les cartes dues sortent',1]]},
 {id:'voix',n:'Expliquer à voix haute',d:'Tu expliques le chapitre comme à un ami, sans tes notes.',st:[['Explique le chapitre','Comme à un ami, sans tes notes',.7],['Vérifie dans ton cours','Repère ce que tu as oublié',.3]]},
 {id:'mentale',n:'Carte mentale',d:'Tu redessines le chapitre en schéma, de mémoire.',st:[['Redessine le chapitre de mémoire','Le titre au centre, les idées autour',.7],['Compare avec ton cours','Complète dans une autre couleur',.3]]},
 {id:'examen',n:'Examen blanc',d:'Un sujet en conditions réelles, chrono en main, puis tu te corriges.',st:[['Sujet en conditions réelles','Chrono, sans cours',.8],['Corrige-toi','Tes erreurs deviennent tes missions',.2]]}
];
var KINDS=['D','R1','R2','R3','R4'];
var MISSION={D:'Comprendre les grandes lignes du chapitre',R1:'Je comprends les infos principales',R2:'Je maîtrise ce qui m’a bloqué',R3:'Je fais des liens avec d’autres chapitres',R4:'Je m’entraîne en conditions d’éval','R+':'Je reprends ce qui manquait',Ent:'J’entretiens : restitution rapide',Veille:'Prêt pour demain, en conditions d’éval','Prépa':'Je m’entraîne sur des sujets type',Devoir:'J’avance mon devoir'};
var KW={D:10,R1:15,R2:20,R3:20,R4:20,'R+':10,Ent:10};
var FMT={'Rédaction':'blanche','QCM':'cartes','Exercices':'exos','Oral':'voix'};
var FMTDEF={'Évaluation':'Rédaction','DS':'Exercices','Oral':'Oral','À rendre':''};
/* calendrier 2027 (Parcoursup et bac) */
var ROAD=[
 {d:'2026-12-17',t:'Carte des formations',s:'Repérer PASS et LAS',k:'p'},
 {d:'2027-01-18',e:'2027-03-11',t:'Formuler tes vœux',s:'Jusqu’à 10 vœux',k:'p',pr:'voeux'},
 {d:'2027-03-08',t:'Conseil de classe',s:'Fin du 1er semestre',k:'b'},
 {d:'2027-04-01',t:'Dossier complet',s:'Projets motivés à écrire',k:'p',pr:'proj'},
 {d:'2027-06-01',t:'Réponses Parcoursup',s:'',k:'p'},
 {d:'2027-06-14',t:'Philosophie',s:'8 h – 12 h',k:'b'},
 {d:'2027-06-16',e:'2027-06-17',t:'Spécialités SVT et PC',s:'8 h – 11 h 30, une par matinée',k:'b'},
 {d:'2027-06-21',e:'2027-07-02',t:'Grand oral',s:'2 questions à choisir',k:'b',pr:'go'}
];
var RK={p:'#D9A93B',b:'#2E4372'};

function emptyE(){
 var ch={};SUBJ.forEach(function(s){ch[s.id]=[]});
 ch.svt=SVTCH.map(function(c){return {id:uid(),n:c[1],sh:c[0],st:''}});
 return {v:1,at:0,set:{soir:'17:00',diner:'20:00',fin:'21:30',iv:[0,2,7,14,21],obj:15,rm:['decouverte','fiche','exos','mentale','cartes'],rmin:[30,30,45,30,60],cap:180,pomo:60,pmin:15,ret:.9,newMax:20,recomp:''},
  ch:ch,edt:[],notes:[],ev:[],rem:[],cours:{},cards:[],meth:[],add:{},log:[],days:{},bilan:{},qual:{},goal:{},seen:{},envD:'',dist:[],cr:{},inj:{},pg:{},obj:{voeux:[],proj:0,go:[],eps:[],epsN:8,epsD:'',fr:''},soir:null};
}
var E=null,IMG={};
function loadE(){try{var o=JSON.parse(localStorage.getItem(LSE)||'null');if(o&&o.v===1)return fixE(o)}catch(e){}return emptyE()}
function fixE(o){var b=emptyE();if(o.set&&String(o.set.rmin)==='30,20,25,20,20')o.set.rmin=[30,30,45,30,60];/* durées proposées plus réalistes (demande du 28/12) */Object.keys(b).forEach(function(k){if(o[k]===undefined)o[k]=b[k]});if(o.set.iv&&o.set.iv.length!==5){o.set.iv=b.set.iv;o.set.rm=b.set.rm;o.set.rmin=b.set.rmin}Object.keys(b.set).forEach(function(k){if(o.set[k]===undefined)o.set[k]=b.set[k]});Object.keys(b.obj).forEach(function(k){if(o.obj[k]===undefined)o.obj[k]=b.obj[k]});SUBJ.forEach(function(s){if(!o.ch[s.id])o.ch[s.id]=[]});injE(o);return o}
/* ajouts ponctuels demandés par Raphaël */
function injE(o){var I=o.inj||(o.inj={}),ch=false;
 if(!I.hgLun){I.hgLun=1;ch=true;var alt=(wkPar('2026-11-30')+1)%2,mon=o.edt.filter(function(c){return c.w===1&&c.s==='hg'});
  if(!mon.some(function(c){return c.b==='15:30'}))o.edt.push({w:1,s:'hg',a:'14:30',b:'15:30'});
  if(!mon.some(function(c){return c.a==='15:30'}))o.edt.push({w:1,s:'hg',a:'15:30',b:'16:30',p:alt})}
 return ch}
try{IMG=JSON.parse(localStorage.getItem(LSI)||'{}')||{}}catch(e){IMG={}}
var saveT=null;
function save(){E.at=Date.now();E.soir=soirSnap();dayRec();try{localStorage.setItem(LSE,JSON.stringify(E))}catch(e){toast('Mémoire pleine : retire des photos')}ghSoon()}
function imgSave(){try{localStorage.setItem(LSI,JSON.stringify(IMG))}catch(e){toast('Mémoire pleine : photo non gardée')}IMGD=true;ghSoon()}
/* Ascend : réglages (animations, thème) et rendez-vous du jour */
/* données d'Ascend : celles du même navigateur, sinon la copie lue dans la sauvegarde (appli école installée à part) */
var LSAC='ecole-asc-v1';
/* Ascend : la copie la plus récente entre celle de cet appareil et la sauvegarde (une vieille copie restée sur un appareil ne doit pas masquer le plan à jour) */
function ascend(){try{var a=JSON.parse(localStorage.getItem(LSA)||'null'),c=JSON.parse(localStorage.getItem(LSAC)||'null');if(a&&!a.tasks)a=null;if(c&&!c.tasks)c=null;if(a&&c)return (a.at||0)>(c.at||0)?a:c;return a||c}catch(e){return null}}
function ascSync(){
 if(!gh)return Promise.resolve();
 return ghReq('GET','data/state.json',null,true).then(function(r){return r.ok?r.json():null}).then(function(s){
  if(!s||!s.tasks)return;var o=JSON.stringify({tasks:s.tasks,vacw:s.vacw||{},at:s.at||0});if(o===localStorage.getItem(LSAC)){if(ascEvals()){save();render()}return}
  try{localStorage.setItem(LSAC,o)}catch(e){}if(ascEvals())save();render();
 }).catch(function(){});
}

/* cocher une tâche d'Ascend depuis l'appli école : on relit la sauvegarde, on change seulement cette tâche,
   et on renvoie avec l'empreinte exacte lue (si Ascend a écrit entre-temps, on relit et on recommence).
   Ascend reçoit le changement à sa prochaine synchro et le fusionne avec ses propres changements. */
function ascSet(id,done){
 if(!gh)return Promise.reject(new Error('gh'));
 var path='data/state.json',n=0;
 var go=function(){n++;return ghReq('GET',path,null,true).then(function(r){if(!r.ok)throw new Error('get '+r.status);return r.text()}).then(function(txt){
  return SYNC.sha(txt).then(function(h){var s=JSON.parse(txt);if(!s||s.v!==1||!Array.isArray(s.tasks))throw new Error('format');
   var t=s.tasks.filter(function(x){return x.id===id})[0];if(!t)throw new Error('absent');if(!!t.done===done)return s;
   t.done=done;t.doneAt=done?todayK():'';s.at=Math.max(Date.now(),(s.at||0)+1);
   return ghReq('PUT',path,{message:'École : '+(done?'coche':'décoche')+' « '+t.title+' »',content:b64(JSON.stringify(s)),sha:h}).then(function(w){
    if((w.status===409||w.status===422)&&n<4)return go();if(!w.ok)throw new Error('put '+w.status);return s})})})};
 return go().then(function(s){try{localStorage.setItem(LSAC,JSON.stringify({tasks:s.tasks,vacw:s.vacw||{},at:s.at||0}))}catch(e){}return s});
}
/* tout de suite à l'écran, avant la réponse de la sauvegarde */
function ascLocal(id,done){var a=ascend();if(!a)return;var c=JSON.parse(JSON.stringify(a));(c.tasks||[]).forEach(function(x){if(x.id===id){x.done=done;x.doneAt=done?todayK():''}});c.at=Math.max(Date.now(),(a.at||0)+1);try{localStorage.setItem(LSAC,JSON.stringify({tasks:c.tasks,vacw:c.vacw||{},at:c.at}))}catch(e){}}
/* rappels proposés après une tâche de cours cochée : R1 à R4 à partir d'aujourd'hui (la séance faite vaut la Découverte) */
function remPlan(d){return KINDS.slice(1).map(function(k,j){var i=j+1;return {k:k,d:addD(d,E.set.iv[i]),m:E.set.rm[i],min:estMin(k,E.set.rmin[i])}})}
function remPending(s,ch){return E.rem.some(function(r){return r.s===s&&r.ch===ch&&!r.done})}
/* les évals notées dans Ascend deviennent de vraies évals ici (une seule fois, sans doublon) */
var EVRX=/^(é|e)val|^ds\b|contr[ôo]le|interro|bac blanc/i;
function ascEvals(){var a=ascend();if(!a||!a.tasks)return false;var ch=false,seen={},no=E.set.ascNo||[];
 a.tasks.forEach(function(x){if(x.cat!=='ecole'||!EVRX.test(x.title||''))return;var s=ascSubj(x.title);if(!s)return;var k=x.date+'|'+x.title;seen[k]=1;if(no.indexOf(k)>=0)return;
  var e=E.ev.filter(function(e){return e.asc===k})[0]||E.ev.filter(function(e){return !e.asc&&e.s===s&&e.d===x.date&&!isDev(e)})[0];
  if(e){if(!e.asc){e.asc=k;ch=true}return}
  E.ev.push({id:uid(),asc:k,imp:1,ty:'Évaluation',s:s,t:x.title,d:x.date,ch:'',min:0,plan:{},fmt:FMTDEF['Évaluation'],pd:{}});ch=true});
 /* une éval déplacée ou retirée dans Ascend : celle importée suit, sauf si elle a déjà une note */
 E.ev=E.ev.filter(function(e){if(!e.asc||seen[e.asc])return true;ch=true;if(e.imp&&!E.notes.some(function(g){return g.ev===e.id}))return false;delete e.asc;return true});
 return ch}
/* matière d'une tâche d'Ascend, d'après son titre */
function ascSubj(t){var M=[[/physique|chimie|nomenclature|\b[PC]\d\b/i,'pc'],[/svt|g[ée]ologie/i,'svt'],[/\bmaths?\b/i,'maths'],[/g[ée]ographie|histoire|\bhg\b/i,'hg'],[/anglais/i,'ang'],[/\bES\b|enseignement scientifique/,'es'],[/philo/i,'philo'],[/espagnol|\blv2\b/i,'lv2'],[/\bEPS\b/,'eps']];for(var i=0;i<M.length;i++)if(M[i][0].test(t))return M[i][1];return ''}
function fxMode(){var a=ascend(),m=(a&&a.set&&a.set.fx)||'full';if(m==='force')return 'full';try{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return 'none'}catch(e){}return m}

/* ---------- sauvegarde GitHub (même jeton et même dépôt qu'Ascend) ---------- */
var gh=null,ghT=null,ghBusy=false,ghSha={},ghDirty=false,IMGD=false,syncState='ok',ghMsg='';
try{gh=JSON.parse(localStorage.getItem(GHK)||'null')}catch(e){gh=null}
function ghReq(method,path,body,raw,hd){
 return fetch('https://api.github.com/repos/'+gh.owner+'/'+gh.repo+'/contents/'+path+(method==='GET'?'?t='+Date.now():''),{method:method,cache:'no-store',headers:Object.assign({Authorization:'Bearer '+gh.token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},hd||{}),body:body?JSON.stringify(body):undefined})
}
function b64(s){var u=typeof s==='string'?new TextEncoder().encode(s):s,r='';for(var i=0;i<u.length;i+=8192)r+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(r)}
function ghPut(path,data,msg,retry){
 var getSha=ghSha[path]!==undefined?Promise.resolve(ghSha[path]):ghReq('GET',path).then(function(r){return r.ok?r.json().then(function(j){return j.sha}):null});
 return getSha.then(function(sha){
  var body={message:msg,content:b64(data)};if(sha)body.sha=sha;
  return ghReq('PUT',path,body).then(function(r){
   if((r.status===409||r.status===422)&&!retry){delete ghSha[path];return ghPut(path,data,msg,true)}
   if(!r.ok)throw new Error('put '+r.status);
   return r.json().then(function(j){ghSha[path]=j.content.sha})
  })
 })
}
function ghSoon(){if(!gh)return;ghDirty=true;syncDot();clearTimeout(ghT);ghT=setTimeout(function(){ghPush(false)},20000)}
function syncDot(){var e=document.getElementById('sdot');if(!e)return;if(!gh){e.hidden=true;return}e.hidden=false;e.className='sdot '+(syncState==='err'?'err':ghDirty?'wait':'ok')}
/* même synchronisation qu'Ascend (../sync.js) : fusion si l'iPhone et l'iPad ont changé tous les deux */
var SM={},ghAgain=null;
/* encore rien de personnel : seulement les chapitres de base et les pages envoyées par Claude */
function ePris(o){return !(o.notes||[]).length&&!(o.ev||[]).length&&!(o.rem||[]).length&&!(o.log||[]).length&&(o.edt||[]).length<=2&&!(o.cards||[]).some(function(c){return !c.pid||c.reps})&&!Object.keys(o.cours||{}).some(function(k){var c=o.cours[k];return c.html&&(!c.pgh||hsh(c.html)!==c.pgh)})&&!Object.keys(o.pg||{}).some(function(k){return Object.keys(o.pg[k].ck||{}).length})}
function syBusy(){var a=document.activeElement;return !$('#modal').hidden||!!$('#ed')||!!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))}
function eStore(){try{localStorage.setItem(LSE,JSON.stringify(E))}catch(e){}}
function syCfg(){return {path:'data/ecole.json',bk:'ecole-base-v1',mem:SM,req:ghReq,b64:b64,get:function(){return E},adopt:function(t){E=fixE(JSON.parse(t));eStore();rer()},busy:syBusy,empty:ePris}}
function syImg(){return {path:'data/ecole-img.json',bk:'ecole-base-img',req:ghReq,b64:b64,get:function(){return IMG},adopt:function(o){IMG=o;try{localStorage.setItem(LSI,JSON.stringify(IMG))}catch(e){}if(!syBusy())render()}}}
function ghRun(o){
 if(!gh)return Promise.resolve();
 if(ghBusy){ghAgain=Object.assign({},ghAgain||{},o);return ghRun.p||Promise.resolve()}
 ghBusy=true;clearTimeout(ghT);var res='';o.msg='École '+todayK()+' '+thm(new Date().getHours()*60+new Date().getMinutes());
 ghRun.p=SYNC.state(syCfg(),o).then(function(r){res=r;if(r!=='attente'&&r!=='vide')return SYNC.photos(syImg(),{pull:o.first||r==='recu'||r==='fusion',msg:'École photos'})})
  .then(function(){IMGD=false;ghDirty=res==='attente'||(res!=='vide'&&!!SM.base&&E.at!==JSON.parse(SM.base).at);syncState='ok';ghMsg=res==='envoye'||res==='fusion'?'Sauvegardé':'À jour';syncDot();if(ghDirty)ghSoon();
   if(o.manual)toast(res==='recu'||res==='fusion'?'Données récupérées':res==='envoye'?'Sauvegardé sur GitHub':'Déjà à jour')})
  .catch(function(e){syncState='err';ghMsg='Échec ('+(e&&e.message||'réseau')+')';syncDot();if(o.manual)toast('Échec de la sauvegarde');if(ghDirty)ghSoon()})
  .then(function(){ghBusy=false;var a=ghAgain;ghAgain=null;if(a)return ghRun(a)});
 return ghRun.p;
}
function ghPush(manual){return ghRun({manual:!!manual})}
function ghPull(manual,first){return ghRun({pull:true,manual:!!manual,first:!!first})}
/* documents (PDF, photos) : un fichier par document dans le dépôt de données */
function ghFile(id,ext,bytes){return ghPut('data/ecole/docs/'+id+'.'+ext,bytes,'École document')}
function ghOpen(path,type){
 if(!gh){toast('Connecte la sauvegarde dans Ascend');return}
 var w=window.open('','_blank');
 ghReq('GET',path,null,true).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){var u=URL.createObjectURL(new Blob([b],{type:type}));if(w)w.location=u;else location.href=u}).catch(function(){if(w)w.close();toast('Document introuvable')});
}
document.addEventListener('visibilitychange',function(){if(!gh)return;if(document.hidden){if(ghDirty)ghPush(false)}else ghPull(false).then(pgSync)});
setInterval(function(){if(gh&&!document.hidden&&!syBusy())ghPull(false)},60000);
window.addEventListener('online',function(){if(ghDirty)ghSoon()});

/* ---------- accès ---------- */
var sub=function(id){return SUBJ.filter(function(s){return s.id===id})[0]||SUBJ[0]};
var chOf=function(s,id){return (E.ch[s]||[]).filter(function(c){return c.id===id})[0]||null};
var chIdx=function(s,id){var a=E.ch[s]||[];for(var i=0;i<a.length;i++)if(a[i].id===id)return i+1;return 0};
var chName=function(s,id){var c=chOf(s,id);return c?(s==='pc'&&/^[PC]\s*\d+$/i.test(c.sh||'')?c.sh:'Chapitre '+chIdx(s,id)+(c.sh?' · '+c.sh:'')):''};
var meths=function(){return METH.concat(E.meth||[])};
var meth=function(id){return meths().filter(function(m){return m.id===id})[0]||METH[0]};
var evOf=function(id){return E.ev.filter(function(x){return x.id===id})[0]};
var remOf=function(id){return E.rem.filter(function(x){return x.id===id})[0]};
var isDev=function(x){return x.ty==='À rendre'};

/* ---------- rappels R1, R2, R3 ---------- */
function estMin(k,def){var L=E.log.filter(function(x){return x.k===k&&x.real>0}).slice(-5);if(L.length<3)return def;var a=L.reduce(function(p,x){return p+x.real},0)/L.length;return Math.max(10,Math.min(90,Math.round(a/5)*5))}
function evFor(s,ch,after){return E.ev.filter(function(e){return e.s===s&&e.ch===ch&&e.d>=(after||todayK())}).sort(function(a,b){return a.d<b.d?-1:1})[0]}
function addCourse(s,chId,d){
 var c=chOf(s,chId);if(!c)return;c.last=d;if(!c.st)c.st='cours';
 var C=E.cours[s+'|'+chId]||(E.cours[s+'|'+chId]={html:'',fiche:[],docs:[]});(C.dates||(C.dates=[])).push(d);
 var ev=evFor(s,chId,d),prev='';
 KINDS.forEach(function(k,i){var m=E.set.rm[i];if(k==='R4'&&ev&&ev.fmt&&FMT[ev.fmt])m=FMT[ev.fmt];if(m===prev)m=m==='cartes'?'blanche':'cartes';prev=m;
  E.rem.push({id:uid(),s:s,ch:chId,k:k,d:addD(d,E.set.iv[i]),m:m,min:estMin(k,E.set.rmin[i]),from:d,done:''})});
}
function remsFor(d,withDone){var t=todayK();return E.rem.filter(function(r){if(r.done)return withDone&&r.done===d;return r.d===d||(d===t&&r.d<t)})}
/* maîtrise d'un chapitre : chaque rappel noté la fait monter */
function mastery(s,ch){var m=0;E.rem.forEach(function(r){if(r.s===s&&r.ch===ch&&r.done&&r.sc)m+=(KW[r.k]||10)*r.sc/5});E.log.forEach(function(x){if(x.s===s&&x.ch===ch&&x.kind==='ev'&&x.sc)m+=8*x.sc/5});var pp=pageOf(s,ch);if(pp){var q=pgPts(pp);if(q[1])m+=10*q[0]/q[1]}var cs=E.cards.filter(function(c){return c.s===s&&c.ch===ch&&c.reps});if(cs.length){var ok=cs.filter(function(c){return !c.lapses||c.reps>c.lapses*2}).length;m+=10*ok/cs.length}return Math.min(100,Math.round(m))}
function stAuto(s,ch,clr){var c=chOf(s,ch);if(!c||c.stm)return;var M=mastery(s,ch);if(M>=80)c.st='ok';else if(c.st==='ok'||(c.st==='revoir'&&clr)||!c.st)c.st='cours'}
function C0(s,ch){var C=E.cours[s+'|'+ch];return C&&C.dates&&C.dates.length}
function rateRem(r,sc){
 r.sc=sc;var c=chOf(r.s,r.ch),nx=E.rem.filter(function(x){return x!==r&&!x.done&&x.s===r.s&&x.ch===r.ch}).sort(function(a,b){return a.d<b.d?-1:1})[0];
 if(sc<=2){if(c&&!c.stm)c.st='revoir';E.rem.push({id:uid(),s:r.s,ch:r.ch,k:'R+',d:addD(todayK(),2),m:r.m==='blanche'?'voix':'blanche',min:15,from:r.from,done:''})}
 else if(sc===5&&nx){var g=diffD(todayK(),nx.d);if(g>0)nx.d=addD(nx.d,Math.round(g*.3))}
 if((r.k==='R4'||r.k==='Ent')&&sc>=3&&todayK()<'2027-06-14')E.rem.push({id:uid(),s:r.s,ch:r.ch,k:'Ent',d:addD(todayK(),30),m:r.m==='cartes'?'blanche':'cartes',min:15,from:r.from,done:''});
 if(sc>2)stAuto(r.s,r.ch,true);
}
function lastMiss(s,ch,before){var L=E.log.filter(function(x){return x.s===s&&x.ch===ch&&x.miss&&(!before||x.at<before)});return L.length?L[L.length-1].miss:''}
/* ---------- évaluations : répartition des révisions ---------- */
function loadOn(d,skipEv){var m=0;remsFor(d).forEach(function(r){m+=r.min});E.ev.forEach(function(e){if(e.id!==skipEv&&e.plan&&e.plan[d])m+=e.plan[d]});return m}
function proposePlan(ev){
 var t=todayK(),days=[],plan={},left=ev.min||0;
 for(var i=4;i>=1;i--){var d=addD(ev.d,-i);if(d>=t)days.push(d)}
 if(!days.length)return plan;
 days.forEach(function(d){plan[d]=0});
 var vei=days[days.length-1];
 while(left>0){var best=null,bl=1e9;days.forEach(function(d){var l=loadOn(d,ev.id)+plan[d]+(d===vei&&plan[d]===0?-30:0);if(l<bl){bl=l;best=d}});var q=Math.min(30,left);plan[best]+=q;left-=q}
 return plan;
}
function prepPct(ev){var p=ev.plan||{},tot=0,dn=0;Object.keys(p).forEach(function(d){tot+=p[d];if(ev.pd&&ev.pd[d])dn+=p[d]});if(!tot&&ev.asc){/* éval venue d'Ascend : ses révisions sont les tâches de la matière prévues dans Ascend les 3 semaines avant */var a=ascend(),L=(a&&a.tasks||[]).filter(function(x){return x.cat==='ecole'&&x.date<ev.d&&x.date>=addD(ev.d,-21)&&!EVRX.test(x.title||'')&&ascSubj(x.title||'')===ev.s});if(L.length)return L.filter(function(x){return x.done}).length/L.length}return tot?dn/tot:(ev.done?1:0)}
function evBlocks(d){var o=[];E.ev.forEach(function(e){if(e.plan&&e.plan[d])o.push(e)});return o}

/* ---------- la soirée ---------- */
function fixedOn(d){
 var f=[];if(E.set.diner)f.push({t:tmin(E.set.diner),min:45,l:'Dîner',fx:1});
 var a=ascend();if(a&&a.tasks)a.tasks.forEach(function(t){if(t.date===d&&t.time&&!t.done)f.push({t:tmin(t.time),min:30,l:t.title,fx:1})});
 return f.sort(function(x,y){return x.t-y.t});
}
/* parité de la semaine, pour les cours une semaine sur deux */
function wkPar(d){return ((Math.floor(diffD('2024-01-01',mondayOf(d))/7)%2)+2)%2}
/* vacances : les semaines marquées dans Ascend (vacw, clé = lundi) n'ont pas de cours */
function vacOn(d){var a=ascend();return !!(a&&a.vacw&&a.vacw[mondayOf(d)])}
/* tâches École d'Ascend d'un jour, avec la page de révision qu'elles citent */
function ascToday(d){var a=ascend();return (a&&a.tasks||[]).filter(function(x){return x.date===d&&x.cat==='ecole'}).sort(function(p,q){return (p.time||'99')<(q.time||'99')?-1:1}).map(function(x){
 var pg=null;Object.keys(PG.p).forEach(function(id){var p=PG.p[id];if(!pg&&E.pg[id]&&E.pg[id].ch&&(p.keys||[]).some(function(k){return new RegExp('(^|[^\\w])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^\\w]|$)','i').test(x.title||'')}))pg={s:p.s,ch:E.pg[id].ch}});
 return {id:x.id,t:x.title,tm:x.time||'',dn:!!x.done,s:ascSubj(x.title||''),pg:pg}})}
function edtOn(d){if(vacOn(d))return [];var w=parse(d).getDay(),q=wkPar(d);return E.edt.filter(function(c){return c.w===w&&(c.p==null||c.p===q)}).sort(function(a,b){return a.a<b.a?-1:1})}
function soir(d){
 d=d||todayK();var bl=[];
 evBlocks(d).forEach(function(e){var v=addD(e.d,-1)===d;bl.push({id:'p:'+e.id+':'+d,ref:e,kind:'ev',s:e.s,ch:e.ch,l:isDev(e)?'Devoir':v?'Veille':'Prépa',t:isDev(e)?e.t:(v?'Veille · ':'')+e.t,min:e.plan[d]+(E.add['p:'+e.id+':'+d]||0),dn:!!(e.pd&&e.pd[d]),m:evMeth(e,v),urg:diffD(d,e.d)<=2,due:e.d})});
 remsFor(d,true).forEach(function(r){bl.push({id:r.id,ref:r,kind:'rem',s:r.s,ch:r.ch,l:r.k,t:r.k+' · '+(chOf(r.s,r.ch)?chName(r.s,r.ch):sub(r.s).n),min:r.min+(r.add||0),dn:!!r.done,late:!r.done&&r.d<todayK(),m:r.m})});
 bl.sort(function(a,b){return (prio(a)-prio(b))||((a.due||a.ref.d||'')<(b.due||b.ref.d||'')?-1:1)});
 var ed=edtOn(d),start=tmin(E.set.soir);if(ed.length)start=Math.max(start,tmin(ed[ed.length-1].b)+15);
 var fx=fixedOn(d),out=[],t=start,work=0,fi=0;
 var placeFixed=function(upto){while(fi<fx.length&&fx[fi].t<upto){if(fx[fi].t+fx[fi].min>start&&fx[fi].t>=start-60)out.push({fx:1,l:fx[fi].l,a:fx[fi].t,b:fx[fi].t+fx[fi].min,min:fx[fi].min});t=Math.max(t,fx[fi].t+fx[fi].min);fi++}};
 bl.forEach(function(b,i){
  if(work>=(E.set.pomo||60)&&i>0){var pm=E.set.pmin||15;out.push({pause:1,l:'Pause',a:t,b:t+pm,min:pm});t+=pm;work=0}
  placeFixed(t+b.min);
  b.a=t;b.b=t+b.min;out.push(b);t=b.b;work+=b.min;
 });
 var end=t,fin=tmin(E.set.fin);
 if(bl.length)placeFixed(end+120);
 var tot=bl.reduce(function(s,b){return s+b.min},0),dec=bl.filter(function(b){return b.l==='D'}).reduce(function(s,b){return s+b.min},0),a=ascend(),sl=a&&a.sleep&&a.sleep[d];
 return {d:d,start:start,end:end,blocks:out,work:bl,over:bl.length&&end>fin,tot:tot,cap:tot>(E.set.cap||180),dec:tot?dec/tot:0,tired:!!(sl&&sl.h&&sl.h<7),cur:bl.filter(function(b){return !b.dn})[0]||null};
}
function soirSnap(){var p=soir(todayK());return {d:p.d,a:p.work.length?thm(p.start):'',b:p.work.length?thm(p.end):'',tot:p.tot,cur:p.cur?p.cur.t:'',bl:p.blocks.filter(function(b){return !(b.fx&&b.a>=p.end)}).map(function(b){return {a:thm(b.a),b:thm(b.b),l:b.fx||b.pause?b.l:(b.kind==='rem'?b.l+' '+sub(b.s).ab:sub(b.s).ab),c:b.fx||b.pause?'':sub(b.s).c,dn:b.dn?1:0,fx:b.fx||b.pause?1:0}})}}

function prio(b){if(b.kind==='ev')return b.urg?0:b.l==='Devoir'?7:6;return {D:1,R1:2,R2:3,'R+':3,R3:4,R4:5,Ent:8}[b.l]||5}
function evMeth(e,v){if(e.m)return e.m;if(isDev(e))return '';var f=e.fmt||FMTDEF[e.ty];if(v)return f==='QCM'?'cartes':f==='Oral'?'voix':'examen';return FMT[f]||'exos'}
/* alléger : passe à demain les rappels les moins urgents (R4, R3, entretiens) */
function lighten(d,ratio){var p=soir(d),cap=Math.min(E.set.cap||180,ratio?p.tot*ratio:1e9),fin=tmin(E.set.fin),moved=0;
 var c=p.work.filter(function(b){return !b.dn&&b.kind==='rem'&&/R3|R4|Ent/.test(b.l)}).sort(function(a,b){return prio(b)-prio(a)});
 for(var i=0;i<c.length;i++){var q=soir(d);if(q.tot<=cap&&q.end<=fin)break;c[i].ref.d=addD(d,1);c[i].ref.add=0;moved++}
 return moved}
/* journal des jours (série, points Ascend) */
function dayRec(){var t=todayK(),p=soir(t),real=E.log.filter(function(x){return x.d===t}).reduce(function(s,x){return s+(x.real||0)},0);E.days[t]={n:p.work.length,dn:p.work.filter(function(b){return b.dn}).length,real:real,plan:p.tot}}
/* une semaine en chiffres (bilan, quêtes) */
function wkStat(ws){var we=addD(ws,6),o={real:0,plan:0,full:0,days:0,cards:0,ex:0,dec:0,sc:[],dist:0,bil:0};
 for(var i=0;i<7;i++){var d=addD(ws,i),x=E.days[d];if(x&&x.n){o.days++;o.plan+=x.plan||0;if(x.dn>=x.n)o.full++}o.cards+=E.cr[d]||0;if(E.bilan[d]&&E.bilan[d].ok)o.bil++}
 E.log.forEach(function(l){if(l.d>=ws&&l.d<=we){o.real+=l.real||0;if(l.k==='D')o.dec+=l.real||0;if(l.sc)o.sc.push(l.sc);if(l.m==='examen')o.ex++}});
 E.dist.forEach(function(x){if(x.d>=ws&&x.d<=we)o.dist++});return o}
function streak(){var d=todayK(),n=0,D=E.days;if(!(D[d]&&D[d].n&&D[d].dn>=D[d].n))d=addD(d,-1);for(var i=0;i<400;i++){var x=D[d];if(x&&x.n){if(x.dn>=x.n)n++;else break}else if(x===undefined&&i>7)break;d=addD(d,-1)}return n}

/* ---------- cartes : chaque carte a son rythme (FSRS, l'algorithme d'Anki) ---------- */
var FW=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755],FD=-0.5,FF=19/81;
var clampD=function(x){return Math.max(1,Math.min(10,x))};
function fRet(t,S){return Math.pow(1+FF*t/S,FD)}
function fIv(S){var r=E.set.ret||.9;return Math.max(1,Math.min(365,Math.round(S/FF*(Math.pow(r,1/FD)-1))))}
function fNext(c,g){/* g : 1 à revoir, 2 difficile, 3 bien, 4 facile */
 var t=todayK(),o={};
 if(!c.S){o.S=FW[g-1];o.D=clampD(FW[4]-(g-3)*FW[5])}
 else{var el=Math.max(0,diffD(c.last||t,t)),R=fRet(el,c.S),D=c.D;
  o.D=clampD(FW[7]*(FW[4]-FW[5])+(1-FW[7])*(D-FW[6]*(g-3)));
  o.S=g===1?Math.min(c.S,FW[11]*Math.pow(D,-FW[12])*(Math.pow(c.S+1,FW[13])-1)*Math.exp(FW[14]*(1-R))):(el===0?c.S:c.S*(Math.exp(FW[8])*(11-D)*Math.pow(c.S,-FW[9])*(Math.exp(FW[10]*(1-R))-1)*(g===2?FW[15]:1)*(g===4?FW[16]:1)+1))}
 o.iv=g===1?1:fIv(o.S);return o}
/* les 4 réponses, intervalles toujours croissants comme dans Anki */
function fAll(c){var o=[null,fNext(c,1),fNext(c,2),fNext(c,3),fNext(c,4)];o[3].iv=Math.max(o[3].iv,o[2].iv);o[4].iv=Math.max(o[4].iv,o[3].iv+1);return o}
function newToday(){var t=todayK();return E.cards.filter(function(c){return c.first===t}).length}
function dueCards(s,ch){var t=todayK(),nw=Math.max(0,(E.set.newMax||20)-newToday());return E.cards.filter(function(c){if((s&&c.s!==s)||(ch&&c.ch!==ch)||c.due>t)return false;if(!c.reps){if(nw<=0)return false;nw--}return true})}
function cardGrade(c,g){var o=fAll(c)[g],t=todayK();if(!c.reps)c.first=t;c.S=o.S;c.D=o.D;c.last=t;c.iv=o.iv;c.due=addD(t,o.iv);c.reps=(c.reps||0)+1;if(g===1)c.lapses=(c.lapses||0)+1}
function cardOk(c){cardGrade(c,3)}
function cardKo(c){cardGrade(c,1)}
function nextIv(c){return fAll(c)[3].iv}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}

/* ---------- notes et moyennes ---------- */
function schoolStart(k){var d=parse(k||todayK()),y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;return y+'-09-01'}
/* semestres : le 1er se termine la veille du conseil de classe (8 mars) */
var S1END='03-07';
function trimOf(k){var y=+schoolStart(k).slice(0,4);return k<=(y+1)+'-'+S1END?1:2}
function trimRange(n,k){var y=+schoolStart(k).slice(0,4);return n===1?[y+'-09-01',(y+1)+'-'+S1END]:[(y+1)+'-03-08',(y+1)+'-08-31']}
/* comme au lycée : le barème compte dans le poids (une note sur 10 coef 1 pèse comme un coef 0,5) */
function avgOf(list){var s=0,c=0;list.forEach(function(g){var on=g.on||20,co=(g.co||1)*on/20;s+=g.v/on*20*co;c+=co});return c?s/c:null}
function subjAvg(s,a,b,extra){return avgOf(E.notes.filter(function(g){return g.s===s&&(!a||g.d>=a)&&(!b||g.d<=b)}).concat(extra&&extra.s===s?[extra]:[]))}
function genAvg(a,b,extra){var v=[];SUBJ.forEach(function(s){var x=subjAvg(s.id,a,b,extra);if(x!=null)v.push(x)});return v.length?v.reduce(function(p,q){return p+q},0)/v.length:null}
function trimAvgs(s){var t=todayK(),n=trimOf(t),r=trimRange(n,t),p=n>1?trimRange(n-1,t):null;var f=s?function(a,b){return subjAvg(s,a,b)}:genAvg;return {n:n,cur:f(r[0],r[1]),prev:p?f(p[0],p[1]):null,year:f(schoolStart(t),null)}}
function bacEst(){
 var y=schoolStart(),gen=genAvg(y,null);if(gen==null)return null;
 var g=function(s){var v=subjAvg(s,y,null);return v==null?gen:v},fr=num(E.obj.fr);if(fr==null)fr=gen;
 return (40*gen+10*fr+8*g('philo')+16*g('svt')+16*g('pc')+10*gen)/100;
}

/* ---------- utilitaires d'affichage partagés ---------- */
function ring(pct,size,col,soft,label,cls){var r=size/2-3-(size>56?0:0),sw=size>56?6:6;r=size/2-sw/2-1;var c=2*Math.PI*r,v=Math.max(0,Math.min(1,pct))*c;return '<svg role="img" aria-label="'+esc(label||Math.round(pct*100)+' %')+'" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" style="flex:none;display:block"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+soft+'" stroke-width="'+sw+'"/><circle class="ring2" cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round"'+(v<.5?' stroke-opacity="0"':'')+' stroke-dasharray="'+v.toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="13" font-weight="700" fill="currentColor">'+esc(cls||Math.round(pct*100)+' %')+'</text></svg>'}
function toast(t){var e=$('#toast');if(!e)return;e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){e.hidden=true},2200)}
function celebrate(o){
 if(fxMode()==='none'){toast(o.title);return}
 var old=document.getElementById('celeb');if(old)old.remove();var d=document.createElement('div');d.id='celeb';d.setAttribute('role','alertdialog');d.setAttribute('aria-label',o.title);
 var cs=['#2E4372','#D9A93B','#3F6B48','#C8643B','#6B4FB3'],cf='',n=fxMode()==='soft'?0:(o.conf||18);
 for(var i=0;i<n;i++)cf+='<i style="--x:'+Math.round(Math.random()*100)+'%;--c:'+cs[i%5]+';--r:'+Math.round(Math.random()*180)+'deg;--r2:'+Math.round(360+Math.random()*540)+'deg;--t:'+(2.2+Math.random()*1.8).toFixed(2)+'s;--dl:'+(Math.random()*.6).toFixed(2)+'s"></i>';
 d.innerHTML='<div class="cf" aria-hidden="true">'+cf+'</div><div class="cc"><div class="lbl">'+esc(o.eyebrow||'')+'</div><div class="cn">'+esc(o.big||'✓')+'</div><div class="ct">'+esc(o.title)+'</div><div class="mute" style="font-size:14px">'+esc(o.text||'')+'</div><button class="btn primary" style="margin-top:8px;min-width:140px">Continuer</button></div>';
 var end=function(){if(d.parentNode)d.remove()};d.addEventListener('click',end);document.body.appendChild(d);setTimeout(end,5000);
 try{if(navigator.vibrate)navigator.vibrate([40])}catch(e){}
}

/* ---------- pages de révision (cours au propre, éval, cartes, erreurs) ----------
   Écrites par Claude dans le dépôt de données : data/pages/index.json + data/pages/<id>.json.
   L'appli les lit, range chaque page dans son chapitre (créé s'il manque), met le cours dans « Mon cours »
   et les cartes dans le paquet du chapitre. */
var LSP='ecole-pg-v1',PG={idx:[],p:{}};
try{PG=JSON.parse(localStorage.getItem(LSP)||'null')||PG}catch(e){}
function claudeUrl(s){var u=(PG.claude||{})[s];return typeof u==='string'&&/^https:\/\/claude\.ai\//.test(u)?u:''}
function pgSave(){try{localStorage.setItem(LSP,JSON.stringify(PG))}catch(e){}}
var nrm=function(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()};
function hsh(s){s=String(s||'');var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h}
function pgSync(){
 if(!gh)return Promise.resolve();
 ascSync();
 return ghReq('GET','data/pages/index.json',null,true).then(function(r){if(!r.ok)return null;return r.json()}).then(function(ix){
  if(!ix||!ix.pages)return;PG.idx=ix.pages;PG.claude=ix.claude||{};/* liens des conversations Claude par matière, rangés dans les données privées */
  var need=ix.pages.filter(function(e){return !PG.p[e.id]||PG.p[e.id].maj!==e.maj});
  return Promise.all(need.map(function(e){return ghReq('GET','data/pages/'+e.id+'.json',null,true).then(function(r){return r.ok?r.json():null}).then(function(p){if(p&&p.id===e.id)PG.p[e.id]=p}).catch(function(){})}))
   .then(function(){pgSave();if(pgApply())save();render()});
 }).catch(function(){});
}
/* le chapitre d'une page : par son id, sinon par son nom court ou son titre, sinon créé */
function pgChap(p){
 var L=E.ch[p.s]||(E.ch[p.s]=[]),w=(E.pg[p.id]||{}).ch,c=w&&L.filter(function(x){return x.id===w})[0];
 if(c)return c;
 var sh=nrm(p.ch.sh),n=nrm(p.ch.n);
 c=L.filter(function(x){return (sh&&nrm(x.sh)===sh)||(n&&nrm(x.n)===n)})[0];
 if(!c){c={id:uid(),n:p.ch.n,sh:p.ch.sh||'',st:''};L.push(c)}
 return c;
}
/* cours de la page → html du cahier (éditable, cherchable, lexique) */
function pgHtml(p){
 return (p.cours||[]).map(function(x){
  if(x.k)return '<p class="kick">'+esc(x.k)+(x.t?' · '+esc(x.t):'')+'</p>'+(x.p?'<blockquote>'+x.p+'</blockquote>':'');
  return '<h3>'+esc(x.t)+'</h3>'+(x.r?'<p class="rs">'+esc(x.r)+'</p>':'')+(x.html||'');
 }).join('');
}
function pgApply(){
 var ch=false,t=todayK();
 Object.keys(PG.p).forEach(function(id){
  var p=PG.p[id];if(!p||!SUBJ.some(function(S){return S.id===p.s}))return;
  var c=pgChap(p),G=E.pg[id]||(E.pg[id]={ck:{},cards:[]});
  if(G.ch!==c.id){G.ch=c.id;ch=true}
  if(G.maj===p.maj)return;
  var k=p.s+'|'+c.id,C=E.cours[k]||(E.cours[k]={html:'',fiche:[],docs:[]}),nh=pgHtml(p);
  if(!C.html||hsh(C.html)===C.pgh){C.html=nh;C.pgh=hsh(nh);C.mod=Date.now();delete C.pgNew}else C.pgNew=p.maj;
  (p.cartes||[]).forEach(function(x){var pid=id+':'+x.id;
   /* carte déjà importée : on met à jour son texte, son rythme ne bouge pas */
   if(G.cards.indexOf(pid)>=0){E.cards.forEach(function(k){if(k.pid===pid){k.q=x.q;k.a=x.a;if(x.ah)k.ah=x.ah;else delete k.ah}});return}
   G.cards.push(pid);var k={id:uid(),pid:pid,s:p.s,ch:c.id,ty:'q',q:x.q,a:x.a,due:t,reps:0};if(x.ah)k.ah=x.ah;E.cards.push(k)});
  G.maj=p.maj;ch=true;
 });
 /* raccourcis pour Ascend : une tâche école qui cite le chapitre ouvre la page */
 try{localStorage.setItem('ecole-links-v1',JSON.stringify(Object.keys(PG.p).filter(function(id){return E.pg[id]&&E.pg[id].ch}).map(function(id){var p=PG.p[id];return {k:p.keys||[],h:'ecole/#page/'+p.s+'/'+E.pg[id].ch,t:p.titre}})))}catch(e){}
 return ch;
}
function pageOf(s,ch){var id=Object.keys(E.pg||{}).filter(function(i){return E.pg[i].ch===ch&&PG.p[i]&&PG.p[i].s===s})[0];return id?PG.p[id]:null}
/* points clés de la page : cochés / total */
/* banque d'exercices : E.pg[id].ex[qid] = {k:1 réussi | 0 raté, d:jour, n:essais} */
/* type d'exercice : application directe, entraînement, type bac (q.ty, sinon d'après l'étiquette) */
var QTY={app:'Application',entr:'Entraînement',bac:'Type bac'};
function qTy(se,q){if(QTY[q.ty])return q.ty;var t=q.tag||'';if(se.from==='bac'||/type bac/i.test(t))return 'bac';if(/^applications?\b/i.test(t))return 'app';return 'entr'}
/* conseil : quand chaque notion travaillée par les applications a au moins un exercice réussi (et aucun raté),
   on propose l'entraînement ; même règle de l'entraînement vers le type bac. Sans notions (q.no) : tous réussis. */
function exLevel(p,k){var X=(E.pg[p.id]||{}).ex||{},Q=[],N={};
 (p.eval||[]).forEach(function(se){se.q.forEach(function(q){if(qTy(se,q)===k)Q.push(q)})});
 if(!Q.length)return {n:0,ok:false};
 Q.forEach(function(q){(q.no||[]).forEach(function(x){var e=X[q.id],o=N[x]||(N[x]={ok:0,ko:0});if(e&&e.k)o.ok++;else if(e)o.ko++})});
 var ks=Object.keys(N);
 if(!ks.length)return {n:Q.length,ok:Q.every(function(q){var e=X[q.id];return e&&e.k})};
 return {n:Q.length,ok:ks.every(function(x){return N[x].ok&&!N[x].ko}),no:ks};
}
function exNext(p){var A=exLevel(p,'app'),T=exLevel(p,'entr'),B=exLevel(p,'bac');
 if(A.ok&&T.n&&!T.ok)return {to:'entr',t:A.no?'Tu as réussi chaque notion de base ('+A.no.join(', ')+') en application. Passe aux exercices d’entraînement.':'Tu as réussi tous les exercices d’application : les bases sont acquises. Passe aux exercices d’entraînement.',b:'Aller à l’entraînement'};
 if(T.ok&&B.n&&!B.ok)return {to:'bac',t:T.no?'Tu as réussi chaque notion à l’entraînement ('+T.no.join(', ')+'). Tu es prêt pour les sujets type bac.':'Entraînement réussi. Tu es prêt pour les sujets type bac.',b:'Aller aux sujets type bac'};
 return null}
function pgEx(p){var X=(E.pg[p.id]||{}).ex||{},o={tot:0,ok:0,ko:[]};(p.eval||[]).forEach(function(se){se.q.forEach(function(q){o.tot++;var e=X[q.id];if(e&&e.k)o.ok++;else if(e)o.ko.push(q.id)})});return o}
function pgPts(p){var G=E.pg[p.id]||{ck:{}},n=0,d=0;(p.eval||[]).forEach(function(se){se.q.forEach(function(q){var t=q.ck.filter(function(x){return !x.g}).length;n+=t;d+=Math.min(t,(G.ck[q.id]||[]).length)})});return [d,n]}
