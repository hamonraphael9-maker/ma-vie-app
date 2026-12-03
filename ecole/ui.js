/* Appli école : écrans et actions. */
'use strict';
var ui={tab:'jour',dir:'',sel:null,wk:null,view:'sem',dt:'rap',mo:null,draft:null,chSel:{},cs:null,cd:null,src:'',sim:{v:'',e:''}};
var IC={
 search:'<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
 home:'<path d="M4 11l8-7 8 7v9H4z"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',book:'<path d="M5 4h9a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h9"/>',
 cards:'<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 012 2v11"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',play:'<path d="M8 5l11 7-11 7z"/>',next:'<path d="M9 5l7 7-7 7"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',star:'<path d="M12 4l2.4 5 5.6.8-4 3.9.9 5.5L12 16.6 7.1 19.2 8 13.7 4 9.8 9.6 9z"/>'
};
var ico=function(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'};
var TABS=[['jour','Aujourd’hui','home'],['semaine','Semaine','cal'],['matieres','Matières','book'],['reviser','Réviser','cards'],['objectifs','Objectifs','flag']];
var PARENT={bilan:'jour',cahier:'matieres',recherche:'matieres',ajout:'semaine',m:'matieres',cours:'matieres',carte:'matieres',seance:'reviser',cartes:'reviser'};
var cap=function(s){return s.charAt(0).toUpperCase()+s.slice(1)};
var R=function(){return (location.hash||'#jour').slice(1).split('/').map(decodeURIComponent)};
var hdr=function(title,subt,right,back){return '<div class="top">'+(back?'<a class="iconbtn" href="#'+back+'" aria-label="Retour">'+ico('back')+'</a>':'')+'<div class="tt"><h1>'+esc(title)+'</h1>'+(subt?'<div class="sub">'+subt+'</div>':'')+'</div>'+(right||'')+'</div>'};
var gearBtn='<button class="iconbtn" data-a="settings" aria-label="Réglages">'+ico('gear')+'<span class="sdot" id="sdot" hidden></span></button>';
var badge=function(k,s,sm){return '<span class="rbadge'+(sm?' sm':'')+'" style="background:'+(k==='Veille'||k==='Prépa'?'var(--night)':k==='Devoir'?'#B8871C':sub(s).c)+'">'+esc(k==='Veille'?'Vei':k==='Prépa'?'Pré':k==='Devoir'?'Dev':k)+'</span>'};
var subTag=function(s){var o=sub(s);return '<span class="tag" style="background:'+o.s+';color:#2B2A26">'+esc(o.n)+'</span>'};

/* ---------- Aujourd'hui ---------- */
function nowMin(){var n=new Date();return n.getHours()*60+n.getMinutes()}
function vJour(){
 var t=todayK(),p=soir(t),h=hdr('Aujourd’hui',cap(dLong(t)),gearBtn),y=E.bilan[addD(t,-1)],sk=streak();
 var fresh=!E.edt.length&&!E.rem.length&&!E.ev.length;
 if(fresh)h+='<section class="card"><h2 class="h2">Pour démarrer</h2><div class="steps"><button class="stp" data-a="settings" style="border:0;text-align:left;font:inherit"><span class="n">1</span><div><b>Ton emploi du temps</b><div class="small mute">À la main ou importé depuis l’ENT (.ics)</div></div></button><a class="stp" href="#matieres" style="text-decoration:none"><span class="n">2</span><div><b>Tes chapitres</b><div class="small mute">Chaque soir, tu coches ici les cours vus : la Découverte et les rappels se placent seuls</div></div></a><a class="stp" href="#ajout" style="text-decoration:none"><span class="n">3</span><div><b>Ta prochaine évaluation</b><div class="small mute">L’appli répartit tes révisions avant</div></div></a></div></section>';
 /* les 3 priorités décidées hier soir */
 if(y&&y.prio&&y.prio.some(Boolean)){y.pd=y.pd||{};h+='<section class="card"><div class="row"><h2 class="h2">Tes 3 priorités</h2><span class="small mute">décidées hier soir</span></div>'+y.prio.map(function(x,i){return x?'<button class="item'+(y.pd[i]?' done':'')+'" data-a="prio" data-i="'+i+'" style="border:0;background:var(--inset);text-align:left;font:inherit;color:inherit;min-height:48px"><span class="rbadge sm" style="background:'+(y.pd[i]?'var(--sage)':'var(--track)')+';color:'+(y.pd[i]?'#fff':'var(--ink)')+'">'+(y.pd[i]?'✓':i+1)+'</span><span class="b t">'+esc(x)+'</span></button>':''}).join('')+'</section>'}
 /* les cours du jour à cocher */
 var ed=edtOn(t),seen={};
 if(ed.length&&nowMin()>=tmin(ed[0].a)){var rows='',uniq=[];ed.forEach(function(c){if(uniq.indexOf(c.s)<0)uniq.push(c.s)});
  uniq.forEach(function(s){var k=t+'|'+s,v=E.seen[k],o=sub(s),chs=E.ch[s]||[];
   rows+='<div class="item" style="background:'+o.s+'33;padding:8px"><span class="rbadge sm" style="background:'+o.c+'">'+esc(o.ab.slice(0,4))+'</span><span class="b">'+(v?'<span class="t" style="display:block">'+esc(chName(s,v))+'</span><span class="s">Découverte ce soir, puis R1 à R4</span>':(chs.length?'<select class="input" id="cs_'+s+'" aria-label="Chapitre vu en '+esc(o.n)+'" style="min-height:40px">'+chs.map(function(c,i){return '<option value="'+c.id+'"'+(c===(chs.filter(function(x){return !C0(s,x.id)})[0])?' selected':'')+'>'+(i+1)+' · '+esc(c.sh||c.n)+'</option>'}).join('')+'</select>':'<span class="s">Ajoute d’abord les chapitres dans Matières</span>'))+'</span>'+(v?'<button class="iconbtn" style="width:40px;height:40px" data-a="cphoto" data-s="'+s+'" aria-label="Photo du tableau">'+ico('img')+'</button>':(chs.length?'<button class="btn sm primary" data-a="seen" data-s="'+s+'">Vu</button>':''))+'</div>'});
  h+='<section class="card"><div class="row"><h2 class="h2">Cours d’aujourd’hui</h2><span class="small mute">coche le chapitre vu</span></div>'+rows+'</section>'}
 /* Ce soir */
 if(p.work.length){
  var BL=p.blocks.filter(function(b){return !(b.fx&&b.a>=p.end)});
  var bars='',ticks=[],tot=BL.reduce(function(s,b){return s+(b.b-b.a)},0);
  BL.forEach(function(b){var w=b.b-b.a,cur=p.cur&&b===p.cur,lab=b.fx||b.pause?b.l:(b.kind==='rem'?b.l+' '+sub(b.s).ab:(b.l==='Devoir'?'':b.l+' ')+sub(b.s).ab);
   bars+='<div class="'+(b.fx||b.pause?'fx':'')+(cur?' cur':'')+(b.dn?' dn':'')+'" style="flex:'+w+';background:'+(b.fx||b.pause?'':sub(b.s).c+';color:#fff')+'" title="'+esc(thm(b.a)+' '+lab)+'">'+(w/tot>.09?esc(lab):'')+'</div>';ticks.push(thm(b.a))});
  ticks.push(thm(BL[BL.length-1].b));if(ticks.length>6)ticks=[ticks[0],ticks[Math.floor(ticks.length/3)],ticks[Math.floor(2*ticks.length/3)],ticks[ticks.length-1]];
  h+='<section class="night"><div class="row"><span class="lbl">Ce soir'+(sk>1?' · série '+sk+' j':'')+'</span><span class="small mute">'+dur(p.tot)+' · fin '+thm(p.end).replace(':',' h ')+'</span></div><div class="bars">'+bars+'</div><div class="ticks">'+ticks.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>';
  h+=p.cur?'<div style="display:flex;gap:12px;align-items:center"><div style="flex:1;min-width:0"><div class="small mute">'+(nowMin()>=p.cur.a?'Maintenant':'À '+thm(p.cur.a))+' · '+esc(MISSION[p.cur.l]||'')+'</div><div class="big">'+esc(p.cur.t)+'</div><div class="small mute">'+esc(sub(p.cur.s).n)+(p.cur.m?' · '+esc(meth(p.cur.m).n):'')+' · '+dur(p.cur.min)+'</div></div><a class="play" href="#seance/'+encodeURIComponent(p.cur.id)+'" aria-label="Lancer la séance">'+ico('play')+'</a></div>':'<div class="big">Soirée terminée. Bien joué.</div>';
  var warn=[];if(p.tired)warn.push('Tu as peu dormi cette nuit.');if(p.cap)warn.push('Plus de '+dur(E.set.cap)+' de travail : au-delà, ça rapporte peu.');if(p.over)warn.push('Ta soirée finit après '+E.set.fin.replace(':',' h ')+'.');if(p.dec>.4&&p.dec<1)warn.push('La découverte dépasse 40 % de ta soirée : garde du temps pour les rappels.');
  if(warn.length&&p.cur)h+='<div class="small" style="color:#F3C5AD">'+warn.join(' ')+'</div>'+(p.tired||p.cap||p.over?'<button class="btn light sm" data-a="light" style="align-self:flex-start">Alléger : passer R3, R4 à demain</button>':'');
  h+='</section>';
 }else if(!fresh)h+='<section class="night"><span class="lbl">Ce soir'+(sk>1?' · série '+sk+' j':'')+'</span><div class="big">Rien à réviser ce soir.</div></section>';
 if(p.work.length&&(!p.cur||nowMin()>=tmin(E.set.fin)))h+=E.bilan[t]&&E.bilan[t].ok?'<a class="card" href="#bilan"><div class="row"><h2 class="h2">Point du soir fait</h2><span class="small mute">demain : '+esc((E.bilan[t].prio||[]).filter(Boolean)[0]||'')+'</span></div></a>':'<a class="btn primary" href="#bilan" style="min-height:52px">Faire le point du soir (2 min)</a>';
 /* Prêt pour… */
 var nx=E.ev.filter(function(e){return e.d>=t&&!isDev(e)}).sort(function(a,b){return a.d<b.d?-1:1}).slice(0,3);
 if(nx.length)h+='<div style="display:flex;flex-direction:column;gap:8px"><div class="row"><h2 class="h2">Prêt pour…</h2><span class="small mute">révisions faites</span></div><div class="rings">'+nx.map(function(e){var o=sub(e.s);return '<a class="ringc" href="#semaine/'+e.d+'/ev">'+ring(prepPct(e),58,o.c,o.s)+'<b>'+esc(e.ty==='DS'?'DS '+o.ab:e.ty==='Oral'?'Oral '+o.ab:'Éval. '+o.ab)+'</b><span class="xs mute">'+esc(dRel(e.d))+'</span></a>'}).join('')+'</div></div>';
 h+=capJuin();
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

function capJuin(){
 var t=todayK(),end='2027-07-03';if(t>end)return '';
 var a=t.slice(0,8)+'01',span=diffD(a,end),x=function(k){return Math.max(0,Math.min(100,diffD(a,k)/span*100))};
 var m='',d=parse(a);while(key(d)<'2027-07-01'){var k=key(d);m+='<div class="xs mute" style="position:absolute;top:50px;left:'+x(k)+'%">'+MC[d.getMonth()]+'</div>';d.setMonth(d.getMonth()+1)}
 var v1=t<'2027-01-18'?['2027-01-18','vœux Parcoursup']:t<='2027-03-11'?['2027-03-11','fin des vœux']:t<'2027-06-01'?['2027-06-01','réponses Parcoursup']:null;
 var b1=t<'2027-06-14'?['2027-06-14','philo, puis le bac']:t<'2027-06-21'?['2027-06-21','grand oral']:null;
 var j=function(v,c){return v?'<div><div style="font:600 22px var(--disp)">J-'+diffD(t,v[0])+'</div><div class="legend"><span><i style="background:'+c+'"></i>'+v[1]+'</span></div></div>':''};
 return '<a class="card" href="#objectifs"><h2 class="h2">Cap sur juin</h2><div style="position:relative;height:72px"><div style="position:absolute;left:0;right:0;top:30px;height:10px;border-radius:99px;background:var(--track)"></div><div style="position:absolute;left:'+x('2027-01-18')+'%;width:'+(x('2027-03-11')-x('2027-01-18'))+'%;top:30px;height:10px;border-radius:99px;background:#D9A93B"></div><div style="position:absolute;left:'+x('2027-06-14')+'%;width:'+(x('2027-07-02')-x('2027-06-14'))+'%;top:30px;height:10px;border-radius:99px;background:#2E4372"></div><div style="position:absolute;left:calc('+x(t)+'% - 2px);top:22px;width:4px;height:26px;border-radius:2px;background:var(--terra)"></div><div class="xs" style="position:absolute;top:0;left:'+Math.min(x(t),75)+'%;font-weight:700;color:var(--terra)">Aujourd’hui</div>'+m+'</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">'+j(v1,'#D9A93B')+j(b1,'#2E4372')+'</div></a>';
}

/* ---------- Semaine ---------- */
function dayItems(d){
 var R1=[],DV=[],EV=[];
 E.rem.filter(function(r){return r.d===d||r.done===d||(d===todayK()&&!r.done&&r.d<d)}).forEach(function(r){if(r.done&&r.done!==d)return;R1.push({k:r.k,s:r.s,t:chOf(r.s,r.ch)?chName(r.s,r.ch):sub(r.s).n,sub:meth(r.m).n+' · '+dur(r.min),note:r.done?'fait':r.d<todayK()?'en retard':'',a:'editrem',id:r.id,dn:!!r.done})});
 E.ev.forEach(function(e){
  if(e.plan&&e.plan[d]){var v=addD(e.d,-1)===d,o={k:isDev(e)?'Devoir':v?'Veille':'Prépa',s:e.s,t:(isDev(e)?'':v?'Avant : ':'Préparation : ')+e.t,sub:(isDev(e)?'À rendre '+dRel(e.d)+' · ':'')+dur(e.plan[d]),note:e.pd&&e.pd[d]?'fait':'',a:'editev',id:e.id,dn:!!(e.pd&&e.pd[d])};(isDev(e)?DV:R1).push(o)}
  if(e.d===d){if(isDev(e))DV.push({k:'Devoir',s:e.s,t:e.t,sub:'À rendre',note:e.done?'rendu':'',a:'editev',id:e.id,dn:!!e.done});else EV.push({k:'Éval.',s:e.s,t:e.t,sub:(e.ty)+(e.ch&&chOf(e.s,e.ch)?' · '+chName(e.s,e.ch):'')+' · prête à '+Math.round(prepPct(e)*100)+' %',note:'',a:'editev',id:e.id,ev:1})}
 });
 return {rap:R1,dev:DV,ev:EV};
}
function vSemaine(){
 var t=todayK(),r=R();if(r[1]){ui.sel=r[1];ui.wk=mondayOf(r[1]);if(r[2])ui.dt=r[2];history.replaceState(null,'','#semaine')}
 ui.sel=ui.sel||t;ui.wk=ui.wk||mondayOf(t);
 var h=hdr('Semaine','Cours, rappels, devoirs et évaluations','<a class="iconbtn acc" href="#ajout" aria-label="Ajouter un devoir ou une évaluation">'+ico('plus')+'</a>');
 var mo=ui.mo||t.slice(0,7)+'-01',cal;
 if(ui.view==='sem'){
  var days=[0,1,2,3,4].map(function(i){return addD(ui.wk,i)}),H0=8,H1=21,PX=26,hh=(H1-H0)*PX;
  var we=parse(days[4]),wa=parse(days[0]),title=wa.getDate()+(wa.getMonth()!==we.getMonth()?' '+MC[wa.getMonth()]:'')+' – '+we.getDate()+' '+MOIS[we.getMonth()];
  cal='<div class="row"><h2 class="h2">'+title+'</h2><span style="display:flex;gap:6px"><button class="iconbtn" style="width:36px;height:36px" data-a="wk" data-n="-7" aria-label="Semaine précédente"><svg class="i" viewBox="0 0 24 24">'+IC.back+'</svg></button> <button class="iconbtn" style="width:36px;height:36px" data-a="wk" data-n="7" aria-label="Semaine suivante">'+ico('next')+'</button></span></div>';
  cal+='<div class="wk"><div><div style="height:66px"></div><div class="hrs" style="height:'+hh+'px">'+[8,10,12,14,16,18,20].map(function(x){return '<div style="top:'+(x-H0)*PX+'px">'+x+'h</div>'}).join('')+'</div></div>';
  days.forEach(function(d){var dd=parse(d),it=dayItems(d),mk='';
   if(it.ev.length)mk+='<span class="tag" style="background:var(--night);color:#fff">Éval.</span>';if(it.dev.some(function(x){return x.sub==='À rendre'}))mk+='<span class="tag" style="background:#B8871C;color:#fff">Rendu</span>';
   var blk='';edtOn(d).forEach(function(c){var o=sub(c.s),a=(tmin(c.a)/60-H0)*PX,b=(tmin(c.b)/60-H0)*PX;if(b<=0||a>=hh)return;blk+='<div class="blk" style="top:'+a+'px;height:'+Math.max(10,b-a-2)+'px;background:'+o.s+';color:#2B2A26">'+esc(o.ab)+'</div>'});
   if(d>=t){var p=soir(d);p.blocks.forEach(function(b){if(b.fx||b.pause)return;var a=(b.a/60-H0)*PX,z=(b.b/60-H0)*PX;if(z<=0||a>=hh)return;blk+='<div class="blk" style="top:'+a+'px;height:'+Math.max(10,Math.min(hh,z)-a-2)+'px;background:'+sub(b.s).c+';color:#fff;opacity:'+(b.dn?.45:1)+'">'+esc(b.kind==='rem'?b.l:b.l==='Devoir'?'Dev':b.l==='Veille'?'Vei':'Pré')+'</div>'})}
   cal+='<div class="col"><button class="dh'+(d===t?' today':'')+'" data-a="pick" data-d="'+d+'" aria-pressed="'+(d===ui.sel)+'" aria-label="'+esc(dLong(d))+'"><span>'+JC[dd.getDay()].replace('.','')+'</span><b>'+dd.getDate()+'</b></button><div style="height:18px;display:flex;gap:2px;justify-content:center">'+mk+'</div><div class="lane" style="height:'+hh+'px">'+blk+'</div></div>'});
  cal+='</div><div class="legend"><span><i style="background:var(--track)"></i>cours</span><span><i style="background:var(--acc)"></i>rappel ou devoir placé</span><span><i style="background:var(--night)"></i>évaluation</span></div>';
 }else{
  var m0=parse(mo),first=(m0.getDay()+6)%7,nd=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate();
  cal='<div class="row"><h2 class="h2">'+cap(MOIS[m0.getMonth()])+' '+m0.getFullYear()+'</h2><span style="display:flex;gap:6px"><button class="iconbtn" style="width:36px;height:36px" data-a="mo" data-n="-1" aria-label="Mois précédent">'+ico('back')+'</button> <button class="iconbtn" style="width:36px;height:36px" data-a="mo" data-n="1" aria-label="Mois suivant">'+ico('next')+'</button></span></div><div class="mgrid">'+['L','M','M','J','V','S','D'].map(function(x){return '<span class="hd">'+x+'</span>'}).join('');
  for(var i=0;i<first;i++)cal+='<span></span>';
  for(var n=1;n<=nd;n++){var d=mo.slice(0,8)+pad(n),it=dayItems(d),dots=it.rap.slice(0,3).map(function(x){return '<i style="background:'+(d===ui.sel?'var(--nightink)':sub(x.s).c)+'"></i>'}).join('');var has=it.rap.length||it.dev.length||it.ev.length;
   cal+='<button class="mcell'+(has?' has':'')+(d<t?' past':'')+(d===t?' today':'')+'" data-a="pick" data-d="'+d+'" aria-pressed="'+(d===ui.sel)+'" aria-label="'+n+' '+MOIS[m0.getMonth()]+'"><b>'+n+'</b><span class="dots">'+dots+'</span>'+(it.dev.some(function(x){return x.sub==='À rendre'})?'<span class="dv"></span>':'')+(it.ev.length?'<span class="ev"></span>':'')+'</button>'}
  cal+='</div><div class="legend"><span><i style="background:var(--acc);border-radius:50%"></i>rappel (couleur de la matière)</span><span><i style="background:#D9A93B;border-radius:50%"></i>devoir</span><span><i style="background:var(--night)"></i>évaluation</span></div>';
 }
 h+='<section class="card">'+cal+'<div class="seg" role="group" aria-label="Vue"><button data-a="view" data-v="sem" aria-pressed="'+(ui.view==='sem')+'">Semaine</button><button data-a="view" data-v="mois" aria-pressed="'+(ui.view==='mois')+'">Mois</button></div></section>';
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
function vMatieres(){
 var t=todayK(),G=trimAvgs(),h=hdr('Matières','Trimestre '+G.n+' · Terminale générale','<a class="iconbtn" href="#recherche" aria-label="Chercher dans mes cours">'+ico('search')+'</a><button class="iconbtn acc" data-a="note" aria-label="Ajouter une note">'+ico('plus')+'</button>');
 /* courbe de la moyenne générale, mois par mois depuis septembre */
 var y0=schoolStart(t),pts=[],d=parse(y0);while(key(d)<=t){var e=key(new Date(d.getFullYear(),d.getMonth()+1,0));var v=genAvg(y0,e);if(v!=null)pts.push([MC[d.getMonth()],v]);d.setMonth(d.getMonth()+1)}
 h+='<section class="night"><div class="row"><span class="lbl">Moyenne générale</span><span class="small mute">'+(G.prev!=null&&G.cur!=null?delta(G.cur,G.prev)+' depuis le T'+(G.n-1):'')+'</span></div>';
 if(pts.length){var W=326,H=110,lo=Math.min(10,Math.min.apply(null,pts.map(function(p){return p[1]}))-1),hi=Math.max(E.set.obj+1,Math.max.apply(null,pts.map(function(p){return p[1]}))+1),X=function(i){return pts.length===1?W/2:20+i*(W-40)/(pts.length-1)},Y=function(v){return 8+(hi-v)/(hi-lo)*(H-30)};
  var oy=Y(E.set.obj),last=pts[pts.length-1];
  h+='<svg role="img" aria-label="Moyenne générale : '+pts.map(function(p){return nf(p[1])+' en '+p[0]}).join(', ')+' ; objectif '+E.set.obj+'" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto"><line x1="0" x2="'+W+'" y1="'+oy+'" y2="'+oy+'" stroke="#D9A93B" stroke-width="1.5" stroke-dasharray="5 5"/><text x="'+W+'" y="'+(oy-5)+'" text-anchor="end" font-size="11" fill="#E8C770" font-family="DM Sans">objectif '+E.set.obj+'</text>'+(pts.length>1?'<path d="'+pts.map(function(p,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)}).join(' ')+'" fill="none" stroke="#F6F1E6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':'')+pts.map(function(p,i){return '<circle cx="'+X(i)+'" cy="'+Y(p[1])+'" r="'+(i===pts.length-1?5:3)+'" fill="#F6F1E6"/><text x="'+X(i)+'" y="'+(H-4)+'" text-anchor="middle" font-size="11" fill="#C9D3E6" font-family="DM Sans">'+p[0]+'</text>'}).join('')+'<text x="'+(X(pts.length-1)-10)+'" y="'+(Y(last[1])+4)+'" text-anchor="end" font-size="12" font-weight="700" fill="#F6F1E6" font-family="DM Sans">'+nf(last[1])+'</text></svg>'}
 else h+='<div class="mute">Ajoute ta première note avec le bouton +.</div>';
 h+='</section><section class="card"><div class="row"><h2 class="h2">Par matière</h2><span class="small mute">programme · moyenne</span></div>';
 SUBJ.forEach(function(s){var A=trimAvgs(s.id),ch=E.ch[s.id]||[];
  h+='<a class="subrow" href="#m/'+s.id+'"><span class="sw" style="background:'+s.c+'"></span><b>'+esc(s.n)+'</b><span class="avg"><div>'+(A.cur!=null?nf(A.cur):'–')+'</div><span>'+delta(A.cur,A.prev)+'</span></span><span class="segs" role="img" aria-label="'+ch.filter(function(c){return c.st==='ok'}).length+' chapitres maîtrisés sur '+ch.length+'">'+(ch.length?ch.map(function(c){return '<span class="st-'+(c.st||'')+'"></span>'}).join(''):'<span class="st-" style="max-width:40px"></span>')+'</span></a>'});
 h+='<div class="legend" style="margin-top:4px"><span><i class="st-ok"></i>maîtrisé</span><span><i class="st-revoir"></i>à revoir</span><span><i class="st-cours"></i>en cours</span><span><i class="st-"></i>pas vu</span></div></section>';
 /* Et si… */
 var up=E.ev.filter(function(e){return e.d>=addD(t,-7)&&!isDev(e)&&!E.notes.some(function(g){return g.ev===e.id})}).sort(function(a,b){return a.d<b.d?-1:1});
 if(up.length){var se=evOf(ui.sim.e)||up[0],sv=num(ui.sim.v);
  h+='<section class="card"><h2 class="h2">Et si…</h2><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>J’ai</span><input class="input" style="width:72px;text-align:center;font-weight:700" inputmode="decimal" data-c="sim" data-k="v" value="'+esc(ui.sim.v)+'" placeholder="15" aria-label="Note espérée"><span>au</span><select class="input" style="flex:1;min-width:150px" data-c="sim" data-k="e" aria-label="Évaluation">'+up.map(function(e){return '<option value="'+e.id+'"'+(e===se?' selected':'')+'>'+esc(e.t)+'</option>'}).join('')+'</select></div>';
  if(sv!=null&&sv>=0&&sv<=20){var tr=trimRange(trimOf(se.d),se.d),ex={s:se.s,v:sv,on:20,co:se.co||1},a0=subjAvg(se.s,tr[0],tr[1]),a1=subjAvg(se.s,tr[0],tr[1],ex),g0=genAvg(tr[0],tr[1]),g1=genAvg(tr[0],tr[1],ex);
   h+='<div class="chips"><span class="tag" style="background:'+sub(se.s).s+';color:#2B2A26;font-size:13px;padding:6px 12px">'+esc(sub(se.s).n)+' '+nf(a0)+' → '+nf(a1)+'</span><span class="tag" style="background:var(--acc-soft);color:var(--acc-ink);font-size:13px;padding:6px 12px">Générale '+nf(g0)+' → '+nf(g1)+'</span></div>'}
  h+='</section>'}
 return h;
}
function vMatiere(){
 var r=R(),s=r[1],S=sub(s),chs=E.ch[s]||[],t=todayK();
 var cid=r[2]||ui.chSel[s]||(chs.filter(function(c){return c.st==='cours'||c.st==='revoir'})[0]||chs[0]||{}).id;if(r[2]){ui.chSel[s]=r[2]}
 var A=trimAvgs(s),h=hdr(S.n,(S.spe?'Spécialité':'Tronc commun')+(A.cur!=null?' · moyenne '+nf(A.cur):''),'',PARENT.m);
 var tr=trimRange(A.n,t),gs=E.notes.filter(function(g){return g.s===s&&g.d>=tr[0]&&g.d<=tr[1]}).sort(function(a,b){return a.d<b.d?-1:1}),cl=gs.filter(function(g){return num(g.cl)!=null});
 h+='<section class="card"><div class="row"><span class="lbl">Mes notes ce trimestre</span>'+(cl.length?'<span class="small mute">classe : '+nf(cl.reduce(function(p,g){return p+num(g.cl)/(g.on||20)*20},0)/cl.length)+'</span>':'')+'</div>';
 h+=gs.length?'<div class="gbars">'+gs.map(function(g){var v=g.v/(g.on||20)*20;return '<button class="gbar" data-a="note" data-id="'+g.id+'" style="border:0;background:none;font:inherit;color:inherit;padding:0" aria-label="'+esc(nf(g.v)+' sur '+(g.on||20)+', '+dShort(g.d))+'"><i style="height:'+(v/20*80)+'%;background:'+S.c+'"></i><b class="small">'+nf(g.v)+(g.on&&g.on!==20?'/'+g.on:'')+'</b></button>'}).join('')+'</div>':'<div class="empty">Pas encore de note ce trimestre.</div>';
 h+='<button class="btn sm ghost" data-a="note" data-s="'+s+'" style="align-self:flex-start">+ Note</button></section>';
 h+='<section class="card"><div class="row"><h2 class="h2">Programme</h2><span class="small mute">'+chs.filter(function(c){return c.st==='ok'}).length+' sur '+chs.length+' maîtrisé'+(chs.filter(function(c){return c.st==='ok'}).length>1?'s':'')+'</span></div><div class="chgrid">'+chs.map(function(c,i){return '<button class="chb st-'+(c.st||'')+'" data-a="chsel" data-s="'+s+'" data-id="'+c.id+'" aria-pressed="'+(c.id===cid)+'" aria-label="Chapitre '+(i+1)+' : '+esc(c.n)+'"><b>'+(i+1)+'</b><span>'+esc(c.sh||c.n)+'</span></button>'}).join('')+'<button class="chb add" data-a="chedit" data-s="'+s+'" aria-label="Ajouter un chapitre"><b>+</b><span>Chapitre</span></button></div><div class="legend"><span><i class="st-ok"></i>maîtrisé</span><span><i class="st-revoir"></i>à revoir</span><span><i class="st-cours"></i>en cours</span><span><i class="st-"></i>pas vu</span></div></section>';
 h+='<a class="btn" href="#cahier/'+s+'">Mon cahier de '+esc(S.n)+'</a>';
 var c=chOf(s,cid);if(!c)return h;
 var C=E.cours[s+'|'+c.id]||{},ev=E.ev.filter(function(e){return e.s===s&&e.ch===c.id&&e.d>=t}).sort(function(a,b){return a.d<b.d?-1:1})[0];
 var steps=[];(C.dates||[]).forEach(function(d){steps.push({d:d,k:'Cours',t:'Cours en classe',dn:1})});
 E.rem.filter(function(x){return x.s===s&&x.ch===c.id}).forEach(function(x){steps.push({d:x.done||x.d,k:x.k,t:meth(x.m).n+(x.sc?' · '+x.sc+'/5':''),dn:!!x.done,id:x.id})});
 E.ev.filter(function(e){return e.s===s&&e.ch===c.id}).forEach(function(e){var v=addD(e.d,-1);if(e.plan&&e.plan[v])steps.push({d:v,k:'Veille',t:'Révision avant : '+e.t,dn:!!(e.pd&&e.pd[v])})});
 steps.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
 var hard=E.rem.filter(function(x){return x.s===s&&x.ch===c.id&&x.sc&&x.sc<=2}).pop();
 h+='<section class="card"><div class="row"><span class="lbl">Chapitre '+chIdx(s,c.id)+(C0(s,c.id)?' · maîtrisé à '+mastery(s,c.id)+' %':'')+(ev?' · '+(ev.ty==='DS'?'DS':'évaluation')+' '+dRel(ev.d):'')+'</span><button class="iconbtn" style="width:36px;height:36px" data-a="chedit" data-s="'+s+'" data-id="'+c.id+'" aria-label="Modifier le chapitre"><svg class="i" viewBox="0 0 24 24" style="width:18px;height:18px">'+IC.pen+'</svg></button></div><div class="big">'+esc(c.n)+'</div>';
 h+=steps.length?'<div class="tline">'+steps.map(function(x){var col=x.k==='Cours'?'var(--track)':x.k==='Veille'?'var(--night)':S.c;return '<div class="tl"'+(x.id?' data-a="editrem" data-id="'+x.id+'" role="button" tabindex="0"':'')+'><span class="dt'+(x.dn?'':' todo')+'" style="'+(x.dn?'background:'+col+';color:'+(x.k==='Cours'?'var(--ink)':'#fff'):'')+'">'+(x.k==='Cours'?ico('check').replace('class="i"','class="i" style="width:16px;height:16px"'):esc(x.k==='Veille'?'Vei':x.k))+'</span><div style="flex:1;min-width:0"><div class="row"><b class="small">'+esc(x.k==='Veille'?'Veille de l’éval.':x.k)+'</b><span class="xs mute">'+esc(dShort(x.d))+'</span></div><div class="small mute">'+esc(x.t)+'</div></div></div>'}).join('')+'</div>':'<div class="empty">Pas encore de cours noté. Coche le cours dans Aujourd’hui (ou touche « J’ai eu cours ») : la Découverte et les rappels R1 à R4 se placent tout seuls.</div>';
 if(hard)h+='<div class="small" style="background:var(--gold-soft);color:var(--gold-ink);border-radius:12px;padding:10px 12px">Au '+esc(hard.k)+', tu t’es noté '+hard.sc+'/5'+(ev?' : la veille de l’évaluation sert à reprendre ce qui manquait.':' : un rappel en plus revient 2 jours après.')+(hard.miss?' Il te manquait : '+esc(hard.miss)+'.':'')+'</div>';
 h+='<div class="acts" style="justify-content:stretch"><button class="btn wide" data-a="course" data-s="'+s+'" data-id="'+c.id+'">J’ai eu cours</button><button class="btn primary wide" data-a="revnow" data-s="'+s+'" data-id="'+c.id+'">Réviser maintenant</button></div><a class="btn ghost" href="#cours/'+s+'/'+c.id+'">Mon cours'+((C.docs||[]).length?' · '+C.docs.length+' document'+(C.docs.length>1?'s':''):'')+'</a></section>';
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
 var h=hdr(c.n,esc(sub(s).n)+' · chapitre '+ix,'<span class="small mute" id="saved"></span>','m/'+s+'/'+c.id);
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

/* ---------- Mon cahier : une matière, tous ses chapitres + lexique ---------- */
function vCahier(){
 var s=R()[1],S=sub(s),chs=E.ch[s]||[],all=[];
 var h=hdr('Mon cahier',esc(S.n)+' · '+chs.length+' chapitre'+(chs.length>1?'s':''),'<a class="iconbtn" href="#recherche" aria-label="Chercher">'+ico('search')+'</a>','m/'+s);
 h+='<section class="card">'+(chs.length?chs.map(function(c,i){var C=E.cours[s+'|'+c.id]||{},df=defsOf(C.html),w=plain(C.html).split(' ').filter(Boolean).length,nd=(C.dates||[]).length;df.forEach(function(x){all.push([x[0],x[1],i+1,c.id])});
   return '<a class="subrow" href="#cours/'+s+'/'+c.id+'" style="grid-template-columns:auto 1fr auto"><span class="chb st-'+(c.st||'')+'" style="width:36px;height:36px;min-height:0;padding:0"><b>'+(i+1)+'</b></span><span style="min-width:0"><b style="display:block">'+esc(c.n)+'</b><span class="xs mute">'+(w?nd+' cours · '+(df.length?df.length+' déf. · ':'')+(C.mod?'modifié '+dRel(key(new Date(C.mod))):''):'pas encore écrit')+'</span></span>'+ico('next')+'</a>'}).join(''):'<div class="empty">Ajoute tes chapitres dans la matière.</div>')+'</section>';
 if(all.length){all.sort(function(a,b){return a[0].localeCompare(b[0],'fr')});
  h+='<section class="card"><div class="row"><h2 class="h2">Lexique</h2><span class="small mute">'+all.length+' mot'+(all.length>1?'s':'')+'</span></div>'+all.map(function(x){return '<a href="#cours/'+s+'/'+x[3]+'" style="display:block;color:inherit;text-decoration:none;padding:6px 0;border-top:1px solid var(--line)"><b>'+esc(x[0])+'</b> <span class="xs mute">C'+x[2]+'</span><div class="small">'+esc(x[1])+'</div></a>'}).join('')+'</section>'}
 return h;
}

/* ---------- Recherche dans tous les cours ---------- */
function searchRes(q){
 q=(q||'').trim();if(q.length<2)return '<div class="empty">Tape au moins 2 lettres : un mot, une notion, une définition.</div>';
 var n=function(x){return x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')},qq=n(q),out=[];
 SUBJ.forEach(function(S){(E.ch[S.id]||[]).forEach(function(c,i){var C=E.cours[S.id+'|'+c.id]||{},tx=plain(C.html)+' '+(C.fiche||[]).join(' · '),nt=n(tx),k=nt.indexOf(qq),inT=n(c.n).indexOf(qq)>=0;if(k<0&&!inT)return;
  var a=Math.max(0,k-50),sn=k<0?'':(a?'…':'')+esc(tx.slice(a,k))+'<mark>'+esc(tx.slice(k,k+q.length))+'</mark>'+esc(tx.slice(k+q.length,k+q.length+70))+'…';
  out.push('<a class="item" href="#cours/'+S.id+'/'+c.id+'" style="background:'+S.s+'33;padding:10px;text-decoration:none;color:inherit;display:block"><span class="small" style="font-weight:700;color:'+S.c+'">'+esc(S.n)+' · chapitre '+(i+1)+'</span><span class="t" style="display:block">'+esc(c.n)+'</span>'+(sn?'<span class="s" style="display:block">'+sn+'</span>':'')+'</a>')})});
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

/* ---------- Réviser ---------- */
function vReviser(){
 var t=todayK(),p=soir(t),todo=p.work.filter(function(b){return !b.dn}),dn=p.work.filter(function(b){return b.dn});
 var h=hdr('Réviser','Découverte, puis rappels R1 à R4',gearBtn),iv=E.set.iv;
 h+='<section class="card"><div class="rchips">'+KINDS.map(function(k,i){return '<span class="rchip"><span class="rbadge" style="background:var(--acc)">'+k+'</span><span class="mute">'+(iv[i]?'J+'+iv[i]:'jour du cours')+'</span></span>'}).join('')+'</div><div class="row"><span class="small mute">Une méthode différente à chaque fois, et une révision la veille de chaque éval.</span><button class="btn sm ghost" data-a="ivedit">Modifier</button></div></section>';
 h+='<section class="card"><div class="row"><h2 class="h2">Aujourd’hui</h2><span class="small mute">'+(todo.length?todo.length+' à faire · '+dur(todo.reduce(function(s,b){return s+b.min},0)):dn.length?'tout est fait':'')+'</span></div>';
 h+=p.work.length?p.work.map(function(b){var o=sub(b.s),m=b.m?meth(b.m).n:'';return '<div class="item'+(b.dn?' done':'')+'" style="background:'+o.s+'33;padding:8px">'+badge(b.l,b.s,1)+'<button class="b" data-a="'+(b.kind==='rem'?'editrem':'editev')+'" data-id="'+(b.kind==='rem'?b.id:b.ref.id)+'" style="border:0;background:none;text-align:left;font:inherit;color:inherit;padding:0;min-height:44px"><span class="row"><span class="small" style="font-weight:700;color:'+o.c+'">'+esc(o.n)+'</span>'+(b.late?'<span class="xs" style="color:var(--terra)">en retard de '+diffD(b.ref.d,t)+' j</span>':'')+'</span><span class="t" style="display:block">'+esc(b.kind==='rem'?chName(b.s,b.ref.ch)||o.n:b.ref.t)+'</span><span class="s">'+esc((m?m+' · ':'')+dur(b.min))+'</span></button>'+(b.dn?'<span class="xs mute">fait</span>':'<a class="play" style="width:44px;height:44px;background:var(--acc);color:var(--on-acc)" href="#seance/'+encodeURIComponent(b.id)+'" aria-label="Commencer '+esc(b.t)+'">'+ico('play')+'</a>')+'</div>'}).join(''):'<div class="empty">Aucun rappel aujourd’hui.</div>';
 if(p.work.length&&(p.cap||p.over||p.tired)&&todo.length)h+='<button class="btn ghost" data-a="light">Alléger : passer R3, R4 à demain</button>';
 h+='<a class="small" href="#semaine" style="color:var(--acc);font-weight:700">Tous tes rappels, jour par jour : Semaine, onglet Rappels</a></section>';
 var dc=dueCards();if(dc.length)h+='<a class="card" href="#cartes"><div class="row"><h2 class="h2">Cartes à revoir</h2><span class="small mute">'+dc.length+'</span></div><span class="small mute">Toutes matières mélangées, seulement celles dues aujourd’hui.</span></a>';
 h+='<section class="card"><div class="row"><h2 class="h2">Mes méthodes</h2><span class="small mute">une par rappel</span></div>'+meths().map(function(m){return '<div style="padding:8px 0;border-top:1px solid var(--line)"><div class="row"><b>'+esc(m.n)+'</b>'+(m.own?'<button class="x" data-a="mdelm" data-id="'+m.id+'" aria-label="Supprimer la méthode" style="border:0;background:none;color:var(--mute);min-width:36px;min-height:36px">×</button>':'')+'</div><div class="small mute">'+esc(m.d)+'</div></div>'}).join('')+'<button class="btn ghost" data-a="maddm">Ajouter ma méthode</button></section>';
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
 var id=R()[1],b=blockById(id);if(!b)return hdr('Séance','Rien à lancer.','','reviser');
 var st=stepsOf(b),t=todayK();
 if(!RUN||RUN.id!==id){RUN={id:id,i:0,tot:st[0][2]*60,left:st[0][2]*60,run:E.envD===t,at:Date.now(),el:0};runSave()}
 var S=sub(b.s),c=2*Math.PI*34.5,el=RUN.tot-RUN.left,mis=b.ch?lastMiss(b.s,b.ch):'';
 var h='<section class="night"><div class="top"><a class="iconbtn" href="#reviser" style="background:var(--night2);color:var(--nightink)" aria-label="Retour">'+ico('back')+'</a><div class="tt"><h1 style="font-size:24px">Séance</h1><div class="small mute">'+esc((b.l==='D'?'Découverte':b.kind==='rem'?'Rappel '+b.l:b.l)+' · '+S.n)+'</div></div></div>';
 h+='<div class="small" style="color:#E8C770">Mission : '+esc(MISSION[b.l]||'Je révise sans regarder, puis je vérifie')+(mis&&b.kind!=='adhoc'?'. Reprends d’abord : '+esc(mis):'')+'</div>';
 if(E.envD!==t){h+='<div style="display:flex;flex-direction:column;gap:6px">'+ENV.map(function(x){return '<span class="small" style="display:flex;gap:8px;align-items:center"><span style="width:18px;height:18px;border-radius:5px;border:2px solid var(--nightmute);flex:none"></span>'+esc(x)+'</span>'}).join('')+'</div><button class="btn light" data-a="envok">C’est prêt, je lance</button></section>';return h}
 h+='<div class="timer"><svg role="img" aria-label="Temps restant" width="76" height="76" viewBox="0 0 76 76" style="flex:none"><circle cx="38" cy="38" r="34.5" fill="none" stroke="#34476B" stroke-width="7"/><circle id="tring" cx="38" cy="38" r="34.5" fill="none" stroke="#F6F1E6" stroke-width="7" stroke-linecap="round"'+(el<1?' stroke-opacity="0"':'')+' stroke-dasharray="'+(c*el/RUN.tot).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 38 38)"/><text id="tmm" x="38" y="44" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="16" font-weight="700" fill="#F6F1E6">'+mmss(RUN.left)+'</text></svg><div style="min-width:0"><div style="display:flex;gap:8px;align-items:center">'+badge(b.l,b.s,1)+'<span class="small mute">'+esc(b.t)+'</span></div><div class="big">'+esc(b.m?meth(b.m).n:b.t)+'</div><div class="small mute">Étape '+(RUN.i+1)+' sur '+st.length+' · prévu '+dur(b.min)+'</div></div></div>';
 h+='<div class="ctrls"><button class="btn" data-a="trestart">Relancer</button><button class="btn" data-a="ttoggle">'+(RUN.run&&RUN.left>0?'Pause':'Reprendre')+'</button><button class="btn" data-a="tadd">+5 min</button></div>';
 h+='<button class="btn light sm" data-a="dist" style="align-self:flex-start">J’ai été distrait</button>';
 if(RUN.left<=0)h+='<div class="small" style="color:#F3C5AD">Temps écoulé. Ajoute 5 min ou passe à l’étape suivante.</div>';
 if(b.m==='cartes'&&b.ch)h+='<a class="btn light" href="#cartes/'+b.s+'/'+b.ch+'">Ouvrir mes cartes · '+dueCards(b.s,b.ch).length+' dues</a>';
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
 return '<div class="q">'+esc(c.q)+'</div>'+(show?'<div class="lbl" style="margin-top:6px">Réponse</div><div style="font-size:17px">'+esc(c.a)+'</div>':'');
}
function vCartes(){
 var r=R(),s=r[1]||'',ch=r[2]||'',k=s+'|'+ch;
 if(!ui.cs||ui.cs._k!==k)ui.cs={_k:k,queue:shuffle(dueCards(s,ch).map(function(c){return c.id})),pos:0,show:false,ok:0,missed:{}};
 var Q=ui.cs,back=s&&ch?'m/'+s+'/'+ch:'reviser',all=s?E.cards.filter(function(c){return c.s===s&&(!ch||c.ch===ch)}).length:E.cards.length;
 var h=hdr('Cartes',(s?esc(sub(s).n)+(ch?' · chapitre '+chIdx(s,ch):''):'Toutes matières')+' · '+Q.queue.length+' due'+(Q.queue.length>1?'s':'')+' aujourd’hui','',RUN&&RUN.id&&blockById(RUN.id)&&blockById(RUN.id).ch===ch?'seance/'+encodeURIComponent(RUN.id):back);
 if(!Q.queue.length)return h+'<div class="empty">Aucune carte à revoir aujourd’hui.'+(all?' Tes '+all+' cartes attendent leur tour.':'')+'</div>'+(s&&ch?'<a class="btn primary" href="#carte/'+s+'/'+ch+'">Créer une carte</a>':'');
 if(Q.pos>=Q.queue.length)return h+'<section class="flash" style="text-align:center;align-items:center"><span class="lbl">Séance finie</span><div style="display:flex;gap:28px"><div><div style="font:600 34px var(--disp)">'+Q.ok+'</div><span class="small mute">sues du premier coup</span></div><div><div style="font:600 34px var(--disp)">'+Object.keys(Q.missed).length+'</div><span class="small mute">revues à la fin</span></div></div><span class="small mute">Celles que tu as ratées reviennent plus tôt. Celles que tu savais s’espacent un peu plus à chaque fois.</span></section><button class="btn" data-a="csrestart">Recommencer</button>';
 var c=E.cards.filter(function(x){return x.id===Q.queue[Q.pos]})[0];if(!c){Q.pos++;return vCartes()}
 var stt=Q.missed[c.id]?'ratée tout à l’heure':!c.reps?'nouvelle':c.lapses&&c.iv<=2?'fragile':'à revoir';
 h+='<div><div class="row"><b class="small">Carte '+(Q.pos+1)+' sur '+Q.queue.length+'</b><span class="xs mute">'+esc(sub(c.s).ab)+' · '+({q:'Question',trou:'Texte à trous',sch:'Schéma',qcm:'QCM'})[c.ty]+' · '+stt+'</span></div><div class="prog" style="margin-top:6px"><i style="width:'+Math.round(Q.pos*100/Q.queue.length)+'%"></i></div></div>';
 h+='<section class="flash'+(Q.show?' flip':'')+'">'+cardFront(c,Q.show)+(Q.show||c.ty==='qcm'?'':'<span class="small mute">Réponds dans ta tête, puis retourne la carte.</span>')+'</section>';
 h+=Q.show?'<div class="rate" style="grid-template-columns:1fr 1fr"><button data-a="cko"><b>À revoir</b>dans quelques cartes</button><button data-a="cok" style="background:var(--acc);color:var(--on-acc)"><b>Je savais</b>revient dans '+(Q.missed[c.id]?1:nextIv(c))+' j</button></div>':(c.ty==='qcm'?'':'<button class="btn primary" data-a="creveal" style="min-height:52px">Voir la réponse</button>');
 return h;
}

/* ---------- Objectifs ---------- */
var QUAL=['Concentration','Régularité','Organisation','Mémorisation','Gestion du stress'];
function badges(){var t=todayK(),tot=E.log.reduce(function(s,l){return s+(l.real||0)},0),cr=Object.keys(E.cr).reduce(function(s,k){return s+E.cr[k]},0),full=Object.keys(E.days).filter(function(d){var x=E.days[d];return x.n&&x.dn>=x.n}).length,best=0,run=0;
 Object.keys(E.days).sort().forEach(function(d,i,a){var x=E.days[d];if(x.n&&x.dn>=x.n){run=(i&&diffD(a[i-1],d)===1&&run)?run+1:1;best=Math.max(best,run)}else if(x.n)run=0});
 return [['1re soirée complète',full>=1],['Série de 7 jours',best>=7],['Série de 30 jours',best>=30],['10 h de révision',tot>=600],['50 h de révision',tot>=3000],['100 cartes revues',cr>=100],['1000 cartes revues',cr>=1000],['Examen blanc',E.log.some(function(l){return l.m==='examen'})]]}
function vObjectifs(){
 var t=todayK(),h=hdr('Objectifs','Bac 2027 et Parcoursup',''),b=bacEst();
 var M=[[10,'admis'],[12,'AB'],[14,'B'],[16,'TB'],[18,'Fél.']],x=function(v){return (Math.max(8,Math.min(20,v))-8)/12*100};
 var men=b==null?'':b>=18?'Mention très bien, félicitations':b>=16?'Mention très bien':b>=14?'Mention bien':b>=12?'Mention assez bien':b>=10?'Admis':'Pas encore admis';
 h+='<section class="night"><span class="lbl">Ton bac aujourd’hui, en estimation</span>';
 if(b==null)h+='<div class="mute">Ajoute tes notes dans Matières pour voir l’estimation.</div>';
 else h+='<div class="row"><div class="big">'+men+'</div><div style="font:600 26px var(--disp)">'+nf(b)+'</div></div><div class="scale"><div style="position:absolute;left:0;right:0;top:20px;height:12px;border-radius:6px;background:linear-gradient(90deg,#34476B 0 16.6%,#4B5E86 16.6% 33.3%,#6276A0 33.3% 50%,#7F93BE 50% 66.6%,#A4B4DA 66.6% 83.3%,#D9A93B 83.3%)"></div>'+M.map(function(m){return '<div class="xs mute" style="position:absolute;top:38px;left:'+x(m[0])+'%;transform:translateX(-50%)">'+m[1]+'</div>'}).join('')+'<div style="position:absolute;top:12px;left:calc('+x(E.set.obj)+'% - 1px);width:2px;height:28px;background:#E8C770"></div><div class="xs" style="position:absolute;top:0;left:'+x(E.set.obj)+'%;transform:translateX(-50%);color:#E8C770">objectif '+E.set.obj+'</div><div style="position:absolute;top:16px;left:calc('+x(b)+'% - 10px);width:20px;height:20px;border-radius:50%;background:#F6F1E6;border:3px solid var(--night)"></div></div><div class="small mute">Contrôle continu actuel, et épreuves supposées au niveau de tes moyennes. <button data-a="fr" style="border:0;background:none;color:#E8C770;font:inherit;text-decoration:underline;padding:0">Note de français (1re) : '+(num(E.obj.fr)!=null?nf(num(E.obj.fr)):'à remplir')+'</button></div>';
 h+='</section>';
 /* cascade : année, trimestre, semaine + quêtes */
 var ws=mondayOf(t),W=wkStat(ws),P=wkStat(addD(ws,-7)),goal=E.goal.wk||600,G=trimAvgs(),dlt=W.real-P.real;
 var qs=[['5 soirées complètes',W.full,5],['Point du soir 5 fois',W.bil,5],['50 cartes revues',W.cards,50],['1 examen blanc',W.ex,1]];
 h+='<section class="card"><div class="row"><h2 class="h2">Cette semaine</h2><button class="btn sm ghost" data-a="goals">Objectif</button></div><div class="small mute">Année : '+E.set.obj+' de moyenne · trimestre '+G.n+' : '+(G.cur!=null?nf(G.cur):'pas encore de note')+'</div><div class="row"><b>'+dur(W.real)+' sur '+dur(goal)+'</b><span class="small mute">'+(P.real?(dlt>=0?'+':'−')+dur(Math.abs(dlt))+' vs semaine dernière':'')+'</span></div><div class="prog"><i style="width:'+Math.min(100,Math.round(W.real*100/goal))+'%"></i></div>';
 h+=qs.map(function(q){var ok=q[1]>=q[2];return '<div class="row small" style="min-height:32px"><span>'+(ok?'✓ ':'')+esc(q[0])+'</span><span class="'+(ok?'':'mute')+'" style="font-weight:700">'+Math.min(q[1],q[2])+' / '+q[2]+'</span></div>'}).join('');
 if(W.real)h+='<div class="xs mute">Découverte '+Math.round(W.dec*100/W.real)+' % · note moyenne '+(W.sc.length?nf(W.sc.reduce(function(s,v){return s+v},0)/W.sc.length):'–')+' / 5 · '+W.dist+' distraction'+(W.dist>1?'s':'')+'</div>';
 h+='</section>';
 /* régularité : série, 12 semaines, badges */
 var sk=streak(),cells='',m0=addD(ws,-77);
 for(var i=0;i<84;i++){var d=addD(m0,i),y=E.days[d],v=d>t?-1:y&&y.n?y.dn/y.n:null;cells+='<i title="'+esc(dShort(d))+'" style="background:'+(v===-1?'transparent':v==null?'var(--track)':v>=1?'var(--acc)':v>0?'var(--acc-soft)':'var(--terra-soft)')+'"></i>'}
 var bg=badges();
 h+='<section class="card"><div class="row"><h2 class="h2">Régularité</h2><span class="small mute">série : '+sk+' jour'+(sk>1?'s':'')+'</span></div><div class="heat" role="img" aria-label="Soirées des 12 dernières semaines">'+cells+'</div><div class="legend"><span><i style="background:var(--acc)"></i>soirée complète</span><span><i style="background:var(--acc-soft)"></i>en partie</span><span><i style="background:var(--terra-soft)"></i>rien fait</span></div><div class="chips">'+bg.map(function(x){return '<span class="tag" style="'+(x[1]?'background:var(--gold-soft);color:var(--gold-ink)':'background:var(--track);color:var(--mute);opacity:.6')+'">'+(x[1]?'★ ':'')+esc(x[0])+'</span>'}).join('')+'</div></section>';
 /* qualités */
 h+='<section class="card"><div class="row"><h2 class="h2">Mes qualités</h2><span class="small mute">note-toi chaque mois</span></div>'+QUAL.map(function(q){var v=(E.qual[q]||{}).v||0;return '<button class="row" data-a="qual" data-v="'+esc(q)+'" style="border:0;background:none;font:inherit;color:inherit;padding:0;min-height:36px;width:100%"><span class="small">'+esc(q)+'</span><span style="display:flex;gap:4px">'+[1,2,3,4,5].map(function(n){return '<i style="width:18px;height:8px;border-radius:4px;background:'+(n<=v?'var(--acc)':'var(--track)')+'"></i>'}).join('')+'</span></button>'}).join('')+'</section>';
 /* feuille de route */
 var O=E.obj,prog={voeux:O.voeux.length+' / 10',proj:(O.proj||0)+' / 3',eps:O.eps.length+' / '+O.epsN,go:O.go.filter(Boolean).length+' / 2'};
 var rows=ROAD.map(function(r){return {d:r.k==='e'?(O.epsD||'2027-05-28'):r.d,e:r.e,t:r.t,s:r.s,k:r.k,pr:r.pr,eps:r.k==='e'&&!O.epsD}}).sort(function(a,b){return a.d<b.d?-1:1}),here=false,hh='';
 rows.forEach(function(r){if(!here&&r.d>t){here=true;hh+='<div class="rm here"><span class="d">'+dShort(t)+'</span><span class="dot" style="background:var(--terra)"></span><b class="small" style="color:var(--terra)">Tu es ici</b><span></span></div>'}
  var past=(r.e||r.d)<t,j=diffD(t,r.d);
  hh+='<div class="rm'+(past?' past':'')+'"><span class="d">'+(r.eps?'Fin du cycle':parse(r.d).getDate()+' '+MC[parse(r.d).getMonth()]+(r.e?' → '+parse(r.e).getDate()+' '+MC[parse(r.e).getMonth()]:''))+'</span><span class="dot" style="background:'+RK[r.k]+'"></span><div><b class="small" style="display:block">'+esc(r.t)+'</b><span class="xs mute">'+(j>0&&j<400&&!r.eps?'J-'+j+(r.s?' · ':''):'')+esc(r.s)+'</span></div><span class="xs" style="font-weight:700">'+(r.pr?prog[r.pr]:'')+'</span></div>'});
 h+='<section class="card"><h2 class="h2">Feuille de route</h2><div class="legend"><span><i style="background:'+RK.p+'"></i>Parcoursup</span><span><i style="background:'+RK.b+'"></i>bac</span><span><i style="background:'+RK.e+'"></i>EPS</span></div><div class="road">'+hh+'</div></section>';
 var vp=Math.min(1,(O.voeux.length/10)*.6+((O.proj||0)/3)*.4);
 h+='<div class="rings"><button class="ringc" data-a="voeux" style="font:inherit">'+ring(vp,52,'#D9A93B','#F3E6C4')+'<b>Vœux</b><span class="xs mute">'+esc(O.voeux.length?O.voeux.slice(0,3).join(', '):'à choisir')+'</span></button><button class="ringc" data-a="go" style="font:inherit">'+ring(O.go.filter(Boolean).length/2,52,'#2E4372','#DDE3EF')+'<b>Grand oral</b><span class="xs mute">questions</span></button><button class="ringc" data-a="eps" style="font:inherit">'+ring(O.epsN?O.eps.length/O.epsN:0,52,'#7A7A3A','#ECEBD2')+'<b>Carnet EPS</b><span class="xs mute">séances</span></button></div>';
 h+='<button class="btn" data-a="eps">Remplir mon carnet EPS</button>';
 return h;
}

/* ---------- rendu et navigation ---------- */
var VIEWS={jour:vJour,bilan:vBilan,cahier:vCahier,recherche:vRecherche,semaine:vSemaine,ajout:vAjout,matieres:vMatieres,m:vMatiere,cours:vCours,carte:vCarte,reviser:vReviser,seance:vSeance,cartes:vCartes,objectifs:vObjectifs};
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
 $('#app').innerHTML='<main class="'+(ui.dir?'sl-'+ui.dir:'')+(enter?' enter':'')+'">'+VIEWS[r]()+'</main>';
 if(enter){[].forEach.call($('main').children,function(e,i){e.style.setProperty('--i',Math.min(i,8))});setTimeout(function(){enterDone=true},900)}
 ui.dir='';
 $('#nav').innerHTML=TABS.map(function(t){return '<a href="#'+t[0]+'"'+(t[0]===tb?' class="on" aria-current="page"':'')+'>'+ico(t[2])+'<span>'+t[1]+'</span></a>'}).join('');
 if(!ui.keep)window.scrollTo(0,0);else window.scrollTo(0,y);ui.keep=false;
 syncDot();
}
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
var MINO=[[10,'10 min'],[15,'15 min'],[20,'20 min'],[30,'30 min'],[45,'45 min'],[60,'1 h'],[90,'1 h 30']];
function sSettings(){
 var wd=[[1,'Lundi'],[2,'Mardi'],[3,'Mercredi'],[4,'Jeudi'],[5,'Vendredi'],[6,'Samedi']],S=E.set;
 var h='<h2>Réglages</h2><h3 class="h2">Emploi du temps</h3>';
 h+=E.edt.length?wd.map(function(w){var cs=E.edt.map(function(c,i){c._i=i;return c}).filter(function(c){return c.w===w[0]}).sort(function(a,b){return a.a<b.a?-1:1});return cs.length?'<div><b class="small">'+w[1]+'</b>'+cs.map(function(c){return '<div class="row" style="align-items:center;min-height:40px"><span>'+c.a.replace(':','h')+' – '+c.b.replace(':','h')+' · '+esc(sub(c.s).n)+(c.p!=null?' · 1 sem. sur 2'+(c.p===wkPar(todayK())?' (dont celle-ci)':' (pas celle-ci)'):'')+'</span><button class="x" data-a="edtdel" data-i="'+c._i+'" aria-label="Retirer" style="border:0;background:none;color:var(--mute);min-width:40px;min-height:40px">×</button></div>'}).join('')+'</div>':''}).join(''):'<div class="small mute">Ajoute tes cours : la soirée commence 15 min après le dernier.</div>';
 h+='<div class="fgrid two"><label class="f">Jour<select class="input" id="ej">'+opts(wd,1)+'</select></label><label class="f">Matière<select class="input" id="es">'+opts(SUBO(),'svt')+'</select></label><label class="f">Début<input class="input" type="time" id="ea" value="08:00"></label><label class="f">Fin<input class="input" type="time" id="eb" value="09:00"></label></div><label class="f">Semaines<select class="input" id="ep">'+opts([['','Toutes'],['0','Une sur deux, dont celle-ci'],['1','Une sur deux, dès la prochaine']],'')+'</select></label><div class="acts" style="justify-content:flex-start"><button class="btn" data-a="edtadd">Ajouter ce cours</button><button class="btn ghost" data-a="ics">Importer de l’ENT (.ics)</button></div>';
 h+='<h3 class="h2">Soirée</h3><div class="fgrid"><label class="f">Début du travail<input class="input" type="time" id="ss" value="'+S.soir+'"></label><label class="f">Dîner (fixe)<input class="input" type="time" id="sd" value="'+S.diner+'"></label><label class="f">Fin de soirée<input class="input" type="time" id="sf" value="'+S.fin+'"></label></div>';
 h+='<div class="fgrid"><label class="f">Pause toutes les<select class="input" id="sp">'+opts([[45,'45 min'],[60,'1 h'],[90,'1 h 30']],S.pomo)+'</select></label><label class="f">Durée de pause<select class="input" id="spm">'+opts([[5,'5 min'],[10,'10 min'],[15,'15 min']],S.pmin)+'</select></label><label class="f">Plafond par soir<select class="input" id="sc">'+opts([[120,'2 h'],[150,'2 h 30'],[180,'3 h'],[240,'4 h']],S.cap)+'</select></label></div>';
 h+='<label class="f">Récompense quand la soirée est finie<input class="input" id="sr" value="'+esc(S.recomp)+'" placeholder="Un épisode de série, 30 min de jeu…"></label>';
 h+='<h3 class="h2">Objectif et cartes</h3><div class="fgrid"><label class="f">Moyenne visée<input class="input" inputmode="decimal" id="so" value="'+S.obj+'"></label><label class="f">Cartes retenues<select class="input" id="sret">'+opts([[.85,'85 %'],[.9,'90 % (conseillé)'],[.95,'95 %']],S.ret)+'</select></label><label class="f">Nouvelles cartes par jour<select class="input" id="snew">'+opts([[10,'10'],[20,'20'],[30,'30'],[50,'50']],S.newMax)+'</select></label></div>';
 h+='<h3 class="h2">Sauvegarde</h3>'+(gh?'<p class="small mute" style="margin:0">Même sauvegarde qu’Ascend, dans ton dépôt privé de données. '+esc(ghMsg)+(ghDirty?' (modifications en attente)':'')+'</p><div class="acts" style="justify-content:flex-start"><button class="btn sm" data-a="push">Sauvegarder maintenant</button><button class="btn sm" data-a="pull">Récupérer</button></div>':'<p class="small mute" style="margin:0">Active la sauvegarde GitHub dans les réglages d’Ascend : l’appli école l’utilise aussi.</p>');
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
function sRem(id){
 var r=remOf(id);if(!r)return;
 sheet('<h2>'+esc(r.k)+' · '+esc(sub(r.s).n)+'</h2><div class="small mute">'+esc(chName(r.s,r.ch))+(r.done?' · fait le '+dShort(r.done):'')+'</div><label class="f">Méthode<select class="input" id="rm">'+opts(meths().map(function(m){return [m.id,m.n]}),r.m)+'</select></label><div class="fgrid two"><label class="f">Durée<select class="input" id="rmin">'+opts(MINO,r.min)+'</select></label><label class="f">Jour<input class="input" type="date" id="rd" value="'+r.d+'"></label></div><div class="acts" style="justify-content:space-between"><button class="btn ghost" data-a="remdel" data-id="'+id+'">Supprimer</button><span style="display:flex;gap:8px">'+(r.done?'':'<button class="btn" data-a="remtmw" data-id="'+id+'">Demain</button>')+'<button class="btn primary" data-a="remsave" data-id="'+id+'">Enregistrer</button></span></div>');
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
 setsave:function(){var S=E.set;S.soir=val('ss')||'17:00';S.diner=val('sd');S.fin=val('sf')||'21:30';var o=num(val('so'));if(o!=null)S.obj=o;S.pomo=+val('sp')||60;S.pmin=+val('spm')||15;S.cap=+val('sc')||180;S.recomp=val('sr');S.ret=+val('sret')||.9;S.newMax=+val('snew')||20;save();closeSheet();rer();toast('Enregistré')},
 edtadd:function(){var a=val('ea'),b=val('eb');if(!a||!b||b<=a){toast('Vérifie les heures');return}var o={w:+val('ej'),s:val('es'),a:a,b:b},ep=val('ep');if(ep!=='')o.p=(wkPar(todayK())+(+ep))%2;E.edt.push(o);save();sSettings()},
 edtdel:function(d){E.edt.splice(+d.i,1);save();sSettings()},
 push:function(){ghPush(true)},pull:function(){ghPull(true).then(closeSheet)},
 wk:function(d){ui.wk=addD(ui.wk,+d.n);ui.sel=ui.wk;rer()},
 mo:function(d){var m=parse(ui.mo||todayK().slice(0,7)+'-01');m.setMonth(m.getMonth()+(+d.n));ui.mo=key(m);rer()},
 view:function(d){ui.view=d.v;if(d.v==='mois')ui.mo=ui.sel.slice(0,7)+'-01';else ui.wk=mondayOf(ui.sel);rer()},
 pick:function(d){ui.sel=d.d;rer()},dt:function(d){ui.dt=d.v;rer()},
 editrem:function(d){sRem(d.id)},editev:function(d){location.hash='#ajout/'+d.id},
 remsave:function(d){var r=remOf(d.id);r.m=val('rm');r.min=+val('rmin');r.add=0;if(val('rd'))r.d=val('rd');save();closeSheet();rer()},
 remtmw:function(d){var r=remOf(d.id);r.d=addD(todayK(),1);r.add=0;save();closeSheet();rer();toast('Passé à demain')},
 remdel:function(d){E.rem=E.rem.filter(function(r){return r.id!==d.id});save();closeSheet();rer()},
 /* évaluation */
 dset:function(d){var D=ui.draft;if(d.k==='min')D.min=+d.v;else D[d.k]=d.v;if(d.k==='s')D.ch='';if(d.k==='d'||d.k==='min'||d.k==='s'){D.plan=proposePlan(D)}rer()},
 pday:function(d){var D=ui.draft,v=D.plan[d.d]||0;D.plan[d.d]=v>=90?0:v+30;D.min=Object.keys(D.plan).reduce(function(s,k){return s+D.plan[k]},0);rer()},
 saveev:function(){var D=ui.draft;if(!D.t){D.t=(D.ty==='À rendre'?'Devoir de ':D.ty==='DS'?'DS de ':D.ty==='Oral'?'Oral de ':'Évaluation de ')+sub(D.s).n.toLowerCase()}if(!D.d){toast('Choisis une date');return}
  var o=D.id?evOf(D.id):null;if(!o){o={id:uid(),pd:{}};E.ev.push(o)}if(!isDev(D))D.fmt=D.fmt||FMTDEF[D.ty];['ty','s','t','d','ch','min','plan','fmt'].forEach(function(k){o[k]=D[k]});o.pd=o.pd||{};Object.keys(o.pd).forEach(function(k){if(!o.plan[k])delete o.pd[k]});
  ui.draft=null;save();ui.sel=o.d;ui.wk=mondayOf(o.d);ui.dt=isDev(o)?'dev':'ev';location.hash='#semaine';toast(isDev(o)?'Devoir ajouté':'Évaluation ajoutée')},
 delev:function(){var id=ui.draft.id;E.ev=E.ev.filter(function(e){return e.id!==id});ui.draft=null;save();location.hash='#semaine';toast('Supprimé')},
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
 mdelm:function(d){E.meth=E.meth.filter(function(m){return m.id!==d.id});save();rer()},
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
 creveal:function(){ui.cs.show=true;rer()},
 cok:function(){var Q=ui.cs,id=Q.queue[Q.pos],c=E.cards.filter(function(x){return x.id===id})[0];if(!Q.missed[id]){cardOk(c);Q.ok++;E.cr[todayK()]=(E.cr[todayK()]||0)+1}Q.pos++;Q.show=false;save();rer();if(Q.pos>=Q.queue.length&&fxMode()!=='none')celebrate({eyebrow:'Cartes',big:Q.ok+'/'+Q.queue.filter(function(x,i,a){return a.indexOf(x)===i}).length,title:'Séance de cartes finie',conf:20})},
 cko:function(){var Q=ui.cs,id=Q.queue[Q.pos],c=E.cards.filter(function(x){return x.id===id})[0];if(!Q.missed[id]){cardKo(c);Q.missed[id]=1;E.cr[todayK()]=(E.cr[todayK()]||0)+1}Q.queue.push(id);Q.pos++;Q.show=false;save();rer()},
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
 eps:function(){var O=E.obj;sheet('<h2>Carnet EPS</h2>'+(O.eps.length?O.eps.slice().reverse().map(function(x,j){var i=O.eps.length-1-j;return '<div class="row" style="align-items:center;min-height:44px;border-top:1px solid var(--line)"><span><b class="small">'+esc(dShort(x.d))+' · '+esc(x.a)+'</b><br><span class="small mute">'+esc(x.n)+'</span></span><button class="x" data-a="epsdel" data-i="'+i+'" aria-label="Retirer" style="border:0;background:none;color:var(--mute);min-width:40px;min-height:40px">×</button></div>'}).join(''):'<div class="small mute">Note chaque séance : ce que tu as fait et ce que tu en retiens.</div>')+'<div class="fgrid two"><label class="f">Date<input class="input" type="date" id="pd" value="'+todayK()+'"></label><label class="f">Activité<input class="input" id="pa" value="'+esc((O.eps[O.eps.length-1]||{}).a||'')+'"></label></div><label class="f">Ce que j’ai fait, ce que je retiens<textarea class="input" id="pn" rows="2"></textarea></label><button class="btn" data-a="epsadd">Ajouter la séance</button><div class="fgrid two"><label class="f">Séances demandées<input class="input" inputmode="numeric" id="pN" value="'+O.epsN+'"></label><label class="f">Date de rendu<input class="input" type="date" id="pD" value="'+esc(O.epsD)+'"></label></div><div class="acts"><button class="btn primary" data-a="epssave">Fermer</button></div>')},
 epsadd:function(){var a=val('pa');if(!a){toast('Indique l’activité');return}E.obj.eps.push({d:val('pd')||todayK(),a:a,n:val('pn')});A.epssave(1);A.eps();if(E.obj.eps.length===E.obj.epsN)celebrate({eyebrow:'Carnet EPS',big:E.obj.epsN+'/'+E.obj.epsN,title:'Carnet complet',conf:30})},
 epsdel:function(d){E.obj.eps.splice(+d.i,1);save();A.eps();rer()},
 epssave:function(keep){var n=parseInt(val('pN'),10);if(n>0)E.obj.epsN=n;E.obj.epsD=val('pD');save();if(keep!==1)closeSheet();rer()}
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
document.addEventListener('change',function(ev){var el=ev.target.closest('[data-c]');if(!el)return;var c=el.getAttribute('data-c');
 if(c==='dset'){if(el.dataset.k==='t')ui.draft.t=el.value;else A.dset({k:el.dataset.k,v:el.value})}else if(c==='sim')A.sim({k:el.dataset.k,v:el.value});else if(c==='cset'){ui.cd[el.dataset.k]=el.value;if(el.dataset.k==='txt'){ui.cd.hid={};rer()}}else if(c==='mask'){ui.cd.masks[+el.dataset.i].t=el.value}});
document.addEventListener('input',function(ev){var el=ev.target;if(el.id==='q'){ui.q=el.value;var rs=$('#res');if(rs)rs.innerHTML=searchRes(ui.q);return}if(el.id==='ed'){clearTimeout(edT);var s=$('#saved');if(s)s.textContent='…';edT=setTimeout(edSave,700)}else if(el.matches('[data-c=cset]'))ui.cd[el.dataset.k]=el.value;else if(el.matches('[data-c=mask]'))ui.cd.masks[+el.dataset.i].t=el.value;else if(el.matches('[data-c=dset]')&&el.dataset.k==='t')ui.draft.t=el.value;else if(el.id==='miss')ui.miss=el.value});
document.addEventListener('click',function(ev){var s=ev.target.closest&&ev.target.closest('#sch');if(!s||!ui.cd)return;var r=s.getBoundingClientRect();ui.cd.masks.push({x:Math.round((ev.clientX-r.left)/r.width*1000)/10,y:Math.round((ev.clientY-r.top)/r.height*1000)/10,t:''});rer();setTimeout(function(){var i=document.querySelectorAll('[data-c=mask]');if(i.length)i[i.length-1].focus()},50)});
document.addEventListener('selectionchange',function(){var ed=$('#ed');if(!ed)return hideSel();var s=window.getSelection();if(!s.rangeCount||s.isCollapsed||!ed.contains(s.anchorNode)||!String(s).trim()){clearTimeout(ui.hsT);ui.hsT=setTimeout(hideSel,400);return}clearTimeout(ui.hsT);ui.selTxt=String(s).trim();if($('#selbar'))return;var b=document.createElement('div');b.id='selbar';b.className='selbar';b.innerHTML='<button class="btn sm light" data-a="selfiche">Ajouter à ma fiche</button><button class="btn sm light" data-a="selcarte">Créer une carte</button>';b.addEventListener('mousedown',function(e){e.preventDefault()});document.body.appendChild(b)});
window.addEventListener('pagehide',function(){if($('#ed'))edSave()});
setInterval(function(){if($('#modal').hidden&&R()[0]==='jour'&&!document.hidden)rer()},60000);

/* ---------- démarrage ---------- */
E=loadE();prevR=location.hash.slice(1);
if(E.soir&&E.soir.d!==todayK()){E.soir=soirSnap();try{localStorage.setItem(LSE,JSON.stringify(E))}catch(e){}}
render();
if(gh)ghPull(false);
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)window.addEventListener('load',function(){navigator.serviceWorker.register('../sw.js',{scope:'../',updateViaCache:'none'}).catch(function(){})});
