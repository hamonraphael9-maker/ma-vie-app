/* Synchronisation à plusieurs appareils (iPhone + iPad), commune à Ascend et à l'appli école.
   Chaque appareil garde une copie de la dernière version commune (la « base »). Quand deux appareils ont changé,
   on compare les deux à cette base et on fusionne : ce qui a été ajouté ou modifié d'un côté est gardé,
   ce qui a été supprimé d'un côté est supprimé. Même donnée changée des deux côtés : la plus récente gagne. */
(function(){
'use strict';
var J=JSON.stringify;
function eq(a,b){return a===b||J(a)===J(b)}
function isO(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function allId(a){return a.every(function(x){return isO(x)&&x.id!==undefined})}
function allO(a){return a.every(isO)}
var HB=false;/* y a-t-il une base commune ? */
/* b = base, l = cet appareil, r = la sauvegarde, p = 'l' ou 'r' : le côté qui gagne en cas de conflit */
function mv(b,l,r,p,path){
 if(eq(l,r))return p==='l'?l:r;
 if(l===undefined)return b!==undefined&&eq(r,b)?undefined:r;
 if(r===undefined)return b!==undefined&&eq(l,b)?undefined:l;
 if(b!==undefined){if(eq(l,b))return r;if(eq(r,b))return l}
 var w=p==='l'?l:r;
 if(isO(l)&&isO(r)){
  var o={},B=isO(b)?b:{},f=p==='l'?[l,r]:[r,l];
  f.forEach(function(s){Object.keys(s).forEach(function(k){if(Object.prototype.hasOwnProperty.call(o,k))return;var v=mv(B[k],l[k],r[k],p,path.concat(k));if(v!==undefined)o[k]=v})});
  return o}
 if(Array.isArray(l)&&Array.isArray(r)){
  var A=Array.isArray(b)?b:[];
  if(allId(l)&&allId(r))return byKey(A,l,r,p,path,function(x){return String(x&&x.id)});
  if((path.length===1&&allO(l)&&allO(r))||path[0]==='pg')return byKey(A,l,r,p,path,J);
  return w}
 if(path[0]==='water'&&typeof l==='number'&&typeof r==='number'&&HB)return Math.max(0,l+r-(b||0));
 return w;
}
function byKey(b,l,r,p,path,kf){
 var m=function(a){var o=new Map();a.forEach(function(x){o.set(kf(x),x)});return o},B=m(b),L=m(l),R=m(r),out=[],seen=new Set();
 (p==='l'?[L,R]:[R,L]).forEach(function(s){s.forEach(function(x,k){if(seen.has(k))return;seen.add(k);var v=mv(B.get(k),L.get(k),R.get(k),p,path.concat(k));if(v!==undefined)out.push(v)})});
 return out;
}
/* le même élément créé tout seul sur les deux appareils (recette de base, tâche envoyée par Claude…) a deux identifiants
   différents : on donne à celui d'ici l'identifiant de la sauvegarde, partout où il est cité, pour ne pas l'avoir en double */
function sig(x){if(x.pid)return 'p:'+x.pid;var n=x.name||x.title||x.n;return typeof n==='string'&&n?n+'|'+(x.date||x.d||'')+'|'+(x.time||x.a||''):''}
function remap(b,l,r){
 var ren={};
 (function go(B,a,c){
  if(Array.isArray(a)&&Array.isArray(c)){if(!a.length||!c.length||!allId(a)||!allId(c))return;
   var bi={},ai={},ci={},cs={};(Array.isArray(B)?B:[]).forEach(function(x){if(x)bi[x.id]=1});a.forEach(function(x){ai[x.id]=1});
   c.forEach(function(x){ci[x.id]=1;if(!ai[x.id]&&!bi[x.id]){var s=sig(x);if(s&&!cs[s])cs[s]=x.id}});
   a.forEach(function(x){if(ci[x.id]||bi[x.id])return;var s=sig(x);if(s&&cs[s]&&/^[a-z0-9]{6,}$/i.test(x.id)){ren[x.id]=cs[s];delete cs[s]}});return}
  if(isO(a)&&isO(c))Object.keys(a).forEach(function(k){if(c[k])go(isO(B)?B[k]:undefined,a[k],c[k])});
 })(b,l,r);
 var ks=Object.keys(ren);if(!ks.length)return l;
 return JSON.parse(J(l).replace(new RegExp('(^|[^A-Za-z0-9])('+ks.join('|')+')(?![A-Za-z0-9])','g'),function(m,a,k){return a+ren[k]}));
}
function merge(b,l,r,p){HB=!!b;p=p||((l.at||0)>=(r.at||0)?'l':'r');var o=mv(b||undefined,remap(b,l,r),r,p,[]);o.at=Math.max(Date.now(),(l.at||0)+1,(r.at||0)+1);return o}

/* empreinte git d'un texte : l'appareil ne peut écraser que la version exacte qu'il a lue */
function sha(t){var u=new TextEncoder().encode(t),h=new TextEncoder().encode('blob '+u.length+'\0'),a=new Uint8Array(h.length+u.length);a.set(h);a.set(u,h.length);
 return crypto.subtle.digest('SHA-1',a).then(function(d){return Array.prototype.map.call(new Uint8Array(d),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')})}
function rd(k){try{return localStorage.getItem(k)}catch(e){return null}}
function wr(k,v){try{localStorage.setItem(k,v)}catch(e){try{localStorage.removeItem(k)}catch(e2){}}}
function put(c,path,text,h,msg){var b={message:msg,content:c.b64(text)};if(h)b.sha=h;return c.req('PUT',path,b)}

/* c : {path, bk, req, b64, get, adopt(texte), busy(), empty(objet), mem:{}}
   o : {pull: relire la sauvegarde, manual, first: première connexion de cet appareil, msg}
   → 'ok' (rien à faire) | 'recu' | 'envoye' | 'fusion' | 'vide' | 'attente' (une fenêtre est ouverte : on réessaie plus tard) */
async function state(c,o){
 var M=c.mem,force=false,got='';
 if(M.base===undefined)M.base=rd(c.bk);
 var keep=function(t,h,et){M.base=t;M.sha=h;M.etag=et||'';wr(c.bk,t)};
 for(var i=0;i<5;i++){
  var rt,h,et='';
  if(i===0&&!o.pull&&M.sha&&M.base){rt=M.base;h=M.sha}
  else{
   if(i>1)await new Promise(function(k){setTimeout(k,700*i)});
   var r=await c.req('GET',c.path,null,true,M.etag&&M.sha&&M.base?{'If-None-Match':M.etag}:null);
   if(r.status===304){rt=M.base;h=M.sha;et=M.etag}
   else if(r.status===404){rt=null;h=null}
   else if(!r.ok)throw new Error('get '+r.status);
   else{rt=await r.text();et=r.headers.get('ETag')||'';h=await sha(rt)}
  }
  var B=M.base?JSON.parse(M.base):null,L=c.get(),lt=J(L),R=rt===null?null:rt===M.base?B:JSON.parse(rt),next;
  if(R&&R.v!==1)throw new Error('format');
  if(!R){if(c.empty(L))return 'vide';next=lt}
  else{
   /* juste après un envoi, GitHub peut relire une version d'avant : on ne revient jamais en arrière */
   if(B&&rt!==M.base&&(R.at||0)<(B.at||0)&&!force){R=B;rt=M.base;h=await sha(rt);et='';L=c.get();lt=J(L)}
   var ch=B?(L.at||0)!==(B.at||0):true;
   if(lt===rt){keep(rt,h,et);return got||'ok'}
   if(B&&!ch&&rt===M.base){keep(rt,h,et);return got||'ok'}
   if(B)next=!ch?rt:rt===M.base?lt:J(merge(B,L,R));
   else if(c.empty(L))next=rt;
   else if(c.empty(R))next=o.first?J(merge(null,L,R,'l')):lt;
   else if(o.first)next=J(merge(null,L,R,'r'));
   else next=(L.at||0)>(R.at||0)?J(merge(null,L,R,'l')):rt;
  }
  if(next!==lt){if(c.busy()&&!o.manual)return 'attente';c.adopt(next);got=next===rt?'recu':'fusion'}
  if(next===rt){keep(rt,h,et);return got||'ok'}
  var w=await put(c,c.path,next,h,o.msg);
  if(w.status===409||w.status===422){M.sha=null;M.etag='';if(rt!==null&&rt===M.base)force=i>0;continue}
  if(!w.ok)throw new Error('put '+w.status);
  keep(next,(await w.json()).content.sha);return got||'envoye';
 }
 throw new Error('conflit');
}
/* photos : une table {identifiant: image}. On garde seulement l'empreinte de chaque image comme base. */
function sigs(m){var o={};Object.keys(m).sort().forEach(function(k){var s=String(m[k]);o[k]=s.length+':'+s.slice(-12)});return o}
async function photos(c,o){
 var b=JSON.parse(rd(c.bk)||'{}'),l=c.get(),lost=!Object.keys(l).length&&Object.keys(b).length>0;
 if(!o.pull&&(lost||eq(sigs(l),b)))return;
 for(var i=0;i<4;i++){
  var r=await c.req('GET',c.path,null,true),h=null,R={};
  if(r.ok){var t=await r.text();h=await sha(t);R=JSON.parse(t)||{}}else if(r.status!==404)throw new Error('get '+r.status);
  l=c.get();if(!Object.keys(l).length)b={};
  var sl=sigs(l),sr=sigs(R),out={};
  Object.keys(Object.assign({},R,l)).forEach(function(k){var v=sl[k]===sr[k]?l[k]:sl[k]===b[k]?R[k]:sr[k]===b[k]?l[k]:(l[k]||R[k]);if(v!==undefined)out[k]=v});
  var so=sigs(out);if(!eq(so,sl))c.adopt(out);
  if(!eq(so,sr)){var w=await put(c,c.path,J(out),h,o.msg);if(w.status===409||w.status===422){await new Promise(function(k){setTimeout(k,700)});continue}if(!w.ok)throw new Error('put '+w.status)}
  wr(c.bk,J(so));return;
 }
 throw new Error('conflit photos');
}
window.SYNC={merge:merge,state:state,photos:photos,sha:sha};
})();
