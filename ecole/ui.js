/* Appli école : écrans et actions. */
'use strict';
var ui={tab:'jour',dir:'',sel:null,wk:null,view:'sem',dt:'rap',mo:null,draft:null,chSel:{},cs:null,cd:null,src:'',sim:{v:'',e:''}};
var IC={
 search:'<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
 home:'<path d="M4 11l8-7 8 7v9H4z"/>',moon:'<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',book:'<path d="M5 4h9a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h9"/>',
 cards:'<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 012 2v11"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',play:'<path d="M8 5l11 7-11 7z"/>',next:'<path d="M9 5l7 7-7 7"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',star:'<path d="M12 4l2.4 5 5.6.8-4 3.9.9 5.5L12 16.6 7.1 19.2 8 13.7 4 9.8 9.6 9z"/>'
};
var ico=function(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'};
var TABS=[['jour','Ce soir','moon'],['semaine','Agenda','cal'],['matieres','Cours','book'],['cartes','Cartes','cards'],['objectifs','Objectifs','flag']];
var PARENT={bilan:'jour',page:'matieres',fb:'matieres',cahier:'matieres',recherche:'matieres',ajout:'semaine',m:'matieres',cours:'matieres',carte:'matieres',seance:'jour',reviser:'jour'};
var cap=function(s){return s.charAt(0).toUpperCase()+s.slice(1)};
var R=function(){return (location.hash||'#jour').slice(1).split('/').map(decodeURIComponent)};
var hdr=function(title,subt,right,back){return '<div class="top">'+(back?'<a class="iconbtn" href="#'+back+'" aria-label="Retour">'+ico('back')+'</a>':'')+'<div class="tt"><h1>'+esc(title)+'</h1>'+(subt?'<div class="sub">'+subt+'</div>':'')+'</div>'+(right||'')+'</div>'};
var gearBtn='<button class="iconbtn" data-a="settings" aria-label="Réglages">'+ico('gear')+'<span class="sdot" id="sdot" hidden></span></button>';
var badge=function(k,s,sm){return '<span class="rbadge'+(sm?' sm':'')+'" style="background:'+(k==='Veille'||k==='Prépa'?'var(--night)':k==='Devoir'?'#B8871C':sub(s).c)+'">'+esc(k==='Veille'?'Vei':k==='Prépa'?'Pré':k==='Devoir'?'Dev':k)+'</span>'};
var subTag=function(s){var o=sub(s);return '<span class="tag" style="background:'+o.s+';color:#2B2A26">'+esc(o.n)+'</span>'};

/* ---------- Aujourd'hui ---------- */
function nowMin(){var n=new Date();return n.getHours()*60+n.getMinutes()}
function vJour(){
 var t=todayK(),p=soir(t),h=hdr('Ce soir',cap(dLong(t)),gearBtn)+COL,y=E.bilan[addD(t,-1)],sk=streak();
 var fresh=!E.edt.length&&!E.rem.length&&!E.ev.length&&!ascToday(t).length;
 if(fresh)h+='<section class="card"><h2 class="h2">Pour démarrer</h2><div class="steps"><button class="stp" data-a="settings" style="border:0;text-align:left;font:inherit"><span class="n">1</span><div><b>Ton emploi du temps</b><div class="small mute">À la main ou importé depuis l’ENT (.ics)</div></div></button><a class="stp" href="#matieres" style="text-decoration:none"><span class="n">2</span><div><b>Tes chapitres</b><div class="small mute">Chaque soir, tu coches ici les cours vus : la Découverte et les rappels se placent seuls</div></div></a><a class="stp" href="#ajout" style="text-decoration:none"><span class="n">3</span><div><b>Ta prochaine évaluation</b><div class="small mute">L’appli répartit tes révisions avant</div></div></a></div></section>';
 /* les 3 priorités décidées hier soir */
 if(y&&y.prio&&y.prio.some(Boolean)){y.pd=y.pd||{};h+='<section class="card"><div class="row"><h2 class="h2">Tes 3 priorités</h2><span class="small mute">décidées hier soir</span></div>'+y.prio.map(function(x,i){return x?'<button class="item'+(y.pd[i]?' done':'')+'" data-a="prio" data-i="'+i+'" style="border:0;background:var(--inset);text-align:left;font:inherit;color:inherit;min-height:48px"><span class="rbadge sm" style="background:'+(y.pd[i]?'var(--sage)':'var(--track)')+';color:'+(y.pd[i]?'#fff':'var(--ink)')+'">'+(y.pd[i]?'✓':i+1)+'</span><span class="b t">'+esc(x)+'</span></button>':''}).join('')+'</section>'}
 /* les cours du jour à cocher */
 var ed=edtOn(t),seen={};
 if(ed.length&&nowMin()>=tmin(ed[0].a)){var rows='',uniq=[];ed.forEach(function(c){if(uniq.indexOf(c.s)<0)uniq.push(c.s)});
  uniq.forEach(function(s){var k=t+'|'+s,v=E.seen[k],o=sub(s),chs=E.ch[s]||[];
   rows+='<div class="item" style="background:'+o.s+'33;padding:8px"><span class="rbadge sm" style="background:'+o.c+'">'+esc(o.ab.slice(0,4))+'</span><span class="b">'+(v?'<span class="t" style="display:block">'+esc(chName(s,v))+'</span><span class="s">Découverte ce soir, puis R1 à R4</span>':(chs.length?'<select class="input" id="cs_'+s+'" aria-label="Chapitre vu en '+esc(o.n)+'" style="min-height:40px">'+chs.map(function(c,i){return '<option value="'+c.id+'"'+(c===(chs.filter(function(x){return !C0(s,x.id)})[0])?' selected':'')+'>'+(i+1)+' · '+esc(c.sh||c.n)+'</option>'}).join('')+'</select>':'<span class="s">Ajoute d’abord les chapitres dans Cours</span>'))+'</span>'+(v?'<button class="iconbtn" style="width:40px;height:40px" data-a="cphoto" data-s="'+s+'" aria-label="Photo du tableau">'+ico('img')+'</button>':(chs.length?'<button class="btn sm primary" data-a="seen" data-s="'+s+'">Vu</button>':''))+'</div>'});
  h+='<section class="card"><div class="row"><h2 class="h2">Cours d’aujourd’hui</h2><span class="small mute">coche le chapitre vu</span></div>'+rows+'</section>'}
 /* Ce soir : une seule liste, tâches d'Ascend (à cocher ici) et rappels de l'appli, dans l'ordre des heures */
 var AT=ascToday(t),L=[];
 AT.forEach(function(x){var o=x.s?sub(x.s):null;L.push({tm:x.tm||'99:99',dn:x.dn,h:'<div class="item'+(x.dn?' done':'')+'" style="background:'+(o?o.s+'33':'var(--inset)')+';padding:6px 8px"><button class="ck" data-a="ascdone" data-id="'+esc(x.id)+'" aria-pressed="'+x.dn+'" aria-label="'+(x.dn?'Décocher ':'Cocher ')+esc(x.t)+'">'+(x.dn?'✓':'')+'</button><span class="small" style="width:42px;flex:none;font-weight:700;color:var(--mute)">'+esc(x.tm||'–')+'</span><span class="b"><span class="t" style="display:block">'+esc(x.t)+'</span></span>'+(x.pg?'<a class="btn sm" href="#page/'+x.pg.s+'/'+x.pg.ch+'">Ma page</a>':'')+'</div>'})});
 p.work.forEach(function(b){var o=sub(b.s),cur=p.cur&&b===p.cur,ed=b.kind==='rem'?'editrem':'editev',eid=b.kind==='rem'?b.id:b.ref.id;
  L.push({tm:thm(b.a),dn:b.dn,h:'<div class="item'+(b.dn?' done':'')+'" style="background:'+o.s+'33;padding:6px 8px'+(cur?';box-shadow:inset 0 0 0 2px '+o.c:'')+'">'+badge(b.l,b.s,1)+'<span class="small" style="width:42px;flex:none;font-weight:700;color:var(--mute)">'+thm(b.a)+'</span><button class="b" data-a="'+ed+'" data-id="'+eid+'" style="border:0;background:none;text-align:left;font:inherit;color:inherit;padding:0;min-height:40px"><span class="t" style="display:block">'+esc(b.t)+'</span><span class="s">'+esc(o.n)+(b.m?' · '+esc(meth(b.m).n):'')+' · '+dur(b.min)+(b.late?' · en retard':'')+'</span></button>'+(b.dn?'':'<a class="btn sm'+(cur?' primary':'')+'" href="#seance/'+encodeURIComponent(b.id)+'" aria-label="Lancer la séance">'+ico('play')+'</a>')+'</div>'})});
 L.sort(function(x,y){return x.tm<y.tm?-1:x.tm>y.tm?1:0});
 if(L.length){var nd=L.filter(function(x){return x.dn}).length;
  h+='<section class="card" style="gap:6px"><div class="row"><h2 class="h2">Au programme</h2><span class="small mute">'+nd+' / '+L.length+' fait'+(nd>1?'s':'')+(sk>1?' · série '+sk+' j':'')+'</span></div>'+L.map(function(x){return x.h}).join('');
  if(p.work.length){var warn=[];if(p.tired)warn.push('Tu as peu dormi cette nuit.');if(p.cap)warn.push('Plus de '+dur(E.set.cap)+' de travail : au-delà, ça rapporte peu.');if(p.over)warn.push('Ta soirée finit après '+E.set.fin.replace(':',' h ')+'.');
   if(warn.length&&p.cur)h+='<div class="small" style="color:var(--terra)">'+warn.join(' ')+'</div>'+(p.tired||p.cap||p.over?'<button class="btn sm" data-a="light" style="align-self:flex-start">Alléger : passer R3, R4 à demain</button>':'')}
  h+='</section>'}
 else if(!fresh)h+='<section class="card"><span class="small mute">Rien de prévu ce soir.</span></section>';
 var dcn=dueCards().length;if(dcn)h+='<a class="btn" href="#cartes" style="min-height:48px">Revoir mes cartes · '+dcn+'</a>';
 if(p.work.length&&(!p.cur||nowMin()>=tmin(E.set.fin)))h+=E.bilan[t]&&E.bilan[t].ok?'<a class="card" href="#bilan"><div class="row"><h2 class="h2">Point du soir fait</h2><span class="small mute">demain : '+esc((E.bilan[t].prio||[]).filter(Boolean)[0]||'')+'</span></div></a>':'<a class="btn primary" href="#bilan" style="min-height:52px">Faire le point du soir (2 min)</a>';
 return h;
}

/* ---------- Point du soir ---------- */
function vBilan(){
 var t=todayK(),p=soir(t),L=E.log.filter(function(x){return x.d===t}),real=L.reduce(function(s,x){return s+(x.real||0)},0),dn=p.work.filter(function(b){return b.dn});
 var dec=L.filter(function(x){return x.k==='D'}).reduce(function(s,x){return s+x.real},0),dist=E.dist.filter(function(x){return x.d===t}),sc=L.filter(function(x){return x.sc}),B=E.bilan[t]||{};
 var top={};dist.forEach(function(x){top[x.k]=(top[x.k]||0)+1});var tk=Object.keys(top).sort(function(a,b){return top[b]-top[a]})[0];
 var h=hdr('Point du soir',cap(dLong(t)),'','jour');
 h+='<section class="night"><div class="row"><span class="lbl">Ce soir</span><span class="small mute">'+dn.length+' / '+p.work.length+' fait'+(dn.length>1?'s':'')+'</span></div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center">'+[[dur(real),'travaillé'],[dur(p.tot),'prévu'],[sc.length?nf(sc.reduce(function(s,x){return s+x.sc},0)/sc.length)+' / 5':'–','tes rappels']].map(function(x){return '<div><div style="font:600 20px var(--disp)">'+x[0]+'</div><span class="xs mute">'+x[1]+'</span></div>'}).join('')+'</div><div class="small mute">Découverte '+dur(dec)+' · rappels '+dur(Math.max(0,real-dec))+' · '+(dist.length?dist.length+' distraction'+(dist.length>1?'s':'')+(tk?' (surtout : '+tk.toLowerCase()+')':''):'aucune distraction notée')+'</div>'+(p.work.length&&dn.length>=p.work.length&&E.set.recomp?'<div class="small" style="color:#E8C770">Récompense gagnée : '+esc(E.set.recomp)+'</div>':'')+'</section>';
 var fr=L.filter(function(x){return x.miss});
 h+='<section class="card"><h2 class="h2">Ce qui a coincé</h2>'+(fr.length?fr.map(function(x){return '<div class="small"><b style="color:'+sub(x.s).c+'">'+esc(sub(x.s).ab+' · '+(chName(x.s,x.ch)||''))+'</b> : '+esc(x.miss)+'</div>'}).join(''):'<div class="small mute">Rien de noté. Ce qui t’a manqué en séance devient la mission du rappel suivant.</div>')+'</section>';
 var tm=addD(t,1),q=soir(tm),sug=q.work.slice(0,3).map(function(b){return b.t}),pr=B.prio||sug;
 h+='<section class="card"><div class="row"><h2 class="h2">Demain</h2><span class="small mute">'+(q.work.length?q.work.length+' prévu'+(q.work.length>1?'s':'')+' · '+dur(q.tot):'rien de prévu')+'</span></div><span class="small mute">Être stratège le soir : choisis tes 3 priorités pour ne pas t’embrouiller demain.</span>'+[0,1,2].map(function(i){return '<input class="input" id="pr'+i+'" value="'+esc(pr[i]||'')+'" placeholder="Priorité '+(i+1)+'">'}).join('')+'</section>';
 h+='<button class="btn primary" data-a="bilanok" style="min-height:52px">Valider le point du soir</button>';
 return h;
}

/* ---------- Semaine ---------- */
function dayItems(d){
 var R1=[],DV=[],EV=[];
 E.rem.filter(function(r){return r.d===d||r.done===d||(d===todayK()&&!r.done&&r.d<d)}).forEach(function(r){if(r.done&&r.done!==d)return;R1.push({k:r.k,s:r.s,t:chOf(r.s,r.ch)?chName(r.s,r.ch):sub(r.s).n,sub:meth(r.m).n+' · '+dur(r.min),note:r.done?'fait':r.d<todayK()?'en retard':'',a:'editrem',id:r.id,dn:!!r.done})});
 E.ev.forEach(function(e){
  if(e.plan&&e.plan[d]){var v=addD(e.d,-1)===d,o={k:isDev(e)?'Devoir':v?'Veille':'Prépa',s:e.s,t:(isDev(e)?'':v?'Avant : ':'Préparation : ')+e.t,sub:(isDev(e)?'À rendre '+dRel(e.d)+' · ':'')+dur(e.plan[d]),note:e.pd&&e.pd[d]?'fait':'',a:'editev',id:e.id,dn:!!(e.pd&&e.pd[d])};(isDev(e)?DV:R1).push(o)}
  if(e.d===d){if(isDev(e))DV.push({k:'Devoir',s:e.s,t:e.t,sub:'À rendre',note:e.done?'rendu':'',a:'editev',id:e.id,dn:!!e.done});else EV.push({k:'Éval.',s:e.s,t:e.t,sub:(e.ty)+(e.ch&&chOf(e.s,e.ch)?' · '+chName(e.s,e.ch):'')+' · prête à '+Math.round(prepPct(e)*100)+' %',note:'',a:'editev',id:e.id,ev:1})}
 });
 /* ce qui est prévu pour l'école dans Ascend */
 var a=ascend();(a&&a.tasks||[]).forEach(function(x,i){if(x.date!==d||x.cat!=='ecole')return;var s=ascSubj(x.title||''),ev=EVRX.test(x.title||'');if(ev&&E.ev.some(function(e){return e.asc===x.date+'|'+x.title}))return;
  var o={k:s?sub(s).ab:'Tâche',s:s||'pc',sj:s,t:x.title,sub:(x.time?x.time+' · ':'')+'prévu dans Ascend',note:x.done?'fait':'',a:'ascdone',id:x.id,dn:!!x.done,asc:1,tm:x.time||'99'};
  (ev?EV:R1).push(o)});
 R1.sort(function(p,q){return (p.asc?p.tm:'')<(q.asc?q.tm:'')?-1:1});
 return {rap:R1,dev:DV,ev:EV};
}
function vSemaine(){
 var t=todayK(),r=R();if(r[1]){ui.sel=r[1];ui.wk=mondayOf(r[1]);if(r[2])ui.dt=r[2];history.replaceState(null,'','#semaine')}
 ui.sel=ui.sel||t;ui.wk=ui.wk||mondayOf(t);
 var h=hdr('Agenda','Devoirs, évals et rappels','<a class="iconbtn acc" href="#ajout" aria-label="Ajouter un devoir ou une évaluation">'+ico('plus')+'</a>')+COL;
 var mo=ui.mo||t.slice(0,7)+'-01',cal;
 if(ui.view==='sem'){
  var days=[0,1,2,3,4,5,6].map(function(i){return addD(ui.wk,i)});
  var we=parse(days[6]),wa=parse(days[0]),title=wa.getDate()+(wa.getMonth()!==we.getMonth()?' '+MC[wa.getMonth()]:'')+' – '+we.getDate()+' '+MOIS[we.getMonth()];
  cal='<div class="row"><h2 class="h2">'+title+'</h2><span style="display:flex;gap:6px"><button class="iconbtn" style="width:36px;height:36px" data-a="wk" data-n="-7" aria-label="Semaine précédente">'+ico('back')+'</button> <button class="iconbtn" style="width:36px;height:36px" data-a="wk" data-n="7" aria-label="Semaine suivante">'+ico('next')+'</button></span></div>';
  days.forEach(function(d){var dd=parse(d),it=dayItems(d),L=it.ev.concat(it.dev,it.rap);if(!L.length&&dd.getDay()%6===0)return;
   cal+='<div class="aday'+(d===t?' today':'')+(d<t?' past':'')+'"><div class="ad"><span>'+JC[dd.getDay()].replace('.','')+'</span><b>'+dd.getDate()+'</b></div><div class="al">'+(L.length?L.map(function(x){var o=sub(x.s);return '<button class="aitem'+(x.dn?' done':'')+'" data-a="'+x.a+'" data-id="'+x.id+'"><span class="atag '+(x.ev?'ev':x.k==='Devoir'?'dv':'rp')+'"'+(x.ev||x.k==='Devoir'?'':' style="background:'+o.s+';color:#2B2A26"')+'>'+esc(x.asc?(x.tm!=='99'?x.tm:'Ascend'):x.ev?'Éval':x.k==='Devoir'?'Devoir':x.k==='Veille'||x.k==='Prépa'?x.k:x.k==='D'?'Découverte':'Rappel '+x.k)+'</span><span class="b">'+(x.asc&&!x.sj?'':'<b style="color:'+o.c+'">'+esc(o.ab)+'</b> · ')+esc(x.t)+(x.note?' <span class="xs" style="color:'+(x.note==='en retard'?'var(--terra)':'var(--mute)')+'">'+esc(x.note)+'</span>':'')+'</span></button>'}).join(''):'<span class="small mute">Rien</span>')+'</div></div>'});
 }else{
  var m0=parse(mo),first=(m0.getDay()+6)%7,nd=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate();
  cal='<div class="row"><h2 class="h2">'+cap(MOIS[m0.getMonth()])+' '+m0.getFullYear()+'</h2><span style="display:flex;gap:6px"><button class="iconbtn" style="width:36px;height:36px" data-a="mo" data-n="-1" aria-label="Mois précédent">'+ico('back')+'</button> <button class="iconbtn" style="width:36px;height:36px" data-a="mo" data-n="1" aria-label="Mois suivant">'+ico('next')+'</button></span></div><div class="mgrid">'+['L','M','M','J','V','S','D'].map(function(x){return '<span class="hd">'+x+'</span>'}).join('');
  for(var i=0;i<first;i++)cal+='<span></span>';
  for(var n=1;n<=nd;n++){var d=mo.slice(0,8)+pad(n),it=dayItems(d),dots=it.rap.slice(0,3).map(function(x){return '<i style="background:'+(d===ui.sel?'var(--nightink)':sub(x.s).c)+'"></i>'}).join('');var has=it.rap.length||it.dev.length||it.ev.length;
   cal+='<button class="mcell'+(has?' has':'')+(d<t?' past':'')+(d===t?' today':'')+'" data-a="pick" data-d="'+d+'" aria-pressed="'+(d===ui.sel)+'" aria-label="'+n+' '+MOIS[m0.getMonth()]+'"><b>'+n+'</b><span class="dots">'+dots+'</span>'+(it.dev.some(function(x){return x.sub==='À rendre'})?'<span class="dv"></span>':'')+(it.ev.length?'<span class="ev"></span>':'')+'</button>'}
  cal+='</div><div class="legend"><span><i style="background:var(--acc);border-radius:50%"></i>rappel (couleur de la matière)</span><span><i style="background:#D9A93B;border-radius:50%"></i>devoir</span><span><i style="background:var(--night)"></i>évaluation</span></div>';
 }
 h+='<section class="card">'+cal+'<div class="seg" role="group" aria-label="Vue"><button data-a="view" data-v="sem" aria-pressed="'+(ui.view==='sem')+'">Semaine</button><button data-a="view" data-v="mois" aria-pressed="'+(ui.view==='mois')+'">Mois</button></div></section>';
 if(ui.view==='sem')return h;h+=COL;
 var it=dayItems(ui.sel),L=it[ui.dt],sd=ui.sel;
 h+='<section class="card"><h2 class="h2">'+(sd===t?'Aujourd’hui, ':'')+dLong(sd)+'</h2><div class="seg" role="group" aria-label="Afficher"><button data-a="dt" data-v="rap" aria-pressed="'+(ui.dt==='rap')+'">Rappels <span class="n">'+it.rap.length+'</span></button><button data-a="dt" data-v="dev" aria-pressed="'+(ui.dt==='dev')+'">Devoirs <span class="n">'+it.dev.length+'</span></button><button data-a="dt" data-v="ev" aria-pressed="'+(ui.dt==='ev')+'">Évals <span class="n">'+it.ev.length+'</span></button></div>';
 h+=L.length?L.map(function(x){var o=sub(x.s);return '<button class="item'+(x.dn?' done':'')+'" data-a="'+x.a+'" data-id="'+x.id+'" style="border:0;text-align:left;font:inherit;color:inherit;background:'+o.s+'33">'+badge(x.k,x.s,1)+'<span class="b"><span class="row"><span class="small" style="font-weight:700;color:'+o.c+'">'+esc(o.n)+'</span><span class="xs" style="color:'+(x.note==='en retard'?'var(--terra)':'var(--mute)')+'">'+esc(x.note)+'</span></span><span class="t" style="display:block">'+esc(x.t)+'</span><span class="s">'+esc(x.sub)+'</span></span></button>'}).join(''):'<div class="empty">'+{rap:'Aucun rappel ce jour-là.',dev:'Aucun devoir ce jour-là.',ev:'Aucune évaluation ce jour-là.'}[ui.dt]+'</div>';
 return h+'</section>';
}

/* ---------- Ajouter une évaluation ---------- */
var TYPES=['Évaluation','DS','À rendre','Oral'];
function vAjout(){
 var r=R(),id=r[1],t=todayK();
 if(!ui.draft||ui.draft._for!==(id||'new')){var e=id&&evOf(id);ui.draft=e?JSON.parse(JSON.stringify(e)):{id:'',ty:'Évaluation',s:'svt',t:'',d:addD(t,7),ch:'',min:120,plan:null,manual:false};ui.draft._for=id||'new';if(!ui.draft.plan)ui.draft.plan=proposePlan(ui.draft)}
 var D=ui.draft,dev=isDev(D),h=hdr(id?'Modifier':dev?'Nouveau devoir':'Nouvelle évaluation',id?'':'Elle s’ajoute à ta semaine','',(PARENT.ajout));
 h+='<div class="f"><span>Type</span><div class="seg" role="group" aria-label="Type">'+TYPES.map(function(x){return '<button data-a="dset" data-k="ty" data-v="'+x+'" aria-pressed="'+(D.ty===x)+'">'+x+'</button>'}).join('')+'</div></div>';
 if(!dev)h+='<div class="f"><span>Format</span><div class="seg" role="group" aria-label="Format">'+Object.keys(FMT).map(function(x){return '<button data-a="dset" data-k="fmt" data-v="'+x+'" aria-pressed="'+((D.fmt||FMTDEF[D.ty])===x)+'">'+x+'</button>'}).join('')+'</div></div>';
 h+='<div class="f"><span>Matière</span><div class="chips">'+SUBJ.map(function(s){return '<button class="chip" data-a="dset" data-k="s" data-v="'+s.id+'" aria-pressed="'+(D.s===s.id)+'">'+esc(s.ab)+'</button>'}).join('')+'</div></div>';
 h+='<label class="f">Intitulé<input class="input" data-c="dset" data-k="t" value="'+esc(D.t)+'" placeholder="'+(dev?'Compte rendu du TP 1':'DS de physique sur le C3')+'"></label>';
 var chs=E.ch[D.s]||[];
 h+='<div class="fgrid"><label class="f">Date<input class="input" type="date" data-c="dset" data-k="d" value="'+D.d+'" min="'+t+'"></label><label class="f">Chapitre<select class="input" data-c="dset" data-k="ch"><option value="">Aucun</option>'+chs.map(function(c,i){return '<option value="'+c.id+'"'+(D.ch===c.id?' selected':'')+'>'+(i+1)+' · '+esc(c.sh||c.n)+'</option>'}).join('')+'</select></label><label class="f">'+(dev?'Travail':'Révision')+'<select class="input" data-c="dset" data-k="min">'+[0,30,60,90,120,150,180,240,300].map(function(m){return '<option value="'+m+'"'+(D.min===m?' selected':'')+'>'+(m?dur(m):'aucune')+'</option>'}).join('')+'</select></label></div>';
 var days=Object.keys(D.plan||{}).sort(),tot=days.reduce(function(s,d){return s+D.plan[d]},0);
 if(D.min&&days.length){
  var mx=Math.max(90,Math.max.apply(null,days.map(function(d){return D.plan[d]}))),free=days.filter(function(d){return !D.plan[d]&&loadOn(d,D.id)>0});
  h+='<section class="card"><div class="row"><h2 class="h2">'+(dev?'Travail proposé':'Révisions proposées')+'</h2><span class="small mute">'+dur(tot)+' sur '+days.filter(function(d){return D.plan[d]}).length+' jour'+(days.filter(function(d){return D.plan[d]}).length>1?'s':'')+'</span></div><div class="plan">'+days.map(function(d){var v=D.plan[d],dd=parse(d);return '<button class="pday" data-a="pday" data-d="'+d+'" aria-label="'+esc(dLong(d))+' : '+(v?dur(v):'rien')+'. Touche pour changer"><span class="bx"><i style="height:'+(v/mx*100)+'%"></i></span><b>'+cap(JC[dd.getDay()]).replace('.','')+' '+dd.getDate()+'</b><span>'+(v?v+' min':'—')+'</span></button>'}).join('')+'<div class="pday dday"><span class="bx">'+esc(D.ty==='À rendre'?'rendu':'jour J')+'</span><b>'+cap(JC[parse(D.d).getDay()]).replace('.','')+' '+parse(D.d).getDate()+'</b><span>&nbsp;</span></div></div>';
  h+='<span class="small mute">'+(free.length?free.map(function(d){return cap(JOURS[parse(d).getDay()])}).join(' et ')+(free.length>1?' sont laissés libres':' est laissé libre')+' : tu as déjà '+dur(loadOn(free[0],D.id))+' prévues. ':'')+'Touche un jour pour ajouter 30 min (au-delà de 1 h 30, il revient à zéro).</span></section>';
 }else if(D.min&&!days.length)h+='<div class="empty">La date est trop proche pour répartir des révisions avant.</div>';
 h+='<div class="acts">'+(id?'<button class="btn ghost" data-a="delev">Supprimer</button>':'')+'<a class="btn" href="#semaine">Annuler</a><button class="btn primary" data-a="saveev">Enregistrer</button></div>';
 if(id&&D.d<=t&&!dev)h+='<button class="btn" data-a="note" data-s="'+D.s+'" data-ev="'+D.id+'">Ajouter ma note</button>';
 if(id&&dev)h+='<button class="btn" data-a="rendu">'+(D.done?'Pas encore rendu':'C’est rendu')+'</button>';
 return h;
}

/* ---------- Matières ---------- */
function delta(a,b){if(a==null||b==null)return '';var x=Math.round((a-b)*10)/10;return x===0?'=':(x>0?'+':'−')+nf(Math.abs(x))}
function etSi(t){var h='';
 /* Et si… */
 var up=E.ev.filter(function(e){return e.d>=addD(t,-7)&&!isDev(e)&&!E.notes.some(function(g){return g.ev===e.id})}).sort(function(a,b){return a.d<b.d?-1:1});
 if(up.length){var se=evOf(ui.sim.e)||up[0],sv=num(ui.sim.v);
  h+='<section class="card"><h2 class="h2">Et si…</h2><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>J’ai</span><input class="input" style="width:72px;text-align:center;font-weight:700" inputmode="decimal" data-c="sim" data-k="v" value="'+esc(ui.sim.v)+'" placeholder="15" aria-label="Note espérée"><span>au</span><select class="input" style="flex:1;min-width:150px" data-c="sim" data-k="e" aria-label="Évaluation">'+up.map(function(e){return '<option value="'+e.id+'"'+(e===se?' selected':'')+'>'+esc(e.t)+'</option>'}).join('')+'</select></div>';
  if(sv!=null&&sv>=0&&sv<=20){var tr=trimRange(trimOf(se.d),se.d),ex={s:se.s,v:sv,on:20,co:se.co||1},a0=subjAvg(se.s,tr[0],tr[1]),a1=subjAvg(se.s,tr[0],tr[1],ex),g0=genAvg(tr[0],tr[1]),g1=genAvg(tr[0],tr[1],ex);
   h+='<div class="chips"><span class="tag" style="background:'+sub(se.s).s+';color:#2B2A26;font-size:13px;padding:6px 12px">'+esc(sub(se.s).n)+' '+nf(a0)+' → '+nf(a1)+'</span><span class="tag" style="background:var(--acc-soft);color:var(--acc-ink);font-size:13px;padding:6px 12px">Générale '+nf(g0)+' → '+nf(g1)+'</span></div>'}
  h+='</section>'}
 return h;
}
function vMatieres(){
 var t=todayK(),G=trimAvgs(),h=hdr('Cours','Semestre '+G.n+' · Terminale générale','<a class="iconbtn" href="#recherche" aria-label="Chercher dans mes cours">'+ico('search')+'</a><button class="iconbtn acc" data-a="note" aria-label="Ajouter une note">'+ico('plus')+'</button>')+COL;
 if(!gh)h+='<section class="card" style="gap:8px"><b>Connecte la sauvegarde</b><span class="small mute">Sans elle, tes pages de révision n’arrivent pas et ton travail reste seulement sur cet appareil.</span><button class="btn primary" data-a="ghsheet">Connecter</button></section>';
 /* exercices ratés, tous chapitres : ils attendent le prochain rappel */
 var KO=Object.keys(E.pg||{}).map(function(i){var p=PG.p[i],c=p&&chOf(p.s,E.pg[i].ch);return c?{p:p,c:c,n:pgEx(p).ko.length}:null}).filter(function(x){return x&&x.n});
 if(KO.length)h+='<section class="card" style="gap:4px"><div class="row"><h2 class="h2">Exercices à refaire</h2><span class="small mute">'+KO.reduce(function(a,x){return a+x.n},0)+'</span></div>'+KO.map(function(x){return '<a class="item" href="#page/'+x.p.s+'/'+x.c.id+'/eval/ko" style="min-height:44px;text-decoration:none;color:inherit"><span class="b"><span class="t">'+esc(x.c.n)+'</span><span class="small mute" style="display:block">'+esc(sub(x.p.s).n)+'</span></span><span class="pst rv">'+x.n+'</span></a>'}).join('')+'<span class="xs mute">Ils reviennent aussi dans ton prochain rappel de chaque chapitre.</span></section>';
 /* courbe de la moyenne générale, mois par mois depuis septembre */
 var y0=schoolStart(t),pts=[],d=parse(y0);while(key(d)<=t){var e=key(new Date(d.getFullYear(),d.getMonth()+1,0));var v=genAvg(y0,e);if(v!=null)pts.push([MC[d.getMonth()],v]);d.setMonth(d.getMonth()+1)}
 h+='<section class="night"><div class="row"><span class="lbl">Moyenne générale</span><span class="small mute">'+(G.prev!=null&&G.cur!=null?delta(G.cur,G.prev)+' depuis le S'+(G.n-1):'')+'</span></div>';
 if(pts.length){var W=326,H=110,lo=Math.min(10,Math.min.apply(null,pts.map(function(p){return p[1]}))-1),hi=Math.max(E.set.obj+1,Math.max.apply(null,pts.map(function(p){return p[1]}))+1),X=function(i){return pts.length===1?W/2:20+i*(W-40)/(pts.length-1)},Y=function(v){return 8+(hi-v)/(hi-lo)*(H-30)};
  var oy=Y(E.set.obj),last=pts[pts.length-1];
  h+='<svg role="img" aria-label="Moyenne générale : '+pts.map(function(p){return nf(p[1])+' en '+p[0]}).join(', ')+' ; objectif '+E.set.obj+'" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto"><line x1="0" x2="'+W+'" y1="'+oy+'" y2="'+oy+'" stroke="#D9A93B" stroke-width="1.5" stroke-dasharray="5 5"/><text x="'+W+'" y="'+(oy-5)+'" text-anchor="end" font-size="11" fill="#E8C770" font-family="DM Sans">objectif '+E.set.obj+'</text>'+(pts.length>1?'<path d="'+pts.map(function(p,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)}).join(' ')+'" fill="none" stroke="#F6F1E6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':'')+pts.map(function(p,i){return '<circle cx="'+X(i)+'" cy="'+Y(p[1])+'" r="'+(i===pts.length-1?5:3)+'" fill="#F6F1E6"/><text x="'+X(i)+'" y="'+(H-4)+'" text-anchor="middle" font-size="11" fill="#C9D3E6" font-family="DM Sans">'+p[0]+'</text>'}).join('')+'<text x="'+(X(pts.length-1)-10)+'" y="'+(Y(last[1])+4)+'" text-anchor="end" font-size="12" font-weight="700" fill="#F6F1E6" font-family="DM Sans">'+nf(last[1])+'</text></svg>'}
 else h+='<div class="mute">Ajoute ta première note avec le bouton +.</div>';
 h+='</section>'+(wide()?etSi(t)+COL:'')+'<section class="card"><div class="row"><h2 class="h2">Par matière</h2><span class="small mute">programme · moyenne</span></div>';
 SUBJ.forEach(function(s){var A=trimAvgs(s.id),ch=E.ch[s.id]||[];
  h+='<a class="subrow" href="#m/'+s.id+'"><span class="sw" style="background:'+s.c+'"></span><b>'+esc(s.n)+'</b><span class="avg"><div>'+(A.cur!=null?nf(A.cur):'–')+'</div><span>'+delta(A.cur,A.prev)+'</span></span><span class="segs" role="img" aria-label="'+ch.filter(function(c){return c.st==='ok'}).length+' chapitres maîtrisés sur '+ch.length+'">'+(ch.length?ch.map(function(c){return '<span class="st-'+(c.st||'')+'"></span>'}).join(''):'<span class="st-" style="max-width:40px"></span>')+'</span></a>'});
 h+='<div class="legend" style="margin-top:4px"><span><i class="st-ok"></i>maîtrisé</span><span><i class="st-revoir"></i>à revoir</span><span><i class="st-cours"></i>en cours</span><span><i class="st-"></i>pas vu</span></div></section>';
 if(!wide())h+=etSi(t);
 return h;
}
/* physique-chimie : les chapitres P… d'un côté, C… de l'autre, chacun dans l'ordre */
/* numéro affiché d'un chapitre : P3, C1… en physique-chimie, sinon sa place dans le programme */
function chCode(s,c){if(s==='pc'&&/^[PC]\s*\d+$/i.test((c.sh||'').trim()))return c.sh.trim().toUpperCase().replace(/\s+/,'');return String((E.ch[s]||[]).indexOf(c)+1)}
function chGroups(s,chs){
 /* SVT : les trois thèmes du programme de terminale */
 if(s==='svt'){var TH=[['Thème 1 · La Terre, la vie et l’organisation du vivant',['Génotype','Transferts','Populations','Diversité','Passé géol.']],['Thème 2 · Enjeux planétaires contemporains',['Plantes','Climats']],['Thème 3 · Corps humain et santé',['Nerfs','Muscle','Stress']]];
  var gs=TH.map(function(t){return {t:t[0],l:chs.filter(function(c){return t[1].indexOf(c.sh)>=0})}}),rest=chs.filter(function(c){return !TH.some(function(t){return t[1].indexOf(c.sh)>=0})});
  if(!gs.some(function(g){return g.l.length}))return [{t:'',l:chs}];
  return gs.concat([{t:'Autres chapitres',l:rest}]).filter(function(g){return g.l.length})}
 var re=/^([PC])\s*(\d+)$/i,m=function(c){return re.exec((c.sh||'').trim())};
 if(s!=='pc'||!chs.some(m))return [{t:'',l:chs}];
 var by=function(L){return L.sort(function(a,b){return +m(a)[2]-+m(b)[2]})};
 var P=by(chs.filter(function(c){var x=m(c);return x&&x[1].toUpperCase()==='P'})),C=by(chs.filter(function(c){var x=m(c);return x&&x[1].toUpperCase()==='C'})),O=chs.filter(function(c){return !m(c)});
 return [{t:'Physique',l:P},{t:'Chimie',l:C},{t:'Autres chapitres',l:O}].filter(function(g){return g.l.length});
}
function vMatiere(){
 var r=R(),s=r[1],S=sub(s),chs=E.ch[s]||[],t=todayK();
 var cid=r[2]||ui.chSel[s]||(function(L){return L.filter(function(c){return c.st==='cours'||c.st==='revoir'})[0]||L[0]||{}})([].concat.apply([],chGroups(s,chs).map(function(g){return g.l}))).id;if(r[2]){ui.chSel[s]=r[2]}
 var A=trimAvgs(s),h=hdr(S.n,(S.spe?'Spécialité':'Tronc commun')+(A.cur!=null?' · moyenne '+nf(A.cur):''),'',PARENT.m)+COL;
 var tr=trimRange(A.n,t),gs=E.notes.filter(function(g){return g.s===s&&g.d>=tr[0]&&g.d<=tr[1]}).sort(function(a,b){return a.d<b.d?-1:1}),cl=gs.filter(function(g){return num(g.cl)!=null});
 h+='<section class="card"><div class="row"><span class="lbl">Mes notes ce semestre</span>'+(cl.length?'<span class="small mute">classe : '+nf(cl.reduce(function(p,g){return p+num(g.cl)/(g.on||20)*20},0)/cl.length)+'</span>':'')+'</div>';
 h+=gs.length?'<div class="gbars">'+gs.map(function(g){var v=g.v/(g.on||20)*20;return '<button class="gbar" data-a="note" data-id="'+g.id+'" style="border:0;background:none;font:inherit;color:inherit;padding:0" aria-label="'+esc(nf(g.v)+' sur '+(g.on||20)+', '+dShort(g.d))+'"><i style="height:'+(v/20*80)+'%;background:'+S.c+'"></i><b class="small">'+nf(g.v)+(g.on&&g.on!==20?'/'+g.on:'')+'</b></button>'}).join('')+'</div>':'<div class="empty">Pas encore de note ce trimestre.</div>';
 h+='<button class="btn sm ghost" data-a="note" data-s="'+s+'" style="align-self:flex-start">+ Note</button></section>';
 h+='<section class="card"><div class="row"><h2 class="h2">Programme</h2><span class="small mute">'+chs.filter(function(c){return c.st==='ok'}).length+' sur '+chs.length+' maîtrisé'+(chs.filter(function(c){return c.st==='ok'}).length>1?'s':'')+'</span></div><div class="chgrid">'+chGroups(s,chs).map(function(G){return (G.t?'<span class="chgt">'+G.t+'</span>':'')+G.l.map(function(c){var i=chs.indexOf(c),k=G.t?chCode(s,c):String(i+1);return '<button class="chb st-'+(c.st||'')+'" data-a="chsel" data-s="'+s+'" data-id="'+c.id+'" aria-pressed="'+(c.id===cid)+'" aria-label="Chapitre '+esc(k)+' : '+esc(c.n)+'"><b>'+esc(k)+'</b><span'+(G.t?' class="cl2"':'')+'>'+esc(chShort(s,c))+'</span></button>'}).join('')}).join('')+'<button class="chb add" data-a="chedit" data-s="'+s+'" aria-label="Ajouter un chapitre"><b>+</b><span>Chapitre</span></button></div><div class="legend"><span><i class="st-ok"></i>maîtrisé</span><span><i class="st-revoir"></i>à revoir</span><span><i class="st-cours"></i>en cours</span><span><i class="st-"></i>pas vu</span></div></section>';
 h+='<a class="btn" href="#cahier/'+s+'">Mon cahier de '+esc(S.n)+'</a>';
 var c=chOf(s,cid);if(!c)return h;h+=COL;
 var C=E.cours[s+'|'+c.id]||{},ev=E.ev.filter(function(e){return e.s===s&&e.ch===c.id&&e.d>=t}).sort(function(a,b){return a.d<b.d?-1:1})[0];
 var steps=[];(C.dates||[]).forEach(function(d){steps.push({d:d,k:'Cours',t:'Cours en classe',dn:1})});
 E.rem.filter(function(x){return x.s===s&&x.ch===c.id}).forEach(function(x){steps.push({d:x.done||x.d,k:x.k,t:meth(x.m).n+(x.sc?' · '+x.sc+'/5':''),dn:!!x.done,id:x.id})});
 E.ev.filter(function(e){return e.s===s&&e.ch===c.id}).forEach(function(e){var v=addD(e.d,-1);if(e.plan&&e.plan[v])steps.push({d:v,k:'Veille',t:'Révision avant : '+e.t,dn:!!(e.pd&&e.pd[v])})});
 steps.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
 var hard=E.rem.filter(function(x){return x.s===s&&x.ch===c.id&&x.sc&&x.sc<=2}).pop();
 h+='<section class="card"><div class="row"><span class="lbl">'+(s==='pc'&&c.sh?esc(c.sh):'Chapitre '+chIdx(s,c.id))+(C0(s,c.id)?' · maîtrisé à '+mastery(s,c.id)+' %':'')+(ev?' · '+(ev.ty==='DS'?'DS':'évaluation')+' '+dRel(ev.d):'')+'</span><button class="iconbtn" style="width:36px;height:36px" data-a="chedit" data-s="'+s+'" data-id="'+c.id+'" aria-label="Modifier le chapitre"><svg class="i" viewBox="0 0 24 24" style="width:18px;height:18px">'+IC.pen+'</svg></button></div><div class="big">'+esc(c.n)+'</div>';
 h+=steps.length?'<div class="tline">'+steps.map(function(x){var col=x.k==='Cours'?'var(--track)':x.k==='Veille'?'var(--night)':S.c;return '<div class="tl"'+(x.id?' data-a="editrem" data-id="'+x.id+'" role="button" tabindex="0"':'')+'><span class="dt'+(x.dn?'':' todo')+'" style="'+(x.dn?'background:'+col+';color:'+(x.k==='Cours'?'var(--ink)':'#fff'):'')+'">'+(x.k==='Cours'?ico('check').replace('class="i"','class="i" style="width:16px;height:16px"'):esc(x.k==='Veille'?'Vei':x.k))+'</span><div style="flex:1;min-width:0"><div class="row"><b class="small">'+esc(x.k==='Veille'?'Veille de l’éval.':x.k)+'</b><span class="xs mute">'+esc(dShort(x.d))+'</span></div><div class="small mute">'+esc(x.t)+'</div></div></div>'}).join('')+'</div>':'<div class="empty">Pas encore de cours noté. Coche le cours dans Ce soir (ou touche « J’ai eu cours ») : la Découverte et les rappels R1 à R4 se placent tout seuls.</div>';
 if(hard)h+='<div class="small" style="background:var(--gold-soft);color:var(--gold-ink);border-radius:12px;padding:10px 12px">Au '+esc(hard.k)+', tu t’es noté '+hard.sc+'/5'+(ev?' : la veille de l’évaluation sert à reprendre ce qui manquait.':' : un rappel en plus revient 2 jours après.')+(hard.miss?' Il te manquait : '+esc(hard.miss)+'.':'')+'</div>';
 h+='<div class="acts" style="justify-content:stretch"><button class="btn wide" data-a="course" data-s="'+s+'" data-id="'+c.id+'">J’ai eu cours</button><button class="btn primary wide" data-a="revnow" data-s="'+s+'" data-id="'+c.id+'">Réviser maintenant</button></div><a class="btn ghost" href="#page/'+s+'/'+c.id+'">Mon cours'+((C.docs||[]).length?' · '+C.docs.length+' document'+(C.docs.length>1?'s':''):'')+'</a></section>';
 var nc=E.cards.filter(function(k){return k.s===s&&k.ch===c.id}),nd=dueCards(s,c.id).length;
 h+='<section class="card"><div class="row"><h2 class="h2">Ma fiche</h2><a class="small" href="#cartes/'+s+'/'+c.id+'" style="color:var(--acc);font-weight:700">'+nc.length+' carte'+(nc.length>1?'s':'')+(nd?' · '+nd+' à revoir':'')+'</a></div>';
 h+=(C.fiche&&C.fiche.length)?'<ul class="fiche" style="margin:0;padding-left:18px">'+C.fiche.map(function(f,i){return '<li><span>'+esc(f)+'</span> <button class="x" data-a="fdel" data-s="'+s+'" data-id="'+c.id+'" data-i="'+i+'" aria-label="Retirer" style="border:0;background:none;color:var(--mute);min-width:32px;min-height:32px">×</button></li>'}).join('')+'</ul>':'<div class="small mute">Ta fiche se remplit depuis « Mon cours » et avec ce qui t’a manqué en séance.</div>';
 h+='<div style="display:flex;gap:8px"><input class="input" id="fadd" placeholder="Ajouter une idée clé" style="flex:1"><button class="btn" data-a="fadd" data-s="'+s+'" data-id="'+c.id+'">Ajouter</button></div><div class="acts" style="justify-content:stretch">'+((C.fiche||[]).some(function(f){return /:| = | – | - |→/.test(f)})?'<button class="btn ghost wide" data-a="fcards" data-s="'+s+'" data-id="'+c.id+'">Fiche en cartes</button>':'')+'<a class="btn ghost wide" href="#carte/'+s+'/'+c.id+'">Créer une carte</a></div></section>';
 return h;
}

/* ---------- Mon cours ---------- */
var DOCK={word:['W','#2B579A','Word'],gdoc:['G','#1A73E8','Google Docs'],pdf:['PDF','#B5542C','PDF'],img:['IMG','#7A7A3A','Photo'],link:['ENT','#6A665C','Lien']};
/* ---------- Mon cours : cahier structuré ---------- */
var BLK={
 def:function(){return '<div class="b-def"><b>Mot</b> : sa définition</div><p><br></p>'},
 prop:function(){return '<div class="b-prop">Propriété ou formule</div><p><br></p>'},
 ex:function(){return '<div class="b-ex">Exemple</div><p><br></p>'},
 key:function(){return '<blockquote>Je retiens : </blockquote><p><br></p>'},
 date:function(){return '<p class="cdate">Cours du '+esc(dLong(todayK()))+'</p><p><br></p>'}
};
var TPL='<p><b>Problématique :</b> …</p><h3>Titre de la première partie</h3><p>…</p><h3>Titre de la deuxième partie</h3><p>…</p><blockquote>Je retiens : …</blockquote>';
function htmlDoc(h){var d=document.createElement('div');d.innerHTML=(h||'').replace(/<img[^>]*>/g,'').replace(/(<\/(?:p|div|h\d|li|blockquote)>)/g,' $1');return d}
function plain(h){var d=htmlDoc(h);return (d.textContent||'').replace(/\s+/g,' ').trim()}
function defsOf(h){var o=[];[].forEach.call(htmlDoc(h).querySelectorAll('.b-def'),function(e){var b=e.querySelector('b'),t=b?b.textContent.trim():'',x=(e.textContent||'').trim();if(t&&t!=='Mot')o.push([t,x.slice(t.length).replace(/^\s*[:–-]\s*/,'')])});return o}
function vCours(){
 var r=R(),s=r[1],c=chOf(s,r[2]);if(!c)return hdr('Mon cours','',null,'matieres');
 var C=E.cours[s+'|'+c.id]||(E.cours[s+'|'+c.id]={html:'',fiche:[],docs:[]}),t=todayK();
 /* un cours eu aujourd'hui : son en-tête daté s'ajoute tout seul */
 var mk='Cours du '+dLong(t);if(C.html&&(C.dates||[]).indexOf(t)>=0&&C.html.indexOf(mk)<0){C.html+='<p class="cdate">'+esc(mk)+'</p><p><br></p>';save()}
 var html=(C.html||'').replace(/<img data-img="([^"]+)"[^>]*>/g,function(m,id){return '<img data-img="'+id+'" src="'+(IMG[id]||'')+'" alt="Photo du cours">'});
 var chs=E.ch[s]||[],ix=chIdx(s,c.id),pv=chs[ix-2],nx=chs[ix];
 var h=hdr(c.n,esc(sub(s).n)+(c.sh&&s==='pc'?' · '+esc(c.sh):' · chapitre '+ix),'<span class="small mute" id="saved"></span>','page/'+s+'/'+c.id);
 var hs=[].map.call(htmlDoc(C.html).querySelectorAll('h3,h4'),function(e){return [e.tagName,e.textContent.trim()]}),n3=0,n4=0,RO=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
 if(hs.length>1)h+='<details class="card toc nopr"><summary class="h2">Sommaire</summary>'+hs.map(function(x,i){var lab=x[0]==='H3'?(RO[n3++]||n3)+'. ':(n4=(x[0]==='H4'&&i&&hs[i-1][0]==='H3'?1:n4+1))+'. ';if(x[0]==='H3')n4=0;return '<button data-a="toc" data-i="'+i+'" class="'+(x[0]==='H4'?'sub':'')+'">'+esc(lab+x[1])+'</button>'}).join('')+'</details>';
 var tb=[['h3','Partie','I.'],['h4','Sous-partie','1.'],['bold','Gras','<b>G</b>'],['mark','Surligner','<span style="background:var(--gold-soft);padding:0 4px;border-radius:3px">S</span>'],['ul','Liste',ico('list')],['def','Définition','Déf'],['prop','Propriété ou formule','Prop'],['ex','Exemple','Ex'],['key','À retenir',ico('star')],['photo','Photo ou schéma',ico('img')],['date','Date du cours',ico('cal')]];
 h+='<div><div class="tools nopr"'+(ui.rev?' hidden':'')+' role="toolbar" aria-label="Mise en forme">'+tb.map(function(x){return '<button data-a="fmt" data-v="'+x[0]+'" aria-label="'+x[1]+'" title="'+x[1]+'">'+x[2]+'</button>'}).join('')+'</div>';
 h+='<div class="ed'+(ui.rev?' rev':'')+'" id="ed" contenteditable="'+(ui.rev?'false':'true')+'" data-s="'+s+'" data-ch="'+c.id+'" data-ph="Écris ton cours ici. Sélectionne une phrase pour l’ajouter à ta fiche ou en faire une carte." spellcheck="true">'+html+'</div></div>';
 if(C.html&&plain(C.html).length>30)h+='<div class="acts nopr" style="justify-content:stretch"><button class="btn wide'+(ui.rev?' primary':'')+'" data-a="revmode">'+(ui.rev?'Fin du mode révision':'Mode révision : tout est caché')+'</button><button class="btn primary wide" data-a="revnow" data-s="'+s+'" data-id="'+c.id+'">Réviser ce chapitre</button></div>';
 if(!C.html)h+='<button class="btn ghost nopr" data-a="tpl">Partir du modèle : problématique, parties, je retiens</button>';
 h+='<section class="card nopr"><div class="row"><h2 class="h2">Documents liés</h2><span class="small mute">'+(C.docs||[]).length+'</span></div>';
 h+=(C.docs||[]).map(function(d,i){return [d,i]}).sort(function(a,b){return (b[0].id===C.main)-(a[0].id===C.main)}).map(function(z){var d=z[0],i=z[1],k=DOCK[d.k]||DOCK.link,mn=C.main&&C.main===d.id;return '<div class="doc"><button class="x" data-a="dstar" data-s="'+s+'" data-id="'+c.id+'" data-i="'+i+'" aria-label="'+(mn?'Source principale':'Choisir comme source principale')+'" aria-pressed="'+!!mn+'" style="border:0;background:none;min-width:32px;min-height:36px;font-size:18px;color:'+(mn?'var(--gold)':'var(--track)')+'">★</button><span class="dico" style="background:'+k[1]+'" aria-hidden="true">'+k[0]+'</span><div style="flex:1;min-width:0"><b class="small" style="display:block">'+esc(d.t)+'</b><span class="xs mute">'+(mn?'source principale · ':'')+esc(k[2])+(d.at?' · ajouté le '+dShort(d.at):'')+'</span></div><button class="btn sm" data-a="dopen" data-s="'+s+'" data-id="'+c.id+'" data-i="'+i+'">Ouvrir</button><button class="x" data-a="ddel" data-s="'+s+'" data-id="'+c.id+'" data-i="'+i+'" aria-label="Retirer" style="border:0;background:none;color:var(--mute);min-width:36px;min-height:36px">×</button></div>'}).join('');
 h+='<div class="chips"><button class="chip" data-a="dadd" data-k="word">+ Word</button><button class="chip" data-a="dadd" data-k="gdoc">+ Google Docs</button><button class="chip" data-a="dfile">+ PDF ou photo</button><button class="chip" data-a="dadd" data-k="link">+ Lien</button></div></section>';
 h+='<div class="acts nopr" style="justify-content:space-between">'+(pv?'<a class="btn ghost sm" href="#cours/'+s+'/'+pv.id+'">← Chapitre '+(ix-1)+'</a>':'<span></span>')+'<button class="btn ghost sm" data-a="print">PDF</button>'+(nx?'<a class="btn ghost sm" href="#cours/'+s+'/'+nx.id+'">Chapitre '+(ix+1)+' →</a>':'<span></span>')+'</div>';
 return h;
}

/* ---------- Page de révision d'un chapitre : Cours · Éval · Cartes · Erreurs ---------- */
function pgParts(html){
 /* découpe le cahier en parties repliables : un titre (h3) + son résumé (p.rs) */
 var d=document.createElement('div');d.innerHTML=html||'';var out=[],cur=null;
 [].slice.call(d.childNodes).forEach(function(n){
  if(n.nodeType===3&&!n.textContent.trim())return;
  if(n.nodeName==='H3'){cur={t:n.innerHTML,r:'',b:''};out.push(cur);return}
  if(n.nodeType===1&&n.classList.contains('kick')){out.push({k:n.innerHTML});cur=null;return}
  if(cur&&!cur.b&&!cur.r&&n.nodeType===1&&n.classList.contains('rs')){cur.r=n.textContent;return}
  var h=n.nodeType===1?n.outerHTML:esc(n.textContent);
  if(cur)cur.b+=h;else out.push({x:h});
 });
 return out;
}
/* vidéos liées à la page : celles du chapitre (p 0) sur le sommaire, celles d'une partie sur sa page */
function vidList(p,n,tt){var L=(p&&p.videos||[]).filter(function(v){return v.p===n&&/^https:\/\/(www\.)?youtube\.com\//.test(v.url||'')});if(!L.length)return '';
 return '<section class="card" style="gap:6px"><span class="lbl">'+tt+'</span>'+L.map(function(v){return '<a class="item" href="'+esc(v.url)+'" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;min-height:44px;background:var(--inset);padding:6px 10px"><span class="rbadge sm" style="background:var(--terra);font-size:11px">▶</span><span class="b t">'+esc(v.t)+'</span></a>'}).join('')+'</section>'}
function vPage(){
 var r=R(),s=r[1],c=chOf(s,r[2]);if(!c)return hdr('Mon cours','',null,'matieres');
 var p=pageOf(s,c.id),C=E.cours[s+'|'+c.id]||{},tabs=[['cours','Cours']],nc=E.cards.filter(function(k){return k.s===s&&k.ch===c.id}),nd=dueCards(s,c.id).length;
 if(p&&(p.eval||[]).length){var px=pgEx(p);tabs.push(['eval','Exercices',px.ko.length?String(px.ko.length):px.ok+'/'+px.tot])}
 tabs.push(['cartes','Cartes',nc.length?String(nd||nc.length):'']);
 if(p&&(p.err||[]).length)tabs.push(['err','Erreurs',String(p.err.length)]);
 var tb=tabs.some(function(x){return x[0]===r[3]})?r[3]:'cours',ix=chIdx(s,c.id);
 var h=hdr(c.n,esc(sub(s).n)+(c.sh&&s==='pc'?' · '+esc(c.sh):' · chapitre '+ix),claudeUrl(s)?'<button class="btn sm" data-a="askclaude" data-s="'+s+'" data-id="'+c.id+'" style="margin-left:auto;flex:none" aria-label="Demander à Claude">Claude</button>':'','m/'+s+'/'+c.id);
 /* une partie du cours en pleine page, pour la réviser sans le reste autour */
 if(tb==='cours'&&+r[4]>0){
  var tp=pgParts(C.html).filter(function(x){return x.t!=null}),n=+r[4],x=tp[n-1],base='page/'+s+'/'+c.id;
  if(!x)return hdr(c.n,'',null,base)+'<div class="empty">Cette partie n’existe plus.</div>';
  var nav=function(i,lab,cl){return i>=1&&i<=tp.length?'<a class="btn '+cl+'" href="#'+base+'/cours/'+i+'">'+lab+'</a>':'<span></span>'};
  return hdr(htmlDoc(x.t).textContent.trim(),esc(c.n)+' · partie '+n+' sur '+tp.length,'',base)+
   (x.r?'<p class="pgrs">'+esc(x.r)+'</p>':'')+'<div class="pgc ed ro pgfull"><div class="pb">'+x.b+'</div></div>'+
   '<div class="pgnav">'+nav(n-1,'← Partie '+(n-1),'')+nav(n+1,'Partie '+(n+1)+' →','primary')+'</div>'+
   vidList(p,n,'Vidéos sur cette partie')+'<a class="btn ghost" href="#'+base+'">Retour au sommaire</a>';
 }
 var bar=function(tabs,tb){return '<div class="pgtabs"><div class="seg" role="tablist">'+tabs.map(function(x){return '<button role="tab" data-a="pgtab" data-v="'+x[0]+'" aria-pressed="'+(x[0]===tb)+'" aria-selected="'+(x[0]===tb)+'">'+x[1]+(x[2]?' <span class="n">'+x[2]+'</span>':'')+'</button>'}).join('')+'</div></div>';};
 var pc=s==='svt'||s==='pc'?sub(s).c:sub(s).c;
 var body=function(tb){var h='';
 if(tb==='cours'){
  if(C.pgNew)h+='<section class="card" style="gap:8px"><b class="small">Une nouvelle version de ce cours est arrivée.</b><span class="small mute">Tu as modifié ton cours : je ne l’ai pas remplacé.</span><button class="btn sm" data-a="pgrepl" data-s="'+s+'" data-id="'+c.id+'" style="align-self:flex-start">Remplacer par la nouvelle version</button></section>';
  var parts=pgParts(C.html);
  if(!parts.length)h+='<div class="empty">Pas encore de cours pour ce chapitre. Écris-le toi-même, ou envoie les photos de ton cours à Claude : il arrive ici remis au propre.</div>';
  else{var ni=0;
   h+='<div class="pgc ed ro pgsum">'+parts.map(function(x){
    if(x.k!=null)return '<p class="kick">'+x.k+'</p>';
    if(x.x!=null)return x.x;
    ni++;var nv=(p&&p.videos||[]).filter(function(v){return v.p===ni}).length;return '<a class="pgi" href="#page/'+s+'/'+c.id+'/cours/'+ni+'"><span class="pgn">'+ni+'</span><span class="pgt"><b>'+x.t+'</b>'+(x.r||nv?'<span class="rs">'+esc(x.r||'')+(nv?(x.r?' · ':'')+'▶ '+nv+' vidéo'+(nv>1?'s':''):'')+'</span>':'')+'</span></a>'}).join('')+'</div>'}
  h+='<div class="acts" style="justify-content:stretch"><a class="btn wide" href="#cours/'+s+'/'+c.id+'">'+(parts.length?'Modifier mon cours':'Écrire mon cours')+'</a><button class="btn primary wide" data-a="revnow" data-s="'+s+'" data-id="'+c.id+'">Réviser ce chapitre</button></div>';
  if(parts.length)h+='<a class="btn ghost" href="#fb/'+s+'/'+c.id+'">Feuille blanche : écrire de mémoire, puis comparer</a>';
  h+=vidList(p,0,'Vidéos du chapitre');
 }
 else if(tb==='eval'){
  var G=E.pg[p.id]||{},X=G.ex||{},px=pgEx(p),fl=r[4]||'',base='#page/'+s+'/'+c.id+'/eval';
  var fr=Object.keys(QTY).filter(function(k){return p.eval.some(function(se){return se.q.some(function(q){return qTy(se,q)===k})})});
  h+='<div class="chips">'+[['','Tout']].concat(px.ko.length?[['ko','À refaire · '+px.ko.length]]:[]).concat(fr.length>1?fr.map(function(k){return [k,QTY[k]]}):[]).map(function(x){return '<a class="chip" href="'+base+(x[0]?'/'+x[0]:'')+'" aria-pressed="'+(fl===x[0])+'" style="display:inline-flex;align-items:center;text-decoration:none">'+x[1]+'</a>'}).join('')+'</div>';
  if(fl==='ko'&&!px.ko.length)h+='<div class="empty">Plus rien à refaire. Bravo.</div>';
  var nx=exNext(p);if(nx&&fl!==nx.to&&fl!=='ko')h+='<section class="card" style="gap:8px;background:var(--sage);color:#fff;border:0"><b>'+nx.t+'</b><a class="btn light" href="'+base+'/'+nx.to+'">'+nx.b+'</a></section>';
  p.eval.forEach(function(se,si){
   if(/^s\d+$/.test(fl)&&fl!=='s'+si)return;
   var qs=se.q.filter(function(q){return fl==='ko'?px.ko.indexOf(q.id)>=0:!fl||/^s\d+$/.test(fl)||qTy(se,q)===fl});if(!qs.length)return;
   h+='<section class="card" style="gap:6px"><span class="lbl">'+esc(se.type||'Sujet')+'</span><h2 class="h2">'+esc(se.titre)+'</h2>'+(se.src&&se.src.url?'<a class="small" href="'+esc(se.src.url)+'" target="_blank" rel="noopener" style="color:var(--acc);font-weight:700">Source : '+esc(se.src.n||'le sujet en ligne')+'</a>':'')+(se.note?'<span class="small mute">'+esc(se.note)+'</span>':'')+'</section>';
   qs.forEach(function(q){
    var ks=q.ck,tot=ks.filter(function(x){return !x.g}).length,got=(G.ck||{})[q.id]||[],dn=Math.min(got.length,tot),e=X[q.id],st=!e?['À faire','']:e.k?['Réussi','ok']:['À refaire','rv'],j=-1;
    h+='<article class="pq" id="q-'+esc(q.id)+'"><div class="row"><span class="small" style="font-weight:700;color:'+pc+'">'+esc(q.tag||'Question')+'</span><span style="display:flex;gap:6px">'+(QTY[fl]?'':'<span class="pst" style="background:transparent;border:1px solid var(--line);color:var(--mute)">'+QTY[qTy(se,q)]+'</span>')+'<span class="pst '+st[1]+'">'+st[0]+'</span></span></div><h3>'+q.t+'</h3>';
    if(q.pouce)h+='<details><summary>Coup de pouce</summary><div class="pd">'+q.pouce+'</div></details>';
    h+='<details'+(got.length?' open':'')+'><summary>Points clés <span class="small mute" data-cnt="'+esc(q.id)+'">'+dn+' / '+tot+'</span></summary><ul class="pck">'+ks.map(function(x){if(x.g)return '<li class="g">'+x.g+'</li>';j++;return '<li><label><input type="checkbox" data-pk="'+esc(q.id)+'" data-i="'+j+'"'+(got.indexOf(j)>=0?' checked':'')+'><span>'+x.h+'</span></label></li>'}).join('')+'</ul>'+(got.length?'<button class="btn sm ghost" data-a="pgrst" data-id="'+esc(q.id)+'" style="align-self:flex-start;margin-top:6px">Tout décocher</button>':'')+'</details>';
    if(q.rep)h+='<details><summary>Réponse rédigée</summary><div class="pd">'+q.rep+'</div></details>';
    if(q.more)h+='<details><summary>Pour aller plus loin</summary><div class="pd">'+q.more+'</div></details>';
    h+='<div class="exr"><button class="btn sm" data-a="exres" data-id="'+esc(q.id)+'" data-k="1" aria-pressed="'+!!(e&&e.k)+'">Réussi</button><button class="btn sm" data-a="exres" data-id="'+esc(q.id)+'" data-k="0" aria-pressed="'+!!(e&&!e.k)+'">Raté, à refaire</button></div>';
    h+='</article>'});
  });
 }
 else if(tb==='cartes'){
  h+='<section class="card"><div class="row"><h2 class="h2">'+nc.length+' carte'+(nc.length>1?'s':'')+'</h2><span class="small mute">'+(nd?nd+' à revoir aujourd’hui':'rien à revoir aujourd’hui')+'</span></div>';
  h+=nc.length?'<a class="btn primary" href="#cartes/'+s+'/'+c.id+'">'+(nd?'Réviser mes cartes':'Voir mes cartes')+'</a>':'<div class="small mute">Crée des cartes depuis ton cours (sélectionne une phrase) : elles reviennent au bon rythme.</div>';
  h+='<a class="btn ghost" href="#carte/'+s+'/'+c.id+'">Créer une carte</a></section>';
 }
 else if(tb==='err'){
  h+='<div class="small mute">Ce qui était faux dans tes notes. C’est déjà corrigé dans ton cours.</div>';
  h+=p.err.map(function(x){return '<section class="card" style="gap:6px">'+(x.t?'<b>'+esc(x.t)+'</b>':'')+'<div class="small">'+x.was+'</div><div class="small">'+x.fix+'</div></section>'}).join('');
 }
 return h;
 };
 /* iPad à l'horizontale : le cours à gauche, le reste à droite */
 if(wide()){var tr=tabs.slice(1),tw=tr.some(function(x){return x[0]===r[3]})?r[3]:tr[0][0],fb=function(k){return '<button class="btn sm fsb" data-a="pgfull" data-v="'+k+'" aria-pressed="'+(ui.full===k)+'">'+(ui.full===k?'Deux colonnes':'Plein écran')+'</button>'};
  /* chaque côté peut passer en plein écran (le cours seul, ou les exercices seuls) */
  return h+COL+'<div class="fsrow"><span class="lbl">Cours</span>'+fb('c1')+'</div>'+body('cours')+COL+'<div class="fsrow">'+bar(tr,tw)+fb('c2')+'</div>'+body(tw)}
 return h+bar(tabs,tb)+body(tb);
}

/* ---------- Feuille blanche : écrire de mémoire (papier ou clavier), puis comparer avec les points du cours ---------- */
var LSF='ecole-fb-v1';
function fbLoad(){try{return JSON.parse(localStorage.getItem(LSF)||'null')}catch(e){return null}}
function fbSave(){try{localStorage.setItem(LSF,JSON.stringify(ui.fb))}catch(e){}}
/* les points à retrouver : listes, définitions et sous-titres de chaque partie du cours */
function fbPoints(html){
 var out=[],cur={t:'',pts:[]},cut=function(x){x=x.replace(/\s+/g,' ').trim();return x.length>150?x.slice(0,147)+'…':x};
 pgParts(html).forEach(function(x){
  if(x.t==null)return;cur={t:htmlDoc(x.t).textContent.trim(),pts:[]};out.push(cur);
  var d=document.createElement('div');d.innerHTML=x.b;
  var els=d.querySelectorAll('li,.b-def');if(!els.length)els=d.querySelectorAll('h4,p');
  [].forEach.call(els,function(e){if(e.tagName==='LI'&&e.closest('.b-def'))return;var t=cut(e.textContent||'');if(t.length>2)cur.pts.push(t)});
 });
 return out.filter(function(p){return p.pts.length});
}
function fbMiss(P){var m=[],i=0;P.forEach(function(p){var k=0;p.pts.forEach(function(){if(!ui.fb.ok[i])k++;i++});if(k)m.push([p.t,k])});m.sort(function(a,b){return b[1]-a[1]});return m.slice(0,3).map(function(x){return x[0]+' ('+x[1]+' oubli'+(x[1]>1?'s':'')+')'}).join(' ; ')+(m.length>3?' et '+(m.length-3)+' autre'+(m.length>4?'s parties':' partie'):'')}
function vFb(){
 var r=R(),s=r[1],c=chOf(s,r[2]);if(!c)return hdr('Feuille blanche','',null,'matieres');
 var C=E.cours[s+'|'+c.id]||{},P=fbPoints(C.html);
 if(!ui.fb||ui.fb.s!==s||ui.fb.ch!==c.id){var o=fbLoad();ui.fb=o&&o.s===s&&o.ch===c.id&&o.d===todayK()?o:{s:s,ch:c.id,d:todayK(),st:'w',txt:'',ok:{},t0:Date.now(),from:r[3]||''};fbSave()}
 var F=ui.fb,back=F.from?'seance/'+encodeURIComponent(F.from):'page/'+s+'/'+c.id,min=Math.max(1,Math.round(((F.t1||Date.now())-F.t0)/60000));
 var h=hdr('Feuille blanche',esc(sub(s).n)+' · '+esc(c.n),'<span class="small mute" id="fbmin">'+min+' min</span>',back);
 if(!P.length)return h+'<div class="empty">Ce chapitre n’a pas encore de cours à comparer. Écris-le, ou envoie tes photos à Claude.</div>';
 if(F.st==='w'){
  h+='<section class="card" style="gap:10px"><b>Le cours est caché.</b><span class="small mute">Écris tout ce dont tu te souviens, sans regarder : sur une feuille de papier, ou ici au clavier. Ensuite, tu compares avec les points de ton cours.</span><textarea class="input fbt" id="fbt" rows="12" placeholder="Au clavier (facultatif) : titres, définitions, chiffres, exemples…">'+esc(F.txt)+'</textarea></section>';
  return h+'<button class="btn primary" data-a="fbcmp" style="min-height:52px">J’ai fini, comparer</button>';
 }
 var n=0,tot=0,i=0;P.forEach(function(p){tot+=p.pts.length});Object.keys(F.ok).forEach(function(k){if(F.ok[k])n++});
 var left='<section class="card" style="gap:8px"><h2 class="h2">Ce que tu as écrit</h2>'+(F.txt.trim()?'<div class="fbw">'+esc(F.txt)+'</div>':'<span class="small mute">Tu as écrit sur papier : garde ta feuille à côté et compare point par point.</span>')+'<button class="btn sm ghost" data-a="fbback" style="align-self:flex-start">Reprendre l’écriture</button></section>';
 var right='<section class="card" style="gap:6px"><div class="row"><h2 class="h2">Ton cours</h2><span class="small mute" id="fbn">'+n+' sur '+tot+'</span></div><span class="small mute">Coche ce que tu avais. Le reste devient la mission de ton prochain rappel.</span>'+
  P.map(function(p,pi){return '<div class="fbp"><div class="row"><b class="small">'+esc(p.t)+'</b><button class="btn sm ghost" data-a="fball" data-i="'+pi+'">Tout</button></div><ul class="pck">'+p.pts.map(function(t){var k=i++;return '<li><label><input type="checkbox" data-fbk="'+k+'"'+(F.ok[k]?' checked':'')+'><span>'+esc(t)+'</span></label></li>'}).join('')+'</ul></div>'}).join('')+'</section>';
 var ms=fbMiss(P);
 right+='<section class="card fbm" style="gap:4px;background:var(--terra-soft)"'+(ms?'':' hidden')+'><b class="small" style="color:var(--terra-ink)">Mission du prochain rappel</b><span class="small" id="fbms">'+esc(ms)+'</span></section>';
 right+='<button class="btn primary" data-a="fbfin" style="min-height:52px">J’ai fini</button>';
 return wide()?h+COL+left+COL+right:h+left+right;
}
function fbTick(k){
 var r=R(),C=E.cours[r[1]+'|'+r[2]]||{},P=fbPoints(C.html);ui.fb.ok[k.dataset.fbk]=k.checked;fbSave();
 var n=0,tot=0;P.forEach(function(p){tot+=p.pts.length});Object.keys(ui.fb.ok).forEach(function(x){if(ui.fb.ok[x])n++});
 var e=$('#fbn');if(e)e.textContent=n+' sur '+tot;var ms=fbMiss(P),m=$('#fbms');if(m){m.textContent=ms;m.parentNode.hidden=!ms}
}

/* ---------- Mon cahier : une matière, tous ses chapitres + lexique ---------- */
function vCahier(){
 var s=R()[1],S=sub(s),chs=E.ch[s]||[],all=[],G=chGroups(s,chs);
 var h=hdr('Mon cahier',esc(S.n)+' · '+chs.length+' chapitre'+(chs.length>1?'s':''),'<a class="iconbtn" href="#recherche" aria-label="Chercher">'+ico('search')+'</a>','m/'+s);
 h+=chs.length?G.map(function(g){return '<section class="card">'+(g.t?'<span class="chgt" style="margin:0">'+g.t+'</span>':'')+g.l.map(function(c){var i=chs.indexOf(c),k=chCode(s,c),C=E.cours[s+'|'+c.id]||{},df=defsOf(C.html),w=plain(C.html).split(' ').filter(Boolean).length,nd=(C.dates||[]).length,th=!g.t&&c.sh&&c.sh!==k?c.sh:'';df.forEach(function(x){all.push([x[0],x[1],k,c.id])});
   return '<a class="subrow" href="#page/'+s+'/'+c.id+'" style="grid-template-columns:auto 1fr auto"><span class="chb st-'+(c.st||'')+'" style="width:40px;height:40px;min-height:0;padding:0"><b style="font-size:'+(k.length>2?13:16)+'px">'+esc(k)+'</b></span><span style="min-width:0">'+(th?'<span class="xs" style="display:block;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:'+S.c+'">'+esc(th)+'</span>':'')+'<b style="display:block">'+esc(c.n)+'</b><span class="xs mute">'+(w?nd+' cours · '+(df.length?df.length+' déf. · ':'')+(C.mod?'modifié '+dRel(key(new Date(C.mod))):''):'pas encore écrit')+'</span></span>'+ico('next')+'</a>'}).join('')+'</section>'}).join(''):'<section class="card"><div class="empty">Pas encore de chapitre.</div></section>';
 if(all.length){all.sort(function(a,b){return a[0].localeCompare(b[0],'fr')});
  h+='<section class="card"><div class="row"><h2 class="h2">Lexique</h2><span class="small mute">'+all.length+' mot'+(all.length>1?'s':'')+'</span></div>'+all.map(function(x){return '<a href="#cours/'+s+'/'+x[3]+'" style="display:block;color:inherit;text-decoration:none;padding:6px 0;border-top:1px solid var(--line)"><b>'+esc(x[0])+'</b> <span class="xs mute">'+esc(x[2])+'</span><div class="small">'+esc(x[1])+'</div></a>'}).join('')+'</section>'}
 return h;
}

/* ---------- Recherche dans tous les cours ---------- */
function searchRes(q){
 q=(q||'').trim();if(q.length<2)return '<div class="empty">Tape au moins 2 lettres : un mot, une notion, une définition.</div>';
 var n=function(x){return x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')},qq=n(q),out=[];
 SUBJ.forEach(function(S){(E.ch[S.id]||[]).forEach(function(c,i){var C=E.cours[S.id+'|'+c.id]||{},tx=plain(C.html)+' '+(C.fiche||[]).join(' · '),nt=n(tx),k=nt.indexOf(qq),inT=n(c.n).indexOf(qq)>=0;if(k<0&&!inT)return;
  var a=Math.max(0,k-50),sn=k<0?'':(a?'…':'')+esc(tx.slice(a,k))+'<mark>'+esc(tx.slice(k,k+q.length))+'</mark>'+esc(tx.slice(k+q.length,k+q.length+70))+'…';
  out.push('<a class="item" href="#page/'+S.id+'/'+c.id+'" style="background:'+S.s+'33;padding:10px;text-decoration:none;color:inherit;display:block"><span class="small" style="font-weight:700;color:'+S.c+'">'+esc(S.n)+' · '+esc(chCode(S.id,c).length>2||/^[PC]\d/.test(chCode(S.id,c))?chCode(S.id,c):'chapitre '+chCode(S.id,c))+'</span><span class="t" style="display:block">'+esc(c.n)+'</span>'+(sn?'<span class="s" style="display:block">'+sn+'</span>':'')+'</a>')})});
 return out.length?out.join(''):'<div class="empty">Rien trouvé pour « '+esc(q)+' ».</div>';
}
function vRecherche(){
 var h=hdr('Chercher','Dans tous tes cours et tes fiches','','matieres');
 h+='<input class="input" id="q" type="search" placeholder="Méiose, vecteur vitesse, Kant…" value="'+esc(ui.q||'')+'" autocomplete="off">';
 return h+'<div id="res" style="display:flex;flex-direction:column;gap:8px">'+searchRes(ui.q)+'</div>';
}

/* ---------- Nouvelle carte ---------- */
function vCarte(){
 var r=R(),s=r[1],c=chOf(s,r[2]);if(!c)return hdr('Nouvelle carte','',null,'matieres');
 if(!ui.cd||ui.cd._k!==s+c.id)ui.cd={_k:s+c.id,ty:'q',q:'',a:'',w:'',txt:ui.src||'',hid:{},img:'',masks:[]};
 var D=ui.cd,h=hdr('Nouvelle carte',esc(sub(s).n)+' · chapitre '+chIdx(s,c.id),'','m/'+s+'/'+c.id);
 if(ui.src)h+='<section class="card" style="background:var(--acc-soft);border:0"><span class="lbl">Depuis ton cours</span><div style="font-style:italic">« '+esc(ui.src)+' »</div></section>';
 h+='<div class="f"><span>Type de carte</span><div class="seg" role="group" aria-label="Type de carte">'+[['q','Question'],['trou','À trous'],['qcm','QCM'],['sch','Schéma']].map(function(x){return '<button data-a="cset" data-k="ty" data-v="'+x[0]+'" aria-pressed="'+(D.ty===x[0])+'">'+x[1]+'</button>'}).join('')+'</div></div>';
 if(D.ty==='q'||D.ty==='qcm')h+='<label class="f">Question<textarea class="input" rows="2" data-c="cset" data-k="q">'+esc(D.q)+'</textarea></label><label class="f">'+(D.ty==='qcm'?'Bonne réponse':'Réponse')+'<textarea class="input" rows="'+(D.ty==='qcm'?1:3)+'" data-c="cset" data-k="a">'+esc(D.a||ui.src)+'</textarea></label>'+(D.ty==='qcm'?'<label class="f">Mauvaises réponses, une par ligne<textarea class="input" rows="3" data-c="cset" data-k="w">'+esc(D.w)+'</textarea></label>':'');
 else if(D.ty==='trou'){var w=(D.txt||'').split(/\s+/).filter(Boolean);h+='<label class="f">Ta phrase<textarea class="input" rows="3" data-c="cset" data-k="txt">'+esc(D.txt)+'</textarea></label>'+(w.length?'<div class="f"><span>Touche les mots à cacher</span><div>'+w.map(function(x,i){return '<button class="word" data-a="hide" data-i="'+i+'" aria-pressed="'+!!D.hid[i]+'">'+esc(x)+'</button>'}).join('')+'</div></div>':'')}
 else{h+=D.img?'<div class="f"><span>Touche le schéma pour placer une légende à cacher</span><div class="sch" id="sch">'+'<img src="'+D.img+'" alt="Schéma">'+D.masks.map(function(m,i){return '<span class="mask" style="left:'+m.x+'%;top:'+m.y+'%">'+(i+1)+'</span>'}).join('')+'</div></div>'+D.masks.map(function(m,i){return '<div style="display:flex;gap:8px;align-items:center"><b style="width:24px">'+(i+1)+'</b><input class="input" data-c="mask" data-i="'+i+'" value="'+esc(m.t)+'" placeholder="Légende" style="flex:1"><button class="x" data-a="mdel" data-i="'+i+'" aria-label="Retirer" style="border:0;background:none;min-width:36px;min-height:36px;color:var(--mute)">×</button></div>'}).join(''):'<button class="btn" data-a="schimg">Choisir la photo du schéma</button>'}
 h+='<div class="small" style="background:var(--gold-soft);color:var(--gold-ink);border-radius:12px;padding:10px 12px"><b>Une carte = une seule idée.</b> Question courte, réponse courte. Si la réponse fait plus de 2 lignes, coupe-la en 2 cartes.</div>';
 h+='<div class="acts" style="justify-content:stretch"><button class="btn wide" data-a="csave" data-more="1">En créer une autre</button><button class="btn primary wide" data-a="csave">Créer la carte</button></div>';
 return h;
}

/* ---------- Séance (minuteur) ---------- */
var RUN=null;try{RUN=JSON.parse(localStorage.getItem('ecole-run')||'null')}catch(e){}
function runSave(){try{localStorage.setItem('ecole-run',JSON.stringify(RUN))}catch(e){}}
function blockById(id){
 if(!id)return null;
 if(id.indexOf('p:')===0){var a=id.split(':'),e=evOf(a[1]);if(!e||!e.plan||!e.plan[a[2]])return null;var v=addD(e.d,-1)===a[2];return {id:id,kind:'ev',ref:e,d:a[2],s:e.s,ch:e.ch,l:isDev(e)?'Devoir':v?'Veille':'Prépa',t:e.t,min:e.plan[a[2]]+(E.add[id]||0),m:evMeth(e,v)}}
 if(id.indexOf('x:')===0){var b=id.split(':');return {id:id,kind:'adhoc',s:b[1],ch:b[2],l:b[3]==='examen'?'Examen':'Rév.',t:chName(b[1],b[2]),min:+(b[4]||15),m:b[3]||'blanche'}}
 var r=remOf(id);if(!r)return null;return {id:id,kind:'rem',ref:r,s:r.s,ch:r.ch,l:r.k,t:chName(r.s,r.ch)||sub(r.s).n,min:r.min+(r.add||0),m:r.m}
}
function stepsOf(b){var st=b.m?meth(b.m).st:[['Travaille','Concentré, téléphone loin',1]],left=b.min,o=st.map(function(x,i){var m=i===st.length-1?0:Math.max(1,Math.round(b.min*x[2]));left-=m;return [x[0],x[1],m]});o[o.length-1][2]=Math.max(1,left);return o}
var ENV=['Téléphone dans une autre pièce','Bureau rangé, juste ce qu’il faut','Une bouteille d’eau'];
var SC=[[1,'Rien su'],[2,'Difficile'],[3,'Moyen'],[4,'Bien'],[5,'Facile']];
function vSeance(){
 var id=R()[1],b=blockById(id);if(!b)return hdr('Séance','Rien à lancer.','','jour');
 var st=stepsOf(b),t=todayK();
 if(!RUN||RUN.id!==id){RUN={id:id,i:0,tot:st[0][2]*60,left:st[0][2]*60,run:E.envD===t,at:Date.now(),el:0};runSave()}
 var S=sub(b.s),c=2*Math.PI*34.5,el=RUN.tot-RUN.left,mis=b.ch?lastMiss(b.s,b.ch):'';
 var h='<section class="night"><div class="top"><a class="iconbtn" href="#jour" style="background:var(--night2);color:var(--nightink)" aria-label="Retour">'+ico('back')+'</a><div class="tt"><h1 style="font-size:24px">Séance</h1><div class="small mute">'+esc((b.l==='D'?'Découverte':b.kind==='rem'?'Rappel '+b.l:b.l)+' · '+S.n)+'</div></div></div>';
 h+='<div class="small" style="color:#E8C770">Mission : '+esc(MISSION[b.l]||'Je révise sans regarder, puis je vérifie')+(mis&&b.kind!=='adhoc'?'. Reprends d’abord : '+esc(mis):'')+(b.ch&&pageOf(b.s,b.ch)&&pgEx(pageOf(b.s,b.ch)).ko.length&&b.kind!=='adhoc'?(mis?' et ':'. Reprends d’abord ')+'tes exercices ratés':'')+'</div>';
 if(E.envD!==t){h+='<div style="display:flex;flex-direction:column;gap:6px">'+ENV.map(function(x){return '<span class="small" style="display:flex;gap:8px;align-items:center"><span style="width:18px;height:18px;border-radius:5px;border:2px solid var(--nightmute);flex:none"></span>'+esc(x)+'</span>'}).join('')+'</div><button class="btn light" data-a="envok">C’est prêt, je lance</button></section>';return h}
 h+='<div class="timer"><svg role="img" aria-label="Temps restant" width="76" height="76" viewBox="0 0 76 76" style="flex:none"><circle cx="38" cy="38" r="34.5" fill="none" stroke="#34476B" stroke-width="7"/><circle id="tring" cx="38" cy="38" r="34.5" fill="none" stroke="#F6F1E6" stroke-width="7" stroke-linecap="round"'+(el<1?' stroke-opacity="0"':'')+' stroke-dasharray="'+(c*el/RUN.tot).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 38 38)"/><text id="tmm" x="38" y="44" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="16" font-weight="700" fill="#F6F1E6">'+mmss(RUN.left)+'</text></svg><div style="min-width:0"><div style="display:flex;gap:8px;align-items:center">'+badge(b.l,b.s,1)+'<span class="small mute">'+esc(b.t)+'</span></div><div class="big">'+esc(b.m?meth(b.m).n:b.t)+'</div><div class="small mute">Étape '+(RUN.i+1)+' sur '+st.length+' · prévu '+dur(b.min)+'</div></div></div>';
 h+='<div class="ctrls"><button class="btn" data-a="trestart">Relancer</button><button class="btn" data-a="ttoggle">'+(RUN.run&&RUN.left>0?'Pause':'Reprendre')+'</button><button class="btn" data-a="tadd">+5 min</button></div>';
 h+='<button class="btn light sm" data-a="dist" style="align-self:flex-start">J’ai été distrait</button>';
 if(RUN.left<=0)h+='<div class="small" style="color:#F3C5AD">Temps écoulé. Ajoute 5 min ou passe à l’étape suivante.</div>';
 if(b.m==='cartes'&&b.ch)h+='<a class="btn light" href="#cartes/'+b.s+'/'+b.ch+'">Ouvrir mes cartes · '+dueCards(b.s,b.ch).length+' dues</a>';
 if(b.m==='blanche'&&b.ch&&(E.cours[b.s+'|'+b.ch]||{}).html)h+='<a class="btn light" href="#fb/'+b.s+'/'+b.ch+'/'+encodeURIComponent(id)+'">Faire ma feuille blanche</a>';
 var bp=b.ch&&pageOf(b.s,b.ch),bk=bp?pgEx(bp).ko.length:0;if(bk)h+='<a class="btn light" href="#page/'+b.s+'/'+b.ch+'/eval/ko">Refaire mes exercices ratés · '+bk+'</a>';
 var bw=b.kind==='rem'&&remOf(id)?remCur(remOf(id)):null;if(bw)h+='<a class="btn light" href="'+bw[2]+'">'+esc(bw[1])+'</a>';
 else if(bp)h+='<a class="btn light" href="#page/'+b.s+'/'+b.ch+'/'+((bp.eval||[]).length&&/^(R2|R3|R4|Veille|Prépa)$/.test(b.l)?'eval':'cours')+'">Ouvrir ma page de révision</a>';
 h+='</section>';
 /* la suite de la soirée */
 var p=soir(t),k=-1;p.blocks.forEach(function(x,i){if(x.id===id)k=i});
 var nx=k>=0?p.blocks.slice(k+1).filter(function(x){return !(x.fx&&x.a>=p.end)}):[],add=(b.kind==='rem'?b.ref.add||0:E.add[id]||0);
 if(nx.length){h+='<section class="card"><div class="row"><h2 class="h2">La suite de ta soirée</h2><span class="small mute">'+(add?'tout décalé de +'+add+' min':'à l’heure')+'</span></div>'+nx.map(function(x){var fx=x.fx||x.pause;return '<div class="item" style="padding:6px 0;min-height:44px"><span class="small" style="width:96px;flex:none;font-weight:700;color:var(--mute)">'+thm(x.a)+(fx&&x.fx?'':' → '+thm(x.b))+'</span><span class="b"><span class="t" style="display:block">'+esc(fx?x.l:x.l+' · '+sub(x.s).ab)+'</span>'+(fx?(x.fx?'<span class="s">fixe</span>':''):'<span class="s">'+esc((x.m?meth(x.m).n+' · ':'')+dur(x.min))+'</span>')+'</span></div>'}).join('');
  h+='<span class="xs mute">Quand tu ajoutes du temps, tout ce qui suit se décale, sauf les cours, les repas et les rendez-vous.</span></section>'}
 h+='<section class="card"><h2 class="h2">Les étapes</h2><div class="steps">'+st.map(function(x,i){return '<button class="stp'+(i===RUN.i?' on':i<RUN.i?' dn':'')+'" data-a="tstep" data-i="'+i+'" style="border:0;text-align:left;font:inherit;color:inherit"><span class="n">'+(i+1)+'</span><span><b style="display:block">'+esc(x[0])+'</b><span class="small mute">'+esc(x[1])+' · '+x[2]+' min</span></span></button>'}).join('')+'</div>';
 h+='<label class="f">Ce qui m’a manqué<textarea class="input" id="miss" rows="3" placeholder="Ce sera la mission de ton prochain rappel">'+esc(ui.miss||'')+'</textarea></label></section>';
 h+='<section class="card"><h2 class="h2">Tu le maîtrises à combien ?</h2><div class="rate" style="grid-template-columns:repeat(5,minmax(0,1fr))">'+SC.map(function(x){return '<button data-a="rate" data-v="'+x[0]+'" aria-pressed="'+((ui.sc||3)===x[0])+'"><b>'+x[0]+'</b>'+x[1]+'</button>'}).join('')+'</div><span class="xs mute">1 ou 2 : un rappel en plus dans 2 jours. 5 : le prochain rappel s’espace.</span></section>';
 h+='<button class="btn primary" data-a="fin" style="min-height:52px">J’ai fini</button>';
 return h;
}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+pad(s%60)}
setInterval(function(){
 if(!RUN||!RUN.run)return;var now=Date.now(),dt=(now-RUN.at)/1000;RUN.at=now;if(RUN.left>0)RUN.el=(RUN.el||0)+Math.min(dt,RUN.left);RUN.left=Math.max(0,RUN.left-dt);
 if(R()[0]!=='seance'||R()[1]!==RUN.id){runSave();return}
 var a=$('#tmm'),r=$('#tring');if(a)a.textContent=mmss(RUN.left);if(r){var c=2*Math.PI*34.5;r.removeAttribute('stroke-opacity');r.setAttribute('stroke-dasharray',(c*(RUN.tot-RUN.left)/RUN.tot).toFixed(1)+' '+c.toFixed(1))}
 if(RUN.left<=0){RUN.run=false;runSave();try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}rer()}
 else if(Math.round(RUN.left)%10===0)runSave();
},1000);

/* ---------- Cartes ---------- */
function cardFront(c,show){
 if(c.ty==='sch')return '<div class="sch"><img src="'+(IMG[c.img]||'')+'" alt="Schéma à légender">'+(c.masks||[]).map(function(m,i){return '<span class="mask'+(show?'':' hid')+'" style="left:'+m.x+'%;top:'+m.y+'%">'+(show?esc(m.t):i+1)+'</span>'}).join('')+'</div>';
 if(c.ty==='trou'){var w=c.q.split(/\s+/);return '<div class="q">'+w.map(function(x,i){return (c.hid||{})[i]?(show?'<u style="color:var(--acc)">'+esc(x)+'</u>':'<span style="letter-spacing:2px">____</span>'):esc(x)}).join(' ')+'</div>'}
 if(c.ty==='qcm'){var Q=ui.cs;if(!Q.opt||Q.opt._id!==c.id){Q.opt=shuffle([c.a].concat(c.w||[]));Q.opt._id=c.id;Q.pick=null}
  return '<div class="q">'+esc(c.q)+'</div><div style="display:flex;flex-direction:column;gap:6px;width:100%">'+Q.opt.map(function(o,i){var ok=o===c.a,bg=show?(ok?'var(--sage);color:#fff':Q.pick===i?'var(--terra);color:#fff':'var(--track)'):'var(--track)';return '<button class="btn" data-a="qpick" data-i="'+i+'" style="justify-content:flex-start;text-align:left;background:'+bg+'"'+(show?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'}
 return '<div class="q">'+esc(c.q)+'</div>'+(show&&ui.cs&&ui.cs.typed?'<div class="lbl" style="margin-top:6px">Ta réponse</div><div class="small" style="white-space:pre-wrap;background:var(--track);border-radius:10px;padding:8px 10px;width:100%;text-align:left">'+esc(ui.cs.typed)+'</div>':'')+(show?'<div class="lbl" style="margin-top:6px">Réponse</div><div class="ca" style="font-size:17px">'+(c.ah||esc(c.a))+'</div>':'');
}
function ivTxt(n){return n<30?n+' j':n<365?Math.round(n/30)+' mois':(Math.round(n/36.5)/10+' an').replace('.',',')}
function deckN(s,ch){var d=dueCards(s,ch),n=d.filter(function(c){return !c.reps}).length;return [n,d.length-n]}
function deckCnt(x){return '<span class="dk"><b style="color:var(--acc)">'+x[0]+'</b><b style="color:var(--sage)">'+x[1]+'</b></span>'}
function vPaquets(){
 ui.cs=null;
 var tot=dueCards().length,h=hdr('Cartes',tot?tot+' à faire aujourd’hui':'Rien à faire aujourd’hui');
 if(!E.cards.length)return h+'<div class="empty">Pas encore de carte. Crée-les depuis un chapitre, dans Cours.</div>';
 if(tot)h+='<a class="btn primary" href="#cartes/tout" style="min-height:52px">Tout réviser · '+tot+'</a>';
 h+='<div class="legend"><span><i style="background:var(--acc)"></i>nouvelles</span><span><i style="background:var(--sage)"></i>à revoir</span></div>';
 SUBJ.forEach(function(S){var cs=E.cards.filter(function(c){return c.s===S.id});if(!cs.length)return;
  var chs=(E.ch[S.id]||[]).filter(function(c){return cs.some(function(k){return k.ch===c.id})});
  h+='<section class="card deck"><a class="dkrow" href="#cartes/'+S.id+'"><span class="sw" style="background:'+S.c+'"></span><b>'+esc(S.n)+'</b>'+deckCnt(deckN(S.id))+'</a>'+chs.map(function(c){var x=deckN(S.id,c.id);return '<a class="dkrow ch'+(x[0]+x[1]?'':' off')+'" href="#cartes/'+S.id+'/'+c.id+'"><span class="small">'+chIdx(S.id,c.id)+'. '+esc(c.n)+'</span>'+deckCnt(x)+'</a>'}).join('')+'</section>'});
 return h;
}
function vCartes(){
 var r=R(),s=r[1]==='tout'?'':r[1]||'',ch=r[2]||'',k=s+'|'+ch;
 if(!r[1])return vPaquets();
 if(!ui.cs||ui.cs._k!==k)ui.cs={_k:k,queue:shuffle(dueCards(s,ch).map(function(c){return c.id})),pos:0,show:false,ok:0,missed:{}};
 var Q=ui.cs,all=s?E.cards.filter(function(c){return c.s===s&&(!ch||c.ch===ch)}).length:E.cards.length;
 var h=hdr('Cartes',(s?esc(sub(s).n)+(ch?(s==='pc'&&(chOf(s,ch)||{}).sh?' · '+esc(chOf(s,ch).sh):' · chapitre '+chIdx(s,ch)):''):'Toutes matières')+' · '+Q.queue.length+' à faire','',RUN&&RUN.id&&blockById(RUN.id)&&blockById(RUN.id).ch===ch?'seance/'+encodeURIComponent(RUN.id):'cartes');
 if(!Q.queue.length)return h+'<div class="empty">Aucune carte à revoir aujourd’hui.'+(all?' Tes '+all+' cartes attendent leur tour.':'')+'</div>'+(s&&ch?'<a class="btn primary" href="#carte/'+s+'/'+ch+'">Créer une carte</a>':'');
 if(Q.pos>=Q.queue.length)return h+'<section class="flash" style="text-align:center;align-items:center"><span class="lbl">Séance finie</span><div style="display:flex;gap:28px"><div><div style="font:600 34px var(--disp)">'+Q.ok+'</div><span class="small mute">sues du premier coup</span></div><div><div style="font:600 34px var(--disp)">'+Object.keys(Q.missed).length+'</div><span class="small mute">revues à la fin</span></div></div><span class="small mute">Plus c’est facile, plus la carte s’espace.</span></section><a class="btn" href="#cartes">Mes cartes</a>';
 var c=E.cards.filter(function(x){return x.id===Q.queue[Q.pos]})[0];if(!c){Q.pos++;return vCartes()}
 var stt=Q.missed[c.id]?'ratée tout à l’heure':!c.reps?'nouvelle':c.lapses&&c.iv<=2?'fragile':'à revoir';
 h+='<div><div class="row"><b class="small">Carte '+(Q.pos+1)+' sur '+Q.queue.length+'</b><span class="xs mute">'+esc(sub(c.s).ab)+' · '+({q:'Question',trou:'Texte à trous',sch:'Schéma',qcm:'QCM'})[c.ty]+' · '+stt+'</span></div><div class="prog" style="margin-top:6px"><i style="width:'+Math.round(Q.pos*100/Q.queue.length)+'%"></i></div></div>';
 h+='<section class="flash'+(Q.show?' flip':'')+'">'+cardFront(c,Q.show)+(Q.show||c.ty==='qcm'?'':'<textarea class="input" id="cans" rows="3" placeholder="Écris ta réponse (ou réponds dans ta tête), puis retourne la carte" style="width:100%">'+esc(Q.typed||'')+'</textarea>')+'</section>';
 if(Q.show){var o=fAll(c),mis=Q.missed[c.id];
  h+='<div class="rate" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+[[1,'À revoir','à la fin','color:var(--terra)'],[2,'Difficile'],[3,'Bien',0,'background:var(--acc);color:var(--on-acc)'],[4,'Facile']].map(function(b){return '<button data-a="cgrade" data-g="'+b[0]+'" style="'+(b[3]||'')+'"><b>'+b[1]+'</b>'+(b[2]||(mis?'demain':ivTxt(o[b[0]].iv)))+'</button>'}).join('')+'</div>'}
 else if(c.ty!=='qcm')h+='<button class="btn primary" data-a="creveal" style="min-height:52px">Voir la réponse</button>';
 return h;
}

/* ---------- Objectifs ---------- */
var QUAL=['Concentration','Régularité','Organisation','Mémorisation','Gestion du stress'];
function vObjectifs(){
 var t=todayK(),h=hdr('Objectifs','Bac 2027 et Parcoursup','')+COL,b=bacEst();
 var M=[[10,'admis'],[12,'AB'],[14,'B'],[16,'TB'],[18,'Fél.']],x=function(v){return (Math.max(8,Math.min(20,v))-8)/12*100};
 var men=b==null?'':b>=18?'Mention très bien, félicitations':b>=16?'Mention très bien':b>=14?'Mention bien':b>=12?'Mention assez bien':b>=10?'Admis':'Pas encore admis';
 h+='<section class="night"><span class="lbl">Ton bac aujourd’hui, en estimation</span>';
 if(b==null)h+='<div class="mute">Ajoute tes notes dans Cours pour voir l’estimation.</div>';
 else h+='<div class="row"><div class="big">'+men+'</div><div style="font:600 26px var(--disp)">'+nf(b)+'</div></div><div class="scale"><div style="position:absolute;left:0;right:0;top:20px;height:12px;border-radius:6px;background:linear-gradient(90deg,#34476B 0 16.6%,#4B5E86 16.6% 33.3%,#6276A0 33.3% 50%,#7F93BE 50% 66.6%,#A4B4DA 66.6% 83.3%,#D9A93B 83.3%)"></div>'+M.map(function(m){return '<div class="xs mute" style="position:absolute;top:38px;left:'+x(m[0])+'%;transform:translateX(-50%)">'+m[1]+'</div>'}).join('')+'<div style="position:absolute;top:12px;left:calc('+x(E.set.obj)+'% - 1px);width:2px;height:28px;background:#E8C770"></div><div class="xs" style="position:absolute;top:0;left:'+x(E.set.obj)+'%;transform:translateX(-50%);color:#E8C770">objectif '+E.set.obj+'</div><div style="position:absolute;top:16px;left:calc('+x(b)+'% - 10px);width:20px;height:20px;border-radius:50%;background:#F6F1E6;border:3px solid var(--night)"></div></div><div class="small mute">Contrôle continu actuel, et épreuves supposées au niveau de tes moyennes. <button data-a="fr" style="border:0;background:none;color:#E8C770;font:inherit;text-decoration:underline;padding:0">Note de français (1re) : '+(num(E.obj.fr)!=null?nf(num(E.obj.fr)):'à remplir')+'</button></div>';
 h+='</section>';
 /* cascade : année, semestre, semaine */
 var ws=mondayOf(t),W=wkStat(ws),P=wkStat(addD(ws,-7)),goal=E.goal.wk||600,G=trimAvgs(),dlt=W.real-P.real;
 h+='<section class="card"><div class="row"><h2 class="h2">Cette semaine</h2><button class="btn sm ghost" data-a="goals">Objectif</button></div><div class="small mute">Année : '+E.set.obj+' de moyenne · semestre '+G.n+' : '+(G.cur!=null?nf(G.cur):'pas encore de note')+'</div><div class="row"><b>'+dur(W.real)+' sur '+dur(goal)+'</b><span class="small mute">'+(P.real?(dlt>=0?'+':'−')+dur(Math.abs(dlt))+' vs semaine dernière':'')+'</span></div><div class="prog"><i style="width:'+Math.min(100,Math.round(W.real*100/goal))+'%"></i></div>';
 if(W.real)h+='<div class="xs mute">Découverte '+Math.round(W.dec*100/W.real)+' % · note moyenne '+(W.sc.length?nf(W.sc.reduce(function(s,v){return s+v},0)/W.sc.length):'–')+' / 5 · '+W.dist+' distraction'+(W.dist>1?'s':'')+'</div>';
 h+='</section>';
 /* régularité : série, 12 semaines */
 var sk=streak(),cells='',m0=addD(ws,-77);
 for(var i=0;i<84;i++){var d=addD(m0,i),y=E.days[d],v=d>t?-1:y&&y.n?y.dn/y.n:null;cells+='<i title="'+esc(dShort(d))+'" style="background:'+(v===-1?'transparent':v==null?'var(--track)':v>=1?'var(--acc)':v>0?'var(--acc-soft)':'var(--terra-soft)')+'"></i>'}
 h+='<section class="card"><div class="row"><h2 class="h2">Régularité</h2><span class="small mute">série : '+sk+' jour'+(sk>1?'s':'')+'</span></div><div class="heat" role="img" aria-label="Soirées des 12 dernières semaines">'+cells+'</div><div class="legend"><span><i style="background:var(--acc)"></i>soirée complète</span><span><i style="background:var(--acc-soft)"></i>en partie</span><span><i style="background:var(--terra-soft)"></i>rien fait</span></div></section>';
 /* qualités */
 h+='<section class="card"><div class="row"><h2 class="h2">Mes qualités</h2><span class="small mute">note-toi chaque mois</span></div>'+QUAL.map(function(q){var v=(E.qual[q]||{}).v||0;return '<button class="row" data-a="qual" data-v="'+esc(q)+'" style="border:0;background:none;font:inherit;color:inherit;padding:0;min-height:36px;width:100%"><span class="small">'+esc(q)+'</span><span style="display:flex;gap:4px">'+[1,2,3,4,5].map(function(n){return '<i style="width:18px;height:8px;border-radius:4px;background:'+(n<=v?'var(--acc)':'var(--track)')+'"></i>'}).join('')+'</span></button>'}).join('')+'</section>';
 /* feuille de route */
 h+=COL;
 var O=E.obj,prog={voeux:O.voeux.length+' / 10',proj:(O.proj||0)+' / 3',go:O.go.filter(Boolean).length+' / 2'};
 var rows=ROAD.slice().sort(function(a,b){return a.d<b.d?-1:1}),here=false,hh='';
 rows.forEach(function(r){if(!here&&r.d>t){here=true;hh+='<div class="rm here"><span class="d">'+dShort(t)+'</span><span class="dot" style="background:var(--terra)"></span><b class="small" style="color:var(--terra)">Tu es ici</b><span></span></div>'}
  var past=(r.e||r.d)<t,j=diffD(t,r.d);
  hh+='<div class="rm'+(past?' past':'')+'"><span class="d">'+parse(r.d).getDate()+' '+MC[parse(r.d).getMonth()]+(r.e?' → '+parse(r.e).getDate()+' '+MC[parse(r.e).getMonth()]:'')+'</span><span class="dot" style="background:'+RK[r.k]+'"></span><div><b class="small" style="display:block">'+esc(r.t)+'</b><span class="xs mute">'+(j>0&&j<400?'J-'+j+(r.s?' · ':''):'')+esc(r.s)+'</span></div><span class="xs" style="font-weight:700">'+(r.pr?prog[r.pr]:'')+'</span></div>'});
 h+='<section class="card"><h2 class="h2">Feuille de route</h2><div class="legend"><span><i style="background:'+RK.p+'"></i>Parcoursup</span><span><i style="background:'+RK.b+'"></i>bac</span></div><div class="road">'+hh+'</div></section>';
 var vp=Math.min(1,(O.voeux.length/10)*.6+((O.proj||0)/3)*.4);
 h+='<div class="rings" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="ringc" data-a="voeux" style="font:inherit">'+ring(vp,52,'#D9A93B','#F3E6C4')+'<b>Vœux</b><span class="xs mute">'+esc(O.voeux.length?O.voeux.slice(0,3).join(', '):'à choisir')+'</span></button><button class="ringc" data-a="go" style="font:inherit">'+ring(O.go.filter(Boolean).length/2,52,'#2E4372','#DDE3EF')+'<b>Grand oral</b><span class="xs mute">questions</span></button></div>';
 return h;
}

/* ---------- rendu et navigation ---------- */
var COL='\u0001';
var VIEWS={jour:vJour,bilan:vBilan,cahier:vCahier,recherche:vRecherche,semaine:vSemaine,ajout:vAjout,matieres:vMatieres,m:vMatiere,cours:vCours,page:vPage,fb:vFb,carte:vCarte,reviser:vJour,seance:vSeance,cartes:vCartes,objectifs:vObjectifs};
var lastTab='',enterDone=false;
function tabOf(r){return PARENT[r]||r}
var rendering=false;
function render(){
 if(rendering){var k=ui.keep;setTimeout(function(){ui.keep=k;render()},0);return}
 rendering=true;try{draw()}finally{rendering=false}
}
function draw(){
 var r=R()[0];if(!VIEWS[r])r='jour';
 var y=window.scrollY,tb=tabOf(r);document.documentElement.setAttribute('data-fx',fxMode());
 var a=ascend(),th=a&&a.set&&a.set.theme;if(th==='dark'||th==='light')document.documentElement.setAttribute('data-theme',th);else document.documentElement.removeAttribute('data-theme');
 var enter=!!ui.dir||!enterDone;
 var pk=r==='page'?R().slice(0,3).join('/'):'',kp=pk&&paneKeep(pk),vh=VIEWS[r]();
 $('#app').innerHTML='<main class="v-'+r+(ui.dir?' sl-'+ui.dir:'')+(enter?' enter':'')+'">'+two(vh)+'</main>';
 if(pk){var c1=document.querySelector('.two>.c1'),c2=document.querySelector('.two>.c2'),lh=vh.split(COL)[1],rt=R()[3]||'';
  if(kp&&c1){if(kp.h===lh){c1.replaceWith(kp.n);c1=kp.n}c1.scrollTop=kp.a;if(kp.t===rt)c2.scrollTop=kp.b}
  paneKeep.k=pk;paneKeep.h=lh;paneKeep.t=rt}
 if(enter){[].forEach.call($('main').children,function(e,i){e.style.setProperty('--i',Math.min(i,8))});setTimeout(function(){enterDone=true},900)}
 ui.dir='';
 $('#nav').innerHTML=TABS.map(function(t){return '<a href="#'+t[0]+'"'+(t[0]===tb?' class="on" aria-current="page"':'')+'>'+ico(t[2])+'<span>'+t[1]+'</span></a>'}).join('');
 if(!ui.keep)window.scrollTo(0,0);else window.scrollTo(0,y);ui.keep=false;
 syncDot();
}
/* grand écran (iPad à l'horizontale) : une vue peut se couper en deux colonnes avec le repère COL ; en dessous, rien ne change */
var MQW=window.matchMedia('(min-width:860px)');
function wide(){return MQW.matches}
function two(h){var p=h.split(COL);return wide()&&p.length===3?p[0]+'<div class="two'+(ui.full&&R()[0]==='page'?' full-'+ui.full:'')+'"><div class="c1">'+p[1]+'</div><div class="c2">'+p[2]+'</div></div>':p.join('')}
MQW.addEventListener('change',function(){if(!$('#ed')&&$('#modal').hidden)rer()});
/* page d'un chapitre : le cours reste ouvert au même endroit quand on change d'onglet à droite */
function paneKeep(k){var o=document.querySelector('.two>.c1'),q=document.querySelector('.two>.c2');if(!o||paneKeep.k!==k)return null;return {n:o,a:o.scrollTop,b:q.scrollTop,h:paneKeep.h,t:paneKeep.t}}
function rer(){ui.keep=true;render()}
var prevR='';
window.addEventListener('hashchange',function(){
 var r=R()[0],o=prevR.split('/')[0],ti=function(x){var k=-1;TABS.forEach(function(t,i){if(t[0]===tabOf(x))k=i});return k};
 if(o&&o!==r){var a=ti(o),b=ti(r);ui.dir=b>a?'l':b<a?'r':'u'}
 if(r!=='seance'){ui.miss='';ui.sc=0}
 if(r!=='carte')ui.src='';if(r!=='cours')ui.rev=false;
 prevR=location.hash.slice(1);render();
});

/* ---------- fenêtres ---------- */
function sheet(h){var m=$('#modal');m.innerHTML='<div class="sheet" role="dialog" aria-modal="true">'+h+'</div>';m.hidden=false;var f=m.querySelector('input,select,textarea');if(f&&f.type!=='date'&&matchMedia('(hover:hover)').matches)f.focus()}
function closeSheet(){var m=$('#modal');m.hidden=true;m.innerHTML=''}
var val=function(id){var e=document.getElementById(id);return e?e.value.trim():''};
var opts=function(list,sel){return list.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(sel)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')};
var SUBO=function(){return SUBJ.map(function(s){return [s.id,s.n]})};
var MINO=[[10,'10 min'],[15,'15 min'],[20,'20 min'],[30,'30 min'],[45,'45 min'],[60,'1 h'],[90,'1 h 30'],[120,'2 h'],[150,'2 h 30'],[180,'3 h']];
function sSettings(){
 var wd=[[1,'Lundi'],[2,'Mardi'],[3,'Mercredi'],[4,'Jeudi'],[5,'Vendredi'],[6,'Samedi']],S=E.set;
 var h='<h2>Réglages</h2><h3 class="h2">Emploi du temps</h3>';
 h+=E.edt.length?wd.map(function(w){var cs=E.edt.map(function(c,i){c._i=i;return c}).filter(function(c){return c.w===w[0]}).sort(function(a,b){return a.a<b.a?-1:1});return cs.length?'<div><b class="small">'+w[1]+'</b>'+cs.map(function(c){return '<div class="row" style="align-items:center;min-height:40px"><span>'+c.a.replace(':','h')+' – '+c.b.replace(':','h')+' · '+esc(sub(c.s).n)+(c.p!=null?' · 1 sem. sur 2'+(c.p===wkPar(todayK())?' (dont celle-ci)':' (pas celle-ci)'):'')+'</span><button class="x" data-a="edtdel" data-i="'+c._i+'" aria-label="Retirer" style="border:0;background:none;color:var(--mute);min-width:40px;min-height:40px">×</button></div>'}).join('')+'</div>':''}).join(''):'<div class="small mute">Ajoute tes cours : la soirée commence 15 min après le dernier.</div>';
 h+='<div class="fgrid two"><label class="f">Jour<select class="input" id="ej">'+opts(wd,1)+'</select></label><label class="f">Matière<select class="input" id="es">'+opts(SUBO(),'svt')+'</select></label><label class="f">Début<input class="input" type="time" id="ea" value="08:00"></label><label class="f">Fin<input class="input" type="time" id="eb" value="09:00"></label></div><label class="f">Semaines<select class="input" id="ep">'+opts([['','Toutes'],['0','Une sur deux, dont celle-ci'],['1','Une sur deux, dès la prochaine']],'')+'</select></label><div class="acts" style="justify-content:flex-start"><button class="btn" data-a="edtadd">Ajouter ce cours</button><button class="btn ghost" data-a="ics">Importer de l’ENT (.ics)</button></div>';
 h+='<h3 class="h2">Soirée</h3><div class="fgrid"><label class="f">Début du travail<input class="input" type="time" id="ss" value="'+S.soir+'"></label><label class="f">Dîner (fixe)<input class="input" type="time" id="sd" value="'+S.diner+'"></label><label class="f">Fin de soirée<input class="input" type="time" id="sf" value="'+S.fin+'"></label></div>';
 h+='<div class="fgrid"><label class="f">Pause toutes les<select class="input" id="sp">'+opts([[45,'45 min'],[60,'1 h'],[90,'1 h 30']],S.pomo)+'</select></label><label class="f">Durée de pause<select class="input" id="spm">'+opts([[5,'5 min'],[10,'10 min'],[15,'15 min']],S.pmin)+'</select></label><label class="f">Plafond par soir<select class="input" id="sc">'+opts([[120,'2 h'],[150,'2 h 30'],[180,'3 h'],[240,'4 h']],S.cap)+'</select></label></div>';
 h+='<label class="f">Récompense quand la soirée est finie<input class="input" id="sr" value="'+esc(S.recomp)+'" placeholder="Un épisode de série, 30 min de jeu…"></label>';
 h+='<h3 class="h2">Rappels et méthodes</h3><div class="row"><span class="small mute">'+KINDS.map(function(k,i){return k+' '+(E.set.iv[i]?'J+'+E.set.iv[i]:'le jour même')}).join(' · ')+'</span><button class="btn sm ghost" data-a="ivedit">Modifier</button></div>'+meths().map(function(m){return '<div style="padding:6px 0;border-top:1px solid var(--line)"><div class="row"><b class="small">'+esc(m.n)+'</b>'+(m.own?'<button class="x" data-a="mdelm" data-id="'+m.id+'" aria-label="Supprimer la méthode" style="border:0;background:none;color:var(--mute);min-width:36px;min-height:36px">×</button>':'')+'</div><div class="xs mute">'+esc(m.d)+'</div></div>'}).join('')+'<button class="btn sm ghost" data-a="maddm" style="align-self:flex-start">Ajouter ma méthode</button>';
 h+='<h3 class="h2">Objectif et cartes</h3><div class="fgrid"><label class="f">Moyenne visée<input class="input" inputmode="decimal" id="so" value="'+S.obj+'"></label><label class="f">Cartes retenues<select class="input" id="sret">'+opts([[.85,'85 %'],[.9,'90 % (conseillé)'],[.95,'95 %']],S.ret)+'</select></label><label class="f">Nouvelles cartes par jour<select class="input" id="snew">'+opts([[10,'10'],[20,'20'],[30,'30'],[50,'50']],S.newMax)+'</select></label></div>';
 h+='<h3 class="h2">Sauvegarde</h3>'+(gh?'<p class="small mute" style="margin:0">Même sauvegarde qu’Ascend, dans ton dépôt privé de données. '+esc(ghMsg)+(ghDirty?' (modifications en attente)':'')+'</p><div class="acts" style="justify-content:flex-start"><button class="btn sm" data-a="push">Sauvegarder maintenant</button><button class="btn sm" data-a="pull">Récupérer</button></div>':'<p class="small mute" style="margin:0">Pas encore connectée. Dans Ascend, ouvre Réglages et touche « Copier le jeton pour l’appli école », puis colle-le ici.</p><input class="input" id="ghtok" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" aria-label="Jeton GitHub"><button class="btn primary" data-a="ghcon">Connecter</button>');
 h+='<button class="btn sm ghost" data-a="csv" style="align-self:flex-start">Exporter mes notes et séances (tableur)</button>';
 h+='<div class="acts"><a class="btn ghost" href="../">Ouvrir Ascend</a><button class="btn primary" data-a="setsave">Enregistrer</button></div>';
 sheet(h);
}
function subGuess(t){t=String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');var L=[['es',/enseignement sci|ens\.? sci/],['svt',/svt|vie et de la terre/],['pc',/physique|chimie|\bpc\b/],['maths',/math/],['philo',/philo/],['hg',/histoire|geo/],['ang',/anglais|english|\blva\b/],['lv2',/espagnol|allemand|italien|\blvb\b|lv2/],['eps',/\beps\b|sport/]];for(var i=0;i<L.length;i++)if(L[i][1].test(t))return L[i][0];return ''}
function icsImport(txt){
 var ev=[],cur=null;txt.replace(/\r?\n[ \t]/g,'').split(/\r?\n/).forEach(function(l){if(l==='BEGIN:VEVENT')cur={};else if(l==='END:VEVENT'){if(cur)ev.push(cur);cur=null}else if(cur){var i=l.indexOf(':');if(i>0)cur[l.slice(0,i).split(';')[0]]=l.slice(i+1)}});
 var tm=function(v){var m=/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/.exec(v||'');if(!m)return null;return /Z$/.test(v)?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5])};
 var hm=function(d){return pad(d.getHours())+':'+pad(d.getMinutes())},seen={},n=0,skip=0;E.edt.forEach(function(c){seen[c.w+c.a+c.s]=1});
 ev.forEach(function(e){var a=tm(e.DTSTART),b=tm(e.DTEND),s=subGuess((e.SUMMARY||'')+' '+(e.DESCRIPTION||''));if(!a||!b)return;if(!s){skip++;return}var w=a.getDay();if(!w)return;var k=w+hm(a)+s;if(seen[k])return;seen[k]=1;E.edt.push({w:w,s:s,a:hm(a),b:hm(b)});n++});
 return [n,skip];
}
function sNote(d){
 var g=d.id?E.notes.filter(function(x){return x.id===d.id})[0]:null,e=d.ev?evOf(d.ev):null;
 g=g||{s:d.s||(e&&e.s)||'svt',v:'',on:20,co:(e&&e.co)||1,d:e&&e.d||todayK(),cl:'',ev:e&&e.id||''};
 sheet('<h2>'+(d.id?'Modifier la note':'Nouvelle note')+'</h2>'+(e?'<div class="small mute">'+esc(e.t)+'</div>':'')+'<label class="f">Matière<select class="input" id="ns">'+opts(SUBO(),g.s)+'</select></label><div class="fgrid"><label class="f">Note<input class="input" inputmode="decimal" id="nv" value="'+esc(g.v===''?'':nf(g.v,g.v%1?1:0))+'"></label><label class="f">Sur<input class="input" inputmode="decimal" id="no" value="'+g.on+'"></label><label class="f">Coef.<input class="input" inputmode="decimal" id="nc" value="'+g.co+'"></label></div><div class="fgrid two"><label class="f">Date<input class="input" type="date" id="nd" value="'+g.d+'"></label><label class="f">Moyenne de la classe<input class="input" inputmode="decimal" id="ncl" value="'+esc(g.cl)+'" placeholder="facultatif"></label></div><div class="acts">'+(d.id?'<button class="btn ghost" data-a="notedel" data-id="'+d.id+'">Supprimer</button>':'')+'<button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="notesave" data-id="'+(d.id||'')+'" data-ev="'+(g.ev||'')+'">Enregistrer</button></div>');
}
/* après une tâche de cours cochée dans Ce soir : proposer R1 à R4, il garde ou change les dates */
function remAsk(x){
 if(!x.s||EVRX.test(x.t)||!/\(\s*\d+\s*(h|min)/i.test(x.t)||(E.set.ascAsk||[]).indexOf(x.id)>=0)return;var chs=E.ch[x.s]||[];if(!chs.length)return;
 var ch=x.pg&&x.pg.s===x.s?x.pg.ch:'';if(!ch){var m=chs.filter(function(c){return (c.sh&&new RegExp('(^|[^\\w])'+c.sh.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^\\w]|$)','i').test(x.t))})[0];if(m)ch=m.id}
 if(ch&&remPending(x.s,ch))return;
 var P=remPlan(todayK());
 sheet('<h2>Programmer les rappels ?</h2><div class="small mute">'+esc(x.t)+' est fait. L’appli te propose la suite : garde ou change les dates.</div><input type="hidden" id="rqs" value="'+x.s+'"><label class="f">Chapitre<select class="input" id="rqc">'+(ch?'':'<option value="">Choisis le chapitre</option>')+opts(chs.map(function(c){return [c.id,(x.s==='pc'?chCode(x.s,c)+' · ':'')+chShort(x.s,c)]}),ch)+'</select></label>'+P.map(function(r,i){return '<div class="fgrid two"><label class="f">'+r.k+' · '+esc(meth(r.m).n)+' · '+dur(r.min)+'<input class="input" type="date" id="rqd'+i+'" value="'+r.d+'"></label></div>'}).join('')+'<div class="acts"><button class="btn" data-a="remno" data-id="'+esc(x.id)+'">Pas maintenant</button><button class="btn primary" data-a="remgo" data-id="'+esc(x.id)+'">Programmer</button></div>');
}
/* nom court d'un chapitre pour les petites cases : le thème de sa page (Newton, Titrages…), sinon son nom court */
function chShort(s,c){var p=pageOf(s,c.id),t=p&&p.titre&&p.titre.indexOf(' · ')>0?p.titre.split(' · ').pop():'';if(t)return t;if(c.sh&&!/^[PC]\s*\d+$/i.test(c.sh))return c.sh;return c.n}
/* ce que je fais pendant un rappel : choisi par l'appli, ou une partie du cours, des exercices, un sujet */
function remWhat(r){var p=r.ch&&pageOf(r.s,r.ch);if(!p)return [];var o=[],C=E.cours[r.s+'|'+r.ch]||{},tp=pgParts(C.html||'').filter(function(x){return x.t!=null}),px=pgEx(p),base='#page/'+r.s+'/'+r.ch;
 tp.forEach(function(x,i){o.push(['c'+(i+1),'Cours · '+(i+1)+'. '+x.t.replace(/<[^>]+>/g,''),base+'/cours/'+(i+1),'Cours'])});
 if(px.ko.length)o.push(['ko','Mes exercices ratés · '+px.ko.length,base+'/eval/ko','Exercices']);
 Object.keys(QTY).forEach(function(k){if((p.eval||[]).some(function(se){return se.q.some(function(q){return qTy(se,q)===k})}))o.push([k,'Exercices · '+QTY[k],base+'/eval/'+k,'Exercices'])});
 (p.eval||[]).forEach(function(se,i){if(se.from==='bac')o.push(['s'+i,'Sujet · '+se.titre,base+'/eval/s'+i,'Sujets de bac'])});
 return o}
function remCur(r){var w=r.c&&remWhat(r).filter(function(x){return x[0]===r.c})[0];return w||null}
function sRem(id){
 var r=remOf(id);if(!r)return;
 sheet('<h2>'+esc(r.k)+' · '+esc(sub(r.s).n)+'</h2><div class="small mute">'+esc(chName(r.s,r.ch))+(r.done?' · fait le '+dShort(r.done):'')+'</div><label class="f">Méthode<select class="input" id="rm">'+opts(meths().map(function(m){return [m.id,m.n]}),r.m)+'</select></label>'+(function(){var W=remWhat(r),g='';if(!W.length)return '';var h='<label class="f">Ce que je fais<select class="input" id="rc"><option value="">Proposé par l’appli</option>';W.forEach(function(x){if(x[3]!==g){if(g)h+='</optgroup>';g=x[3];h+='<optgroup label="'+esc(g)+'">'}h+='<option value="'+x[0]+'"'+(r.c===x[0]?' selected':'')+'>'+esc(x[1])+'</option>'});return h+'</optgroup></select></label>'})()+'<div class="fgrid two"><label class="f">Durée<select class="input" id="rmin">'+opts(MINO.some(function(x){return x[0]===r.min})?MINO:MINO.concat([[r.min,r.min+' min']]).sort(function(a,b){return a[0]-b[0]}),r.min)+'</select></label><label class="f">Jour<input class="input" type="date" id="rd" value="'+r.d+'"></label></div><div class="acts" style="justify-content:space-between"><button class="btn ghost" data-a="remdel" data-id="'+id+'">Supprimer</button><span style="display:flex;gap:8px">'+(r.done?'':'<button class="btn" data-a="remtmw" data-id="'+id+'">Demain</button>')+'<button class="btn primary" data-a="remsave" data-id="'+id+'">Enregistrer</button></span></div>');
}
function sChap(s,id){
 var c=id?chOf(s,id):null;
 sheet('<h2>'+(c?'Chapitre '+chIdx(s,id):'Nouveau chapitre')+'</h2><label class="f">Titre<input class="input" id="cn" value="'+esc(c?c.n:'')+'" placeholder="Transferts horizontaux et endosymbioses"></label><label class="f">Nom court (pour la grille)<input class="input" id="csh" value="'+esc(c?c.sh:'')+'" maxlength="14" placeholder="Transferts"></label>'+(c?'<div class="f"><span>État</span><div class="seg">'+[['','pas vu'],['cours','en cours'],['revoir','à revoir'],['ok','maîtrisé']].map(function(x){return '<button data-a="chst" data-v="'+x[0]+'" aria-pressed="'+(c.st===x[0])+'">'+x[1]+'</button>'}).join('')+'</div></div>':'')+'<div class="acts">'+(c?'<button class="btn ghost" data-a="chdel" data-s="'+s+'" data-id="'+id+'">Supprimer</button>':'')+'<button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="chsave" data-s="'+s+'" data-id="'+(id||'')+'">Enregistrer</button></div>');
}
function readFile(accept,cb){var i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=function(){if(i.files[0])cb(i.files[0])};i.click()}
function shrink(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.78))};im.src=fr.result};fr.readAsDataURL(file)}
function curCours(){var r=R();return E.cours[r[1]+'|'+r[2]]}
function edSave(){var ed=$('#ed');if(!ed)return;var C=curCours();if(!C)return;C.mod=Date.now();C.html=ed.innerHTML.replace(/<img data-img="([^"]+)"[^>]*>/g,'<img data-img="$1">');save();var s=$('#saved');if(s)s.textContent='enregistré'}
var edT=null;

/* ---------- actions ---------- */
var A={
 settings:sSettings,close:closeSheet,
 ghsheet:function(){sheet('<h2>Connecter la sauvegarde</h2><p class="small mute" style="margin:0">1. Dans Ascend, ouvre Réglages et touche « Copier le jeton pour l’appli école ».<br>2. Reviens ici, colle-le et touche Connecter.</p><input class="input" id="ghtok" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" aria-label="Jeton GitHub"><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="ghcon">Connecter</button></div>')},
 ghcon:function(){var t=val('ghtok');if(!t){toast('Colle d’abord ton jeton');return}gh={token:t,owner:'hamonraphael9-maker',repo:'ma-vie-data'};ghReq('GET','data/state.json').then(function(r){if(!r.ok){gh=null;toast(r.status===401||r.status===403?'Jeton refusé':'Connexion impossible');return}try{localStorage.setItem(GHK,JSON.stringify(gh))}catch(e){}closeSheet();toast('Sauvegarde connectée');ghPull(true,true).then(pgSync)}).catch(function(){gh=null;toast('Pas de réseau')})},
 fball:function(d){var all=document.querySelectorAll('.fbp')[+d.i].querySelectorAll('[data-fbk]'),on=[].every.call(all,function(x){return x.checked});[].forEach.call(all,function(x){x.checked=!on;ui.fb.ok[x.dataset.fbk]=!on});fbSave();if(all[0])fbTick(all[0])},
 fbcmp:function(){ui.fb.txt=val('fbt')||ui.fb.txt;ui.fb.st='c';ui.fb.t1=Date.now();fbSave();render()},
 fbback:function(){ui.fb.st='w';delete ui.fb.t1;fbSave();render()},
 fbfin:function(){var F=ui.fb,r=R(),P=fbPoints((E.cours[F.s+'|'+F.ch]||{}).html),tot=0,n=0;P.forEach(function(p){tot+=p.pts.length});Object.keys(F.ok).forEach(function(x){if(F.ok[x])n++});var ms=fbMiss(P),min=Math.max(1,Math.round(((F.t1||Date.now())-F.t0)/60000));
  try{localStorage.removeItem(LSF)}catch(e){}ui.fb=null;
  if(F.from){ui.miss=ms;location.hash='#seance/'+encodeURIComponent(F.from);toast(n+' sur '+tot+' retrouvés');return}
  E.log.push({d:todayK(),at:Date.now(),s:F.s,ch:F.ch,k:'FB',kind:'fb',m:'blanche',real:min,sc:Math.max(1,Math.round(5*n/Math.max(1,tot))),miss:ms});save();
  celebrate({eyebrow:'Feuille blanche',big:n+'/'+tot,title:n===tot?'Tout retrouvé':'Bien joué',text:ms?'Mission du prochain rappel : '+ms:'',conf:n===tot?20:8});location.hash='#page/'+F.s+'/'+F.ch},
 pgtab:function(d){var r=R();location.replace('#page/'+r[1]+'/'+r[2]+'/'+d.v)},
 asctask:function(){toast('Tu le coches dans Ascend')},
 exres:function(d){var r=R(),p=pageOf(r[1],r[2]);if(!p)return;var n0=(exNext(p)||{}).to;var G=E.pg[p.id],X=G.ex||(G.ex={}),e=X[d.id],k=+d.k;
  if(e&&e.k===k){delete X[d.id]}else{X[d.id]={k:k,d:todayK(),n:((e||{}).n||0)+1}}
  save();rer();var nx=exNext(p);if(nx&&nx.to===n0)nx=null;toast(nx?(nx.to==='entr'?'Bases acquises : passe à l’entraînement':'Prêt pour les sujets type bac'):k?'Bien joué':'Il revient à ton prochain rappel du chapitre')},
 pgrst:function(d){var r=R(),p=pageOf(r[1],r[2]);if(!p)return;delete E.pg[p.id].ck[d.id];save();rer()},
 pgrepl:function(d){var C=E.cours[d.s+'|'+d.id],p=pageOf(d.s,d.id);if(!C||!p)return;C.html=pgHtml(p);C.pgh=hsh(C.html);C.mod=Date.now();delete C.pgNew;save();rer();toast('Cours remplacé')},
 setsave:function(){var S=E.set;S.soir=val('ss')||'17:00';S.diner=val('sd');S.fin=val('sf')||'21:30';var o=num(val('so'));if(o!=null)S.obj=o;S.pomo=+val('sp')||60;S.pmin=+val('spm')||15;S.cap=+val('sc')||180;S.recomp=val('sr');S.ret=+val('sret')||.9;S.newMax=+val('snew')||20;save();closeSheet();rer();toast('Enregistré')},
 edtadd:function(){var a=val('ea'),b=val('eb');if(!a||!b||b<=a){toast('Vérifie les heures');return}var o={w:+val('ej'),s:val('es'),a:a,b:b},ep=val('ep');if(ep!=='')o.p=(wkPar(todayK())+(+ep))%2;E.edt.push(o);save();sSettings()},
 edtdel:function(d){E.edt.splice(+d.i,1);save();sSettings()},
 push:function(){ghPush(true)},pull:function(){ghPull(true).then(closeSheet)},
 wk:function(d){ui.wk=addD(ui.wk,+d.n);ui.sel=ui.wk;rer()},
 mo:function(d){var m=parse(ui.mo||todayK().slice(0,7)+'-01');m.setMonth(m.getMonth()+(+d.n));ui.mo=key(m);rer()},
 view:function(d){ui.view=d.v;if(d.v==='mois')ui.mo=ui.sel.slice(0,7)+'-01';else ui.wk=mondayOf(ui.sel);rer()},
 pick:function(d){ui.sel=d.d;rer()},dt:function(d){ui.dt=d.v;rer()},
 ascdone:function(d){var a0=ascend(),tk=a0&&(a0.tasks||[]).filter(function(y){return y.id===d.id})[0],x=tk&&ascToday(tk.date).filter(function(y){return y.id===d.id})[0];if(!x)return;if(!gh){toast('Connecte la sauvegarde pour cocher ici');return}
  var v=!x.dn;ascLocal(x.id,v);rer();
  ascSet(x.id,v).then(function(){rer();if(v)remAsk(x)}).catch(function(){ascLocal(x.id,!v);rer();toast('Pas pu cocher : vérifie ta connexion et réessaie')})},
 remgo:function(d){var s=val('rqs'),ch=val('rqc');if(!s||!ch){closeSheet();return}var t=todayK(),P=remPlan(t),c=chOf(s,ch);if(!c){closeSheet();return}
  c.last=t;if(!c.st)c.st='cours';var C=E.cours[s+'|'+ch]||(E.cours[s+'|'+ch]={html:'',fiche:[],docs:[]});(C.dates||(C.dates=[])).push(t);
  P.forEach(function(r,i){var dd=val('rqd'+i);E.rem.push({id:uid(),s:s,ch:ch,k:r.k,d:dd||r.d,m:r.m,min:r.min,from:t,done:''})});
  if(d.id){E.set.ascAsk=(E.set.ascAsk||[]).concat([d.id]).slice(-200)}save();closeSheet();rer();toast('Rappels programmés')},
 remno:function(d){if(d.id){E.set.ascAsk=(E.set.ascAsk||[]).concat([d.id]).slice(-200);save()}closeSheet()},
 pgfull:function(d){ui.full=ui.full===d.v?'':d.v;rer()},
 askclaude:function(d){var u=claudeUrl(d.s);if(!u)return;var c=chOf(d.s,d.id),t=(c?(d.s==='pc'?chCode(d.s,c)+' · ':'')+c.n:sub(d.s).n)+' : ';try{navigator.clipboard.writeText(t).then(function(){toast('Chapitre copié : colle-le au début de ta question')},function(){})}catch(e){}window.open(u,'_blank','noopener')},
 editrem:function(d){sRem(d.id)},editev:function(d){location.hash='#ajout/'+d.id},
 remsave:function(d){var r=remOf(d.id),m0=r.min,c0=r.c||'';r.m=val('rm');r.min=+val('rmin');if($('#rc')){r.c=val('rc');if(/^s\d/.test(r.c)&&r.c!==c0&&r.min===m0&&r.min<90)r.min=90;/* un sujet type bac : 1 h 30 proposé */}r.add=0;if(val('rd'))r.d=val('rd');save();closeSheet();rer()},
 remtmw:function(d){var r=remOf(d.id);r.d=addD(todayK(),1);r.add=0;save();closeSheet();rer();toast('Passé à demain')},
 remdel:function(d){E.rem=E.rem.filter(function(r){return r.id!==d.id});save();closeSheet();rer()},
 /* évaluation */
 dset:function(d){var D=ui.draft;if(d.k==='min')D.min=+d.v;else D[d.k]=d.v;if(d.k==='s')D.ch='';if(d.k==='d'||d.k==='min'||d.k==='s'){D.plan=proposePlan(D)}rer()},
 pday:function(d){var D=ui.draft,v=D.plan[d.d]||0;D.plan[d.d]=v>=90?0:v+30;D.min=Object.keys(D.plan).reduce(function(s,k){return s+D.plan[k]},0);rer()},
 saveev:function(){var D=ui.draft;if(!D.t){D.t=(D.ty==='À rendre'?'Devoir de ':D.ty==='DS'?'DS de ':D.ty==='Oral'?'Oral de ':'Évaluation de ')+sub(D.s).n.toLowerCase()}if(!D.d){toast('Choisis une date');return}
  var o=D.id?evOf(D.id):null;if(!o){o={id:uid(),pd:{}};E.ev.push(o)}if(!isDev(D))D.fmt=D.fmt||FMTDEF[D.ty];['ty','s','t','d','ch','min','plan','fmt'].forEach(function(k){o[k]=D[k]});o.pd=o.pd||{};Object.keys(o.pd).forEach(function(k){if(!o.plan[k])delete o.pd[k]});
  ui.draft=null;save();ui.sel=o.d;ui.wk=mondayOf(o.d);ui.dt=isDev(o)?'dev':'ev';location.hash='#semaine';toast(isDev(o)?'Devoir ajouté':'Évaluation ajoutée')},
 delev:function(){var id=ui.draft.id,de=evOf(id);if(de&&de.asc){E.set.ascNo=(E.set.ascNo||[]).concat([de.asc]).slice(-100)}E.ev=E.ev.filter(function(e){return e.id!==id});ui.draft=null;save();location.hash='#semaine';toast('Supprimé')},
 rendu:function(){var e=evOf(ui.draft.id);e.done=!e.done;ui.draft.done=e.done;save();if(e.done)celebrate({eyebrow:'Devoir rendu',big:'✓',title:e.t,conf:14});rer()},
 /* notes */
 note:function(d){sNote(d)},
 notesave:function(d){var v=num(val('nv')),on=num(val('no'))||20;if(v==null||v<0||v>on){toast('Note invalide');return}var g=d.id?E.notes.filter(function(x){return x.id===d.id})[0]:null;if(!g){g={id:uid()};E.notes.push(g)}g.s=val('ns');g.v=v;g.on=on;g.co=num(val('nc'))||1;g.d=val('nd')||todayK();g.cl=val('ncl');if(d.ev)g.ev=d.ev;save();closeSheet();rer();if(!d.id&&v/on*20>=E.set.obj)celebrate({eyebrow:'Nouvelle note',big:nf(v,v%1?1:0),title:sub(g.s).n,text:'Au-dessus de ton objectif de '+E.set.obj+'.',conf:24})},
 notedel:function(d){E.notes=E.notes.filter(function(g){return g.id!==d.id});save();closeSheet();rer()},
 sim:function(d){ui.sim[d.k]=d.v;rer()},
 /* chapitres */
 chsel:function(d){ui.chSel[d.s]=d.id;rer()},
 chedit:function(d){ui.chE={s:d.s,id:d.id||''};sChap(d.s,d.id)},
 chst:function(d){var c=chOf(ui.chE.s,ui.chE.id);c.st=d.v;save();sChap(ui.chE.s,ui.chE.id);rer()},
 chsave:function(d){var n=val('cn');if(!n){toast('Donne un titre');return}var c=d.id?chOf(d.s,d.id):null;if(!c){c={id:uid(),st:''};E.ch[d.s].push(c);ui.chSel[d.s]=c.id}c.n=n;c.sh=val('csh')||n.split(/\s+/).slice(0,2).join(' ').slice(0,14);save();closeSheet();rer()},
 chdel:function(d){E.ch[d.s]=E.ch[d.s].filter(function(c){return c.id!==d.id});E.rem=E.rem.filter(function(r){return !(r.s===d.s&&r.ch===d.id)});delete E.cours[d.s+'|'+d.id];save();closeSheet();rer()},
 course:function(d){sheet('<h2>J’ai eu cours</h2><div class="small mute">'+esc(chName(d.s,d.id))+'. La Découverte et les rappels R1 à R4 se placent à partir de ce jour.</div><label class="f">Jour du cours<input class="input" type="date" id="cd" value="'+todayK()+'" max="'+todayK()+'"></label><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="coursesave" data-s="'+d.s+'" data-id="'+d.id+'">Valider</button></div>')},
 coursesave:function(d){var dd=val('cd')||todayK();addCourse(d.s,d.id,dd);save();closeSheet();rer();toast('Découverte et rappels R1 à R4 placés')},
 revnow:function(d){sheet('<h2>Réviser maintenant</h2><div class="small mute">'+esc(chName(d.s,d.id))+'</div><label class="f">Méthode<select class="input" id="xm">'+opts(meths().map(function(m){return [m.id,m.n]}),'blanche')+'</select></label><label class="f">Durée<select class="input" id="xmin">'+opts(MINO.concat([[120,'2 h']]),15)+'</select></label><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="revgo" data-s="'+d.s+'" data-id="'+d.id+'">Lancer</button></div>')},
 revgo:function(d){closeSheet();location.hash='#seance/'+encodeURIComponent('x:'+d.s+':'+d.id+':'+val('xm')+':'+val('xmin'))},
 fadd:function(d){var v=val('fadd');if(!v)return;var C=E.cours[d.s+'|'+d.id]||(E.cours[d.s+'|'+d.id]={html:'',fiche:[],docs:[]});(C.fiche||(C.fiche=[])).push(v);save();rer()},
 fdel:function(d){E.cours[d.s+'|'+d.id].fiche.splice(+d.i,1);save();rer()},
 /* mon cours */
 fmt:function(d){var ed=$('#ed');if(!ed)return;ed.focus();
  if(d.v==='h3'||d.v==='h4')document.execCommand('formatBlock',false,d.v);else if(BLK[d.v])document.execCommand('insertHTML',false,BLK[d.v]());else if(d.v==='bold')document.execCommand('bold');else if(d.v==='ul')document.execCommand('insertUnorderedList');else if(d.v==='key')document.execCommand('formatBlock',false,'blockquote');
  else if(d.v==='mark'){var s=window.getSelection();if(s.rangeCount&&!s.isCollapsed){var m=document.createElement('mark');try{s.getRangeAt(0).surroundContents(m)}catch(e){document.execCommand('hiliteColor',false,'#F3E6C4')}}}
  else if(d.v==='photo'){var sel=window.getSelection(),rg=sel.rangeCount?sel.getRangeAt(0):null;readFile('image/*',function(f){shrink(f,function(u){var id='c'+uid();IMG[id]=u;imgSave();var im=document.createElement('img');im.setAttribute('data-img',id);im.src=u;im.alt='Photo du cours';if(rg&&ed.contains(rg.startContainer))rg.insertNode(im);else ed.appendChild(im);edSave()})});return}
  edSave()},
 selfiche:function(){var t=ui.selTxt||'';if(!t)return;var C=curCours();(C.fiche||(C.fiche=[])).push(t);save();hideSel();toast('Ajouté à ta fiche')},
 selcarte:function(){var t=ui.selTxt||'';hideSel();var r=R();ui.src=t;ui.cd=null;location.hash='#carte/'+r[1]+'/'+r[2]},
 dadd:function(d){var k=DOCK[d.k];sheet('<h2>Ajouter : '+k[2]+'</h2><label class="f">Nom<input class="input" id="dt" placeholder="Mon résumé du chapitre"></label><label class="f">Lien<input class="input" id="du" inputmode="url" placeholder="'+(d.k==='word'?'Lien OneDrive (Partager → Copier le lien)':d.k==='gdoc'?'Lien Google Docs':'Lien vers l’ENT ou une page')+'"></label><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="dsave" data-k="'+d.k+'">Ajouter</button></div>')},
 dsave:function(d){var u=val('du');if(!/^https?:\/\//.test(u)){toast('Colle un lien complet (https://…)');return}var C=curCours();(C.docs||(C.docs=[])).push({id:uid(),k:d.k,t:val('dt')||DOCK[d.k][2],url:u,at:todayK()});save();closeSheet();rer()},
 dfile:function(){readFile('application/pdf,image/*',function(f){var C=curCours(),id=uid(),isPdf=/pdf/.test(f.type);
  if(!gh){toast('Active d’abord la sauvegarde dans Ascend');return}
  if(f.size>20e6){toast('Fichier trop lourd (20 Mo max)');return}
  var go=function(bytes,ext,type){toast('Envoi du document…');ghFile(id,ext,bytes).then(function(){(C.docs||(C.docs=[])).push({id:id,k:isPdf?'pdf':'img',t:f.name.replace(/\.[^.]+$/,''),path:'data/ecole/docs/'+id+'.'+ext,type:type,at:todayK()});save();rer();toast('Document ajouté')}).catch(function(){toast('Envoi impossible')})};
  if(isPdf){f.arrayBuffer().then(function(b){go(new Uint8Array(b),'pdf','application/pdf')})}
  else shrink(f,function(u){var bin=atob(u.split(',')[1]),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);go(a,'jpg','image/jpeg')})})},
 dopen:function(d){var x=E.cours[d.s+'|'+d.id].docs[+d.i];if(x.url){if(x.k==='word'&&/^https:\/\//.test(x.url)&&/iPhone|iPad|Android/.test(navigator.userAgent))location.href='ms-word:ofe|u|'+x.url;else window.open(x.url,'_blank','noopener')}else ghOpen(x.path,x.type)},
 ddel:function(d){E.cours[d.s+'|'+d.id].docs.splice(+d.i,1);save();rer()},
 /* nouvelle carte */
 cset:function(d){ui.cd[d.k]=d.v;if(d.k==='txt')ui.cd.hid={};if(d.k==='ty')rer();else if(d.k==='txt')rer()},
 hide:function(d){ui.cd.hid[d.i]=!ui.cd.hid[d.i];rer()},
 schimg:function(){readFile('image/*',function(f){shrink(f,function(u){ui.cd.img=u;ui.cd.masks=[];rer()})})},
 mdel:function(d){ui.cd.masks.splice(+d.i,1);rer()},
 csave:function(d){var D=ui.cd,r=R(),c={id:uid(),s:r[1],ch:r[2],ty:D.ty,due:todayK(),reps:0};
  if(D.ty==='qcm'){c.q=(D.q||'').trim();c.a=(D.a||'').trim();c.w=(D.w||'').split('\n').map(function(x){return x.trim()}).filter(Boolean).slice(0,5);if(!c.q||!c.a||!c.w.length){toast('Écris la question, la bonne réponse et au moins une mauvaise');return}}
  else if(D.ty==='q'){c.q=D.q.trim();c.a=(D.a||ui.src||'').trim();if(!c.q||!c.a){toast('Écris la question et la réponse');return}}
  else if(D.ty==='trou'){c.q=(D.txt||'').trim();c.hid={};var w=c.q.split(/\s+/),hw=[];Object.keys(D.hid).forEach(function(k){if(D.hid[k]){c.hid[k]=1;hw.push(w[k])}});c.a=hw.join(', ');if(!hw.length){toast('Touche au moins un mot à cacher');return}}
  else{if(!D.img||!D.masks.length||D.masks.some(function(m){return !m.t.trim()})){toast('Place au moins une légende et écris-la');return}var id='k'+uid();IMG[id]=D.img;imgSave();c.img=id;c.masks=D.masks;c.q='Schéma';c.a=D.masks.map(function(m){return m.t}).join(', ')}
  E.cards.push(c);save();ui.cd=null;if(d.more){ui.src='';rer();toast('Carte créée')}else{location.hash='#m/'+r[1]+'/'+r[2];toast('Carte créée')}},
 /* réviser */
 ivedit:function(){sheet('<h2>Rythme des rappels</h2><div class="small mute">En jours après le cours (0 = le soir même). Et la méthode proposée par défaut.</div>'+KINDS.map(function(k,i){return '<div class="fgrid"><label class="f">'+(k==='D'?'Découverte':k)+'<input class="input" inputmode="numeric" id="iv'+i+'" value="'+E.set.iv[i]+'"></label><label class="f">Méthode<select class="input" id="im'+i+'">'+opts(meths().map(function(m){return [m.id,m.n]}),E.set.rm[i])+'</select></label><label class="f">Durée<select class="input" id="in'+i+'">'+opts(MINO,E.set.rmin[i])+'</select></label></div>'}).join('')+'<div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="ivsave">Enregistrer</button></div>')},
 ivsave:function(){[0,1,2,3,4].forEach(function(i){var v=parseInt(val('iv'+i),10);if(v>=0)E.set.iv[i]=v;E.set.rm[i]=val('im'+i);E.set.rmin[i]=+val('in'+i)});save();closeSheet();rer();toast('Valable pour les prochains cours')},
 maddm:function(){sheet('<h2>Ma méthode</h2><label class="f">Nom<input class="input" id="mn" placeholder="Quiz avec un ami"></label><label class="f">Comment tu fais<textarea class="input" id="md" rows="3"></textarea></label><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="msave">Ajouter</button></div>')},
 msave:function(){var n=val('mn');if(!n)return;E.meth.push({id:'m'+uid(),n:n,d:val('md'),own:1,st:[[n,val('md')||'',1]]});save();closeSheet();rer()},
 mdelm:function(d){E.meth=E.meth.filter(function(m){return m.id!==d.id});save();sSettings()},
 /* séance */
 ttoggle:function(){if(RUN.left<=0)return;RUN.run=!RUN.run;RUN.at=Date.now();runSave();rer()},
 trestart:function(){RUN.left=RUN.tot;RUN.run=true;RUN.at=Date.now();runSave();rer()},
 tadd:function(){RUN.left+=300;RUN.tot+=300;RUN.run=true;RUN.at=Date.now();runSave();var b=blockById(RUN.id);if(b.kind==='rem')b.ref.add=(b.ref.add||0)+5;else if(b.kind==='ev')E.add[RUN.id]=(E.add[RUN.id]||0)+5;save();rer()},
 tstep:function(d){var b=blockById(RUN.id),st=stepsOf(b),i=+d.i;ui.miss=val('miss');RUN.i=i;RUN.tot=RUN.left=st[i][2]*60;RUN.run=true;RUN.at=Date.now();runSave();rer()},
 rate:function(d){ui.sc=+d.v;ui.miss=val('miss');rer()},
 fin:function(){var b=blockById(RUN&&RUN.id||R()[1]);if(!b)return;var t=todayK(),sc=ui.sc||3,miss=val('miss'),real=RUN&&RUN.id===b.id?Math.max(1,Math.round((RUN.el||0)/60)):b.min;
  if(b.kind==='rem'){b.ref.done=t;b.ref.real=real;if(miss)b.ref.miss=miss;rateRem(b.ref,sc)}
  else if(b.kind==='ev'){b.ref.pd=b.ref.pd||{};b.ref.pd[b.d]=true;if(sc<=2&&b.ch){var c=chOf(b.s,b.ch);if(c&&!c.stm)c.st='revoir'}}
  else if(sc<=2){var c2=chOf(b.s,b.ch);if(c2&&!c2.stm)c2.st='revoir';E.rem.push({id:uid(),s:b.s,ch:b.ch,k:'R+',d:addD(t,2),m:'blanche',min:15,from:t,done:''})}
  E.log.push({d:t,at:Date.now(),s:b.s,ch:b.ch||'',k:b.l,kind:b.kind,m:b.m||'',real:real,sc:sc,miss:miss});
  if(miss&&b.ch){var C=E.cours[b.s+'|'+b.ch]||(E.cours[b.s+'|'+b.ch]={html:'',fiche:[],docs:[]});(C.fiche||(C.fiche=[])).push(miss)}
  RUN=null;try{localStorage.removeItem('ecole-run')}catch(e){}ui.miss='';ui.sc=0;save();
  var p=soir(t),all=p.work.length&&!p.cur;celebrate({eyebrow:'Séance terminée · '+dur(real),big:'✓',title:b.t,text:p.cur?'Ensuite : '+p.cur.t+' à '+thm(p.cur.a)+'.':all&&E.set.recomp?'Soirée finie. Récompense : '+E.set.recomp+'.':'Ta soirée de travail est finie.',conf:p.cur?14:40});
  location.hash=all?'#bilan':'#jour'},
 /* cartes */
 creveal:function(){var t=$('#cans');ui.cs.typed=t?t.value.trim():'';ui.cs.show=true;rer()},
 cgrade:function(d){var Q=ui.cs,g=+d.g,id=Q.queue[Q.pos],c=E.cards.filter(function(x){return x.id===id})[0];
  if(!Q.missed[id]){cardGrade(c,g);E.cr[todayK()]=(E.cr[todayK()]||0)+1;if(g===1)Q.missed[id]=1;else Q.ok++}
  if(g===1)Q.queue.push(id);Q.pos++;Q.show=false;Q.typed='';save();rer();
  if(Q.pos>=Q.queue.length&&fxMode()!=='none')celebrate({eyebrow:'Cartes',big:Q.ok+'/'+Q.queue.filter(function(x,i,a){return a.indexOf(x)===i}).length,title:'Séance de cartes finie',conf:20})},
 csrestart:function(){ui.cs=null;rer()},
 /* cahier */
 toc:function(d){var e=document.querySelectorAll('#ed h3,#ed h4')[+d.i];if(e)e.scrollIntoView({behavior:'smooth',block:'center'})},
 tpl:function(){var C=curCours();if(!C)return;C.html=TPL;C.mod=Date.now();save();rer()},
 print:function(){edSave();window.print()},
 revmode:function(){if(!ui.rev)edSave();ui.rev=!ui.rev;rer();if(ui.rev)toast('Récite chaque partie, puis touche-la pour vérifier')},
 /* objectifs */
 /* La Cervelle : boucle du soir */
 prio:function(d){var y=E.bilan[addD(todayK(),-1)];if(!y)return;y.pd=y.pd||{};y.pd[d.i]=!y.pd[d.i];save();rer()},
 seen:function(d){var ch=val('cs_'+d.s),t=todayK();if(!ch)return;E.seen[t+'|'+d.s]=ch;addCourse(d.s,ch,t);save();rer();toast('Découverte ce soir, puis R1 à R4')},
 cphoto:function(d){var t=todayK(),ch=E.seen[t+'|'+d.s];if(!ch)return;readFile('image/*',function(f){shrink(f,function(u){var id='c'+uid();IMG[id]=u;imgSave();var C=E.cours[d.s+'|'+ch]||(E.cours[d.s+'|'+ch]={html:'',fiche:[],docs:[]});C.html=(C.html||'')+'<img data-img="'+id+'">';save();toast('Photo ajoutée à ton cours')})})},
 light:function(){var n=lighten(todayK());save();rer();toast(n?n+' rappel'+(n>1?'s passés':' passé')+' à demain':'Rien à alléger')},
 bilanok:function(){var t=todayK(),B=E.bilan[t]||(E.bilan[t]={});B.ok=1;B.prio=[0,1,2].map(function(i){return val('pr'+i)});save();celebrate({eyebrow:'Point du soir',big:'✓',title:'Demain est prêt',text:B.prio.filter(Boolean)[0]?'Priorité 1 : '+B.prio.filter(Boolean)[0]:'',conf:16});location.hash='#jour'},
 envok:function(){E.envD=todayK();save();if(RUN){RUN.run=true;RUN.at=Date.now();runSave()}rer()},
 dist:function(){sheet('<h2>Qu’est-ce qui t’a distrait ?</h2><div class="small mute">Juste pour le repérer. Puis reviens à ta séance.</div><div class="chips">'+['Téléphone','Pensées','Bruit','Fatigue','Faim','Autre'].map(function(x){return '<button class="chip" data-a="distk" data-v="'+x+'">'+x+'</button>'}).join('')+'</div><div class="acts"><button class="btn" data-a="close">Annuler</button></div>')},
 distk:function(d){var b=RUN&&blockById(RUN.id);E.dist.push({d:todayK(),k:d.v,s:b?b.s:'',at:Date.now()});if(E.dist.length>600)E.dist=E.dist.slice(-500);save();closeSheet();toast('Noté. On reprend.')},
 qpick:function(d){ui.cs.pick=+d.i;ui.cs.show=true;rer()},
 fcards:function(d){var C=E.cours[d.s+'|'+d.id];if(!C)return;var n=0;(C.fiche||[]).forEach(function(f){var m=/^(.{2,120}?)\s*(?::| = | – | - |→)\s*(.+)$/.exec(f);if(!m)return;var q=m[1].trim();if(E.cards.some(function(c){return c.s===d.s&&c.ch===d.id&&c.q===q}))return;E.cards.push({id:uid(),s:d.s,ch:d.id,ty:'q',q:q,a:m[2].trim(),due:todayK(),reps:0});n++});save();rer();toast(n?n+' carte'+(n>1?'s créées':' créée'):'Écris tes idées sous la forme « mot : définition »')},
 dstar:function(d){var C=E.cours[d.s+'|'+d.id],x=C.docs[+d.i];C.main=C.main===x.id?'':x.id;save();rer()},
 goals:function(){sheet('<h2>Objectif de la semaine</h2><div class="small mute">Temps de travail visé, Découverte et rappels compris.</div><label class="f">Heures par semaine<select class="input" id="gw">'+opts([[300,'5 h'],[420,'7 h'],[600,'10 h'],[720,'12 h'],[900,'15 h']],E.goal.wk||600)+'</select></label><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="goalsave">Enregistrer</button></div>')},
 goalsave:function(){E.goal.wk=+val('gw');save();closeSheet();rer()},
 qual:function(d){var v=(E.qual[d.v]||{}).v||0;sheet('<h2>'+esc(d.v)+'</h2><div class="small mute">Où tu en es ce mois-ci, de 1 à 5.</div><div class="rate" style="grid-template-columns:repeat(5,minmax(0,1fr))">'+[1,2,3,4,5].map(function(n){return '<button data-a="qualset" data-k="'+esc(d.v)+'" data-v="'+n+'" aria-pressed="'+(n===v)+'"><b>'+n+'</b></button>'}).join('')+'</div>')},
 qualset:function(d){E.qual[d.k]={v:+d.v,d:todayK()};save();closeSheet();rer()},
 ics:function(){readFile('.ics,text/calendar',function(f){f.text().then(function(t){var r=icsImport(t);save();sSettings();toast(r[0]?r[0]+' cours importés'+(r[1]?' ('+r[1]+' non reconnus)':''):'Aucun cours reconnu')})})},
 csv:function(){var q=function(x){x=String(x==null?'':x);return /[;"\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x},L=['Type;Date;Matière;Chapitre;Détail;Durée (min);Note'];
  E.notes.slice().sort(function(a,b){return a.d<b.d?-1:1}).forEach(function(g){L.push(['Note',g.d,sub(g.s).n,'','sur '+(g.on||20)+', coef. '+(g.co||1),'',nf(g.v)].map(q).join(';'))});
  E.log.forEach(function(l){L.push(['Séance',l.d,sub(l.s).n,chName(l.s,l.ch),l.k+(l.m?' · '+meth(l.m).n:''),l.real||'',l.sc?l.sc+'/5':''].map(q).join(';'))});
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\n')],{type:'text/csv'}));a.download='ecole-'+todayK()+'.csv';document.body.appendChild(a);a.click();a.remove()},
 fr:function(){sheet('<h2>Note de français (1re)</h2><div class="small mute">Moyenne de l’écrit et de l’oral du bac de français. Elle compte pour 10 % du bac.</div><input class="input" inputmode="decimal" id="fr" value="'+esc(E.obj.fr)+'"><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="frsave">Enregistrer</button></div>')},
 frsave:function(){E.obj.fr=val('fr');save();closeSheet();rer()},
 voeux:function(){var O=E.obj;sheet('<h2>Vœux Parcoursup</h2>'+(O.voeux.length?O.voeux.map(function(v,i){return '<div class="row" style="align-items:center;min-height:44px"><span>'+(i+1)+'. '+esc(v)+'</span><button class="x" data-a="vdel" data-i="'+i+'" aria-label="Retirer" style="border:0;background:none;color:var(--mute);min-width:40px;min-height:40px">×</button></div>'}).join(''):'<div class="small mute">Jusqu’à 10 vœux.</div>')+'<div style="display:flex;gap:8px"><input class="input" id="vv" placeholder="PASS, LAS bio…" style="flex:1"><button class="btn" data-a="vadd">Ajouter</button></div><label class="f">Projets motivés écrits<select class="input" id="vp">'+opts([[0,'0 / 3'],[1,'1 / 3'],[2,'2 / 3'],[3,'3 / 3']],O.proj||0)+'</select></label><div class="acts"><button class="btn primary" data-a="vsave">Fermer</button></div>')},
 vadd:function(){var v=val('vv');if(!v||E.obj.voeux.length>=10)return;E.obj.voeux.push(v);E.obj.proj=+val('vp');save();A.voeux();rer()},
 vdel:function(d){E.obj.voeux.splice(+d.i,1);save();A.voeux();rer()},
 vsave:function(){E.obj.proj=+val('vp');save();closeSheet();rer()},
 go:function(){var g=E.obj.go;sheet('<h2>Grand oral</h2><div class="small mute">Deux questions, liées à tes spécialités.</div><label class="f">Question 1<textarea class="input" id="g0" rows="2">'+esc(g[0]||'')+'</textarea></label><label class="f">Question 2<textarea class="input" id="g1" rows="2">'+esc(g[1]||'')+'</textarea></label><div class="acts"><button class="btn" data-a="close">Annuler</button><button class="btn primary" data-a="gosave">Enregistrer</button></div>')},
 gosave:function(){E.obj.go=[val('g0'),val('g1')];save();closeSheet();rer()},
};
function hideSel(){var b=$('#selbar');if(b)b.remove()}
document.addEventListener('click',function(ev){
 var el=ev.target.closest&&ev.target.closest('[data-a]');
 if(!el){if(ev.target===$('#modal'))closeSheet();return}
 var a=el.getAttribute('data-a');if(!A[a])return;ev.preventDefault();A[a](el.dataset,el);
 if(fxMode()!=='none'&&/^(cok|rate|chsel|pday|hide|prio|qpick)$/.test(a)){var q=document.querySelector('[data-a="'+a+'"]'+(el.dataset.v?'[data-v="'+el.dataset.v+'"]':'')+(el.dataset.d?'[data-d="'+el.dataset.d+'"]':'')+(el.dataset.id?'[data-id="'+el.dataset.id+'"]':'')+(el.dataset.i?'[data-i="'+el.dataset.i+'"]':''));if(q)q.classList.add('pop')}
});
document.addEventListener('click',function(ev){var ed=ev.target.closest&&ev.target.closest('#ed.rev');if(!ed)return;var b=ev.target.closest('#ed.rev > *');if(b)b.classList.toggle('shown')});
document.addEventListener('mousedown',function(ev){if(ev.target.closest&&ev.target.closest('.tools'))ev.preventDefault()});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!$('#modal').hidden)closeSheet();if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches&&ev.target.matches('.tl[data-a]')){ev.preventDefault();ev.target.click()}});
document.addEventListener('change',function(ev){var k=ev.target;if(k.matches&&k.matches('[data-pk]')){pgCheck(k);return}if(k.matches&&k.matches('[data-fbk]')){fbTick(k);return}
 var el=ev.target.closest('[data-c]');if(!el)return;var c=el.getAttribute('data-c');
 if(c==='dset'){if(el.dataset.k==='t')ui.draft.t=el.value;else A.dset({k:el.dataset.k,v:el.value})}else if(c==='sim')A.sim({k:el.dataset.k,v:el.value});else if(c==='cset'){ui.cd[el.dataset.k]=el.value;if(el.dataset.k==='txt'){ui.cd.hid={};rer()}}else if(c==='mask'){ui.cd.masks[+el.dataset.i].t=el.value}});
document.addEventListener('input',function(ev){var el=ev.target;if(el.id==='q'){ui.q=el.value;var rs=$('#res');if(rs)rs.innerHTML=searchRes(ui.q);return}if(el.id==='ed'){clearTimeout(edT);var s=$('#saved');if(s)s.textContent='…';edT=setTimeout(edSave,700)}else if(el.matches('[data-c=cset]'))ui.cd[el.dataset.k]=el.value;else if(el.matches('[data-c=mask]'))ui.cd.masks[+el.dataset.i].t=el.value;else if(el.matches('[data-c=dset]')&&el.dataset.k==='t')ui.draft.t=el.value;else if(el.id==='miss')ui.miss=el.value;else if(el.id==='fbt'&&ui.fb){ui.fb.txt=el.value;fbSave()}});
document.addEventListener('click',function(ev){var s=ev.target.closest&&ev.target.closest('#sch');if(!s||!ui.cd)return;var r=s.getBoundingClientRect();ui.cd.masks.push({x:Math.round((ev.clientX-r.left)/r.width*1000)/10,y:Math.round((ev.clientY-r.top)/r.height*1000)/10,t:''});rer();setTimeout(function(){var i=document.querySelectorAll('[data-c=mask]');if(i.length)i[i.length-1].focus()},50)});
document.addEventListener('selectionchange',function(){var ed=$('#ed');if(!ed)return hideSel();var s=window.getSelection();if(!s.rangeCount||s.isCollapsed||!ed.contains(s.anchorNode)||!String(s).trim()){clearTimeout(ui.hsT);ui.hsT=setTimeout(hideSel,400);return}clearTimeout(ui.hsT);ui.selTxt=String(s).trim();if($('#selbar'))return;var b=document.createElement('div');b.id='selbar';b.className='selbar';b.innerHTML='<button class="btn sm light" data-a="selfiche">Ajouter à ma fiche</button><button class="btn sm light" data-a="selcarte">Créer une carte</button>';b.addEventListener('mousedown',function(e){e.preventDefault()});document.body.appendChild(b)});
window.addEventListener('pagehide',function(){if($('#ed'))edSave()});
setInterval(function(){if($('#modal').hidden&&R()[0]==='jour'&&!document.hidden)rer()},60000);

/* ---------- démarrage ---------- */
E=loadE();prevR=location.hash.slice(1);
if(E.soir&&E.soir.d!==todayK()){E.soir=soirSnap();try{localStorage.setItem(LSE,JSON.stringify(E))}catch(e){}}
render();
if(pgApply())save();
if(gh)ghPull(false).then(pgSync);
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)window.addEventListener('load',function(){navigator.serviceWorker.register('../sw.js',{scope:'../',updateViaCache:'none'}).catch(function(){})});

/* une case « point clé » cochée : on garde l'ouverture des sections, on met juste à jour les compteurs */
function pgCheck(k){
 var r=R(),p=pageOf(r[1],r[2]);if(!p)return;var G=E.pg[p.id],q=k.dataset.pk,a=G.ck[q]||(G.ck[q]=[]),i=+k.dataset.i,at=a.indexOf(i);
 if(k.checked&&at<0)a.push(i);if(!k.checked&&at>=0)a.splice(at,1);if(!a.length)delete G.ck[q];save();
 var Q=null;p.eval.forEach(function(se){se.q.forEach(function(x){if(x.id===q)Q=x})});if(!Q)return;
 var tot=Q.ck.filter(function(x){return !x.g}).length,n=(G.ck[q]||[]).length,c=document.querySelector('[data-cnt="'+q+'"]'),st=document.querySelector('[data-st="'+q+'"]');
 if(c)c.textContent=n+' / '+tot;
}
