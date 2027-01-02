/* Dart – statistik. Rena funktioner över matchhistoriken; inget här ändrar skärmen eller sparar något.
   En spelare känns igen på sitt id (pid) om matchen har ett, annars på namnet. */
(function(root){
"use strict";
function low(n){return String(n==null?"":n).trim().toLowerCase()}
function guest(n){return !low(n)||/^(spelare|player|spieler) \d+$/.test(low(n))}
function key(h,i){return h.pid&&h.pid[i]?h.pid[i]:"n:"+low(h.names[i])}
function isBot(h,i){return !!(h.pid&&h.pid[i]&&/^bot:/.test(h.pid[i]))}
function hasBot(h){return h.names.some(function(_,i){return isBot(h,i)})}
function byName(P,n){n=low(n);return P.filter(function(p){return low(p.n)===n})[0]||null}
function uid(){return "p"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
/* koppla äldre matcher utan id till spelaren med samma namn */
function link(H,p){var c=0,n=low(p.n);H.forEach(function(h){h.names.forEach(function(x,i){if(low(x)===n&&!(h.pid&&h.pid[i])){if(!h.pid)h.pid=h.names.map(function(){return null});h.pid[i]=p.id;c++}})});return c}
function unlink(H,p){H.forEach(function(h){if(h.pid)h.pid.forEach(function(x,i){if(x===p.id){h.pid[i]=null;h.names[i]=p.n}})})}
function ensure(P,H,name){if(guest(name))return null;var p=byName(P,name);if(!p){p={id:uid(),n:String(name).trim(),t:Date.now()};P.push(p);link(H,p)}return p}
function fromHistory(H){var P=[];H.forEach(function(h){h.names.forEach(function(n,i){if(!isBot(h,i))ensure(P,H,n)})});return P}
function blank(k,n){return {k:k,n:n,p:0,w:0,all:0,d:0,s:0,n180:0,n140:0,n100:0,co:0,best:null,bl:{},m180:0,run:0,maxrun:0,cd:0,mk:0,mpr:null,elo:1000,vb:{},last:0,ser:[]}}
/* Allt om alla spelare, i tidsordning. Matcher ensam eller mot datorn räknas i snitt och rekord men inte i vinster och ranking. */
function compute(H,P,type){
 var S={},nm={};(P||[]).forEach(function(p){nm[p.id]=p.n});
 H.slice().sort(function(a,b){return a.t-b.t}).forEach(function(h){
  if(type&&type!=="alla"&&h.type!==type)return;
  var bots=h.names.map(function(_,i){return i}).filter(function(i){return isBot(h,i)}),multi=h.names.length>1&&!bots.length,L=h.names.map(function(n,i){if(isBot(h,i))return null;var k=key(h,i),s=S[k]||(S[k]=blank(k,n));s.n=nm[k]||n;return s});
  L.forEach(function(s,i){
   if(!s)return;
   bots.forEach(function(b){if(h.win!==i&&h.win!==b)return;var k=h.pid[b].slice(4),v=s.vb[k]||(s.vb[k]=[0,0]);v[h.win===i?0:1]++});
   s.all++;s.last=h.t;
   if(multi){s.p++;if(i===h.win){s.w++;s.run++;s.maxrun=Math.max(s.maxrun,s.run)}else s.run=0}
   var a=null,x=h.st&&h.st[i];
   if(x&&h.type==="x01"&&x.d){
    a=x.s/x.d*3;s.d+=x.d;s.s+=x.s;s.n180+=x.n180;s.n140+=x.n140;s.n100+=x.n100;s.co=Math.max(s.co,x.co||0);s.m180=Math.max(s.m180,x.n180);
    if(s.best===null||a>s.best)s.best=a;
    if(x.bl)s.bl[h.start]=s.bl[h.start]?Math.min(s.bl[h.start],x.bl):x.bl}
   if(x&&h.type==="cricket"&&x.d){s.cd+=x.d;s.mk+=x.mk;var q=x.mk/x.d*3;if(s.mpr===null||q>s.mpr)s.mpr=q}
   s.ser.push({t:h.t,id:h.id,a:a,w:multi?(i===h.win?1:0):null,wp:multi?s.w/s.p*100:null,b:bots.length&&/a$/.test(h.pid[bots[0]])?(h.win===i?1:h.win===bots[0]?0:null):null})});
  /* ranking: Elo. Vinnaren möter var och en av de andra; tillfälliga "Spelare 1" räknas inte. */
  if(multi&&!guest(h.names[h.win])){var W=L[h.win],o=L.filter(function(s,i){return i!==h.win&&s!==W&&!guest(h.names[i])}),r=W.elo,g=0;
   o.forEach(function(s){var e=32/o.length*(1-1/(1+Math.pow(10,(s.elo-r)/400)));s.elo-=e;g+=e});W.elo+=g}});
 return S}
function avg(s){return s&&s.d?s.s/s.d*3:null}
function rank(S,by){
 var L=Object.keys(S).map(function(k){return S[k]}).filter(function(s){return by==="wins"?s.all:s.k.indexOf("n:")!==0||!guest(s.n)}),n=function(a,b){return low(a.n)<low(b.n)?-1:1};
 if(by==="avg")return L.filter(function(s){return s.d}).sort(function(a,b){return avg(b)-avg(a)||n(a,b)});
 if(by==="wins")return L.sort(function(a,b){return b.w-a.w||(b.p?b.w/b.p:0)-(a.p?a.w/a.p:0)||b.p-a.p||n(a,b)});
 return L.filter(function(s){return s.p}).sort(function(a,b){return Math.round(b.elo)-Math.round(a.elo)||b.w-a.w||n(a,b)})}
/* Inbördes möten: matcher där båda var med och en av dem vann. */
function versus(H,a,b){
 var r={w:[0,0],m:[],st:[{d:0,s:0,n180:0,n140:0,n100:0,co:0},{d:0,s:0,n180:0,n140:0,n100:0,co:0}]};
 H.forEach(function(h){if(hasBot(h))return;var ks=h.names.map(function(_,i){return key(h,i)}),i=[ks.indexOf(a),ks.indexOf(b)];if(i[0]<0||i[1]<0||(h.win!==i[0]&&h.win!==i[1]))return;
  r.w[h.win===i[0]?0:1]++;r.m.push(h);
  if(h.type==="x01"&&h.st)i.forEach(function(x,j){var s=h.st[x],o=r.st[j];if(!s)return;["d","s","n180","n140","n100"].forEach(function(f){o[f]+=s[f]});o.co=Math.max(o.co,s.co||0)})});
 r.m.sort(function(x,y){return y.t-x.t});return r}
function opponents(H,k){var o={};H.forEach(function(h){var ks=h.names.map(function(_,i){return key(h,i)});if(ks.indexOf(k)<0)return;ks.forEach(function(x,i){if(x!==k&&!isBot(h,i)&&!guest(h.names[i]))o[x]=1})});
 return Object.keys(o).map(function(x){return {k:x,r:versus(H,k,x)}}).filter(function(x){return x.r.m.length}).sort(function(a,b){return b.r.m.length-a.r.m.length})}
/* Läs in säkerhetskopia: lägger till det som saknas, tar aldrig bort eller skriver över. */
function merge(H,P,d){
 if(!d||d.app!=="dart"||!Array.isArray(d.hist)||!Array.isArray(d.players))return null;
 var map={},np=0,nh=0,have={};
 d.players.forEach(function(p){if(!p||typeof p.id!=="string"||guest(p.n))return;
  var e=P.filter(function(x){return x.id===p.id})[0]||byName(P,p.n);
  if(!e){e={id:p.id,n:String(p.n).slice(0,20),t:+p.t||0};P.push(e);np++}
  if(!e.img&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(p.img||""))e.img=p.img;
  map[p.id]=e.id});
 H.forEach(function(h){have[h.id]=1});
 d.hist.forEach(function(h){
  if(!h||typeof h.id!=="string"||h.id==="*"||have[h.id]||!Array.isArray(h.names)||!h.names.length||!(h.win>=0&&h.win<h.names.length)||!(+h.t>0)||["x01","cricket","clock"].indexOf(h.type)<0)return;
  h=JSON.parse(JSON.stringify(h));h.names=h.names.map(String);if(h.pid)h.pid=h.names.map(function(_,i){return isBot(h,i)?h.pid[i]:map[h.pid[i]]||null});if(h.log!==undefined&&!(typeof h.log==="string"&&/^[\dSDTM\/ -]*$/.test(h.log)))delete h.log;have[h.id]=1;H.push(h);nh++});
 H.sort(function(a,b){return a.t-b.t});P.forEach(function(p){link(H,p)});
 return {players:np,matches:nh,map:map}}
var api={low:low,guest:guest,key:key,isBot:isBot,byName:byName,uid:uid,link:link,unlink:unlink,ensure:ensure,fromHistory:fromHistory,compute:compute,avg:avg,rank:rank,versus:versus,opponents:opponents,merge:merge};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartStats=api;
})(typeof self!=="undefined"?self:this);
