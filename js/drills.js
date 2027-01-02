/* Dart – övningar. Ren logik utan DOM. Ett pass är bara en rad tecken (L), ett per inmatning; allt annat räknas fram med run().
   Därför är ångra = ta bort sista tecknet, och sparade pass kan alltid räknas om. */
(function(root){
"use strict";
function dbls(){var a=[];for(var n=1;n<=20;n++)a.push("D"+n);a.push("Bull");return a}
function trebles(){var a=[];[20,19,18,17,16,15].forEach(function(n){a.push("T"+n,"T"+n,"T"+n)});return a}
/* kind: hits = antal träff på tre pilar (0–3), dart = en pil i taget, fin = vilken omgång utgången togs (0 = missade).
   unit: p = poäng, % = träffprocent, out = utgång, t = omgångar per leg. lo = lägre är bättre. */
var D=[
 {id:"bob",kind:"hits",T:dbls(),unit:"p"},
 {id:"c121",kind:"fin",n:10,max:3,unit:"out"},
 {id:"c170",kind:"fin",n:5,max:9,unit:"t",lo:true},
 {id:"dbl",kind:"hits",T:dbls(),unit:"%"},
 {id:"tre",kind:"hits",T:trebles(),unit:"%"},
 {id:"d100",kind:"dart",n:100,aim:"T20",keys:{M:0,S:20,D:40,T:60},unit:"p"},
 {id:"bull",kind:"dart",n:30,aim:"Bull",keys:{M:0,S:25,D:50},unit:"p"}],BY={};
D.forEach(function(d){BY[d.id]=d});
function val(t){return t==="Bull"?50:+t.slice(1)*{D:2,T:3}[t[0]]}
/* i = nästa inmatning, n = totalt, aim = mål nu, v = resultat, h/d = träffar och pilar (eller lyckade och försök), by = per mål, over, ok = giltig rad */
function run(id,L){
 var q=BY[id];if(!q||typeof L!=="string")return null;
 var n=q.T?q.T.length:q.n,s={i:0,n:n,v:0,h:0,d:0,by:{},over:false,tn:[],aim:null},c,k,t,b,sum=0;
 if(id==="bob")s.v=27;if(id==="c121")s.goal=121;if(id==="c170")s.goal=170;
 for(k=0;k<L.length;k++){
  if(s.over)return null;c=L[k];
  if(q.kind==="hits"){
   if(!/[0-3]/.test(c))return null;c=+c;t=q.T[s.i];b=s.by[t]||(s.by[t]=[0,0]);b[0]+=c;b[1]+=3;s.h+=c;s.d+=3;
   if(id==="bob"){s.v+=c?c*val(t):-val(t);s.add=c?c*val(t):-val(t);if(s.v<=0){s.v=0;s.out=t;s.over=true}}}
  else if(q.kind==="dart"){
   if(!q.keys.hasOwnProperty(c))return null;s.d++;if(q.keys[c])s.h++;s.v+=q.keys[c];s.by[c]=(s.by[c]||0)+1;if(s.i%3===0)s.tn=[];s.tn.push(c)}
  else{
   if(!/\d/.test(c)||+c>q.max)return null;c=+c;s.d++;if(c)s.h++;
   if(id==="c121"){if(c){s.v=Math.max(s.v,s.goal);s.goal++}else s.goal=Math.max(121,s.goal-1)}
   else sum+=c||q.max+1}
  s.i++;if(s.i>=n)s.over=true}
 if(q.unit==="%")s.v=s.d?s.h/s.d*100:0;
 if(id==="c170")s.v=s.i?sum/s.i:0;
 if(q.kind==="dart"&&s.tn.length===3&&!s.over)s.tn=[];
 if(!s.over)s.aim=q.T?q.T[s.i]:q.aim||null;
 return s}
function pc(s){return s.d?s.h/s.d*100:0}
function better(id,a,b){return BY[id].lo?a<b:a>b}
function valid(x){var s=x&&typeof x==="object"&&typeof x.id==="string"&&x.t>0?run(x.d,x.L):null;return !!(s&&s.over)}
/* en spelares pass i en övning, äldst först: [{t, v, p}] */
function series(H,id,pid){return H.filter(function(x){return x.d===id&&(x.pid||null)===(pid||null)}).sort(function(a,b){return a.t-b.t}).map(function(x){var s=run(id,x.L);return {id:x.id,t:x.t,v:s.v,p:pc(s),s:s}})}
function best(R,id){return R.reduce(function(a,x){return !a||better(id,x.v,a.v)?x:a},null)}
/* träffar per dubbel eller trippel över alla pass: [{k, h, d}], sämst först. Minst nio pilar krävs. */
function weak(H,pid,c){var m={};H.forEach(function(x){if((x.pid||null)!==(pid||null)||BY[x.d].kind!=="hits")return;var b=run(x.d,x.L).by;Object.keys(b).forEach(function(k){if(k[0]!==c&&!(c==="D"&&k==="Bull"))return;var o=m[k]||(m[k]={k:k,h:0,d:0});o.h+=b[k][0];o.d+=b[k][1]})});
 return Object.keys(m).map(function(k){return m[k]}).filter(function(o){return o.d>=9}).sort(function(a,b){return a.h/a.d-b.h/b.d||b.d-a.d})}
/* Råd ur spelarens egna matcher. q = DartTurns.deep, avg = snitt. Ger högst två: {d: övning, k: skäl, a: tal}. Inga råd utan underlag. */
function advise(q,avg,H,pid){
 var A=[],o=q.out.d,r,last={};
 if(q.m>=3&&avg!==null){
  if(o[1]>=10&&(r=o[0]/o[1])<avg/225)A.push({d:"dbl",k:"out",a:[Math.round(r*100)],w:1-r/(avg/225)});
  if(q.f9!==null&&q.f9<avg+1)A.push({d:"d100",k:"f9",a:[q.f9,avg],w:.3});
  if(q.n>=20&&(r=q.dist[0]/q.n)>.4)A.push({d:"tre",k:"low",a:[Math.round(r*100)],w:r-.1})}
 A.sort(function(a,b){return b.w-a.w});
 var w=weak(H,pid,"D")[0];if(w&&w.h/w.d<.12)A.push({d:"bob",k:"weak",a:[w.k,w.h,w.d]});
 if(!A.length&&q.m>=3){H.forEach(function(x){if((x.pid||null)===(pid||null))last[x.d]=Math.max(last[x.d]||0,x.t)});
  A.push({d:D.map(function(x){return x.id}).sort(function(a,b){return (last[a]||0)-(last[b]||0)})[0],k:"old",a:[]})}
 return A.slice(0,2)}
/* ---------- Ghost Mode: spelarens egna vunna leg, med omgångarna som de kastades ---------- */
function ghosts(H,k,turns,key){
 var R=[];H.forEach(function(h){
  var i=h.names.map(function(_,j){return key(h,j)}).indexOf(k),V=i<0?null:turns(h);if(!V)return;var L={};
  V.forEach(function(v){if(v.i===i)(L[v.l]||(L[v.l]=[])).push(v)});
  Object.keys(L).forEach(function(l){var x=L[l];if(x[x.length-1].o)R.push({id:h.id+"/"+l,t:h.t,start:h.start,dbl:!!h.dbl,d:x.reduce(function(a,v){return a+v.d},0),q:x.map(function(v){return [v.t,v.d]})})})});
 return R.sort(function(a,b){return b.t-a.t})}
var api={D:D,BY:BY,run:run,pc:pc,better:better,valid:valid,series:series,best:best,weak:weak,advise:advise,ghosts:ghosts};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartDrills=api;
})(typeof self!=="undefined"?self:this);
