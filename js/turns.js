/* Dart – statistik ur sparade omgångar (h.log, från 2.11). Rena funktioner. Allt räknas ur en exakt uppspelning av matchen;
   en match utan logg räknas aldrig med, så inga värden gissas. */
(function(root){
"use strict";
var node=typeof module!=="undefined"&&module.exports,E=node?require("./engine.js"):root.Engine,ST=node?require("./stats.js"):root.DartStats,MEM={};
/* En match som lista av omgångar: i = spelare, l = leg i ordning, t = poäng (0 vid bust), d = pilar, r = kvar före omgången, b = bust, o = gick ut. */
function visits(h){
 if(!h||h.type!=="x01"||!h.log)return null;
 var m=MEM[h.id];if(m&&m.g===h.log)return m.v;
 var n=h.names.length,rem=[],pd=[],V=[],leg=0,i;for(i=0;i<n;i++){rem.push(h.start);pd.push(0)}
 var G=E.replay(h,function(G,e){
  if(e.ev==="dart")return;
  var i=e.i,out=e.ev==="leg"||e.ev==="set"||e.ev==="match",b=e.ev==="bust";
  V.push({i:i,l:leg,t:b?0:e.total,d:G.st[i].d-pd[i],r:rem[i],b:b,o:out});pd[i]=G.st[i].d;
  if(out){leg++;rem=rem.map(function(){return h.start})}else if(!b)rem[i]-=e.total});
 if(!G)V=null;MEM[h.id]={g:h.log,v:V};return V}
var BUCK=[0,40,60,100,140,180];
function bucket(t){for(var i=BUCK.length-1;i>0;i--)if(t>=BUCK[i])return i;return 0}
/* Allt för en spelare. f9 = de tre första omgångarna i varje leg, dist = omgångar per poängnivå, out = [tagna, möjliga] för dubbel och rak utgång. */
function deep(H,k){
 var r={m:0,n:0,f9:null,dist:BUCK.map(function(){return 0}),out:{d:[0,0],s:[0,0]},by:{}},S=0,D=0;
 H.forEach(function(h){
  var i=h.names.map(function(_,j){return ST.key(h,j)}).indexOf(k),V=i<0?null:visits(h);if(!V)return;
  var c={},s=0,d=0,o=r.out[h.dbl?"d":"s"];r.m++;
  V.forEach(function(v){if(v.i!==i)return;r.n++;r.dist[bucket(v.t)]++;
   c[v.l]=(c[v.l]||0)+1;if(c[v.l]<=3){s+=v.t;d+=v.d}
   if(E.checkout(v.r,3,!!h.dbl)){o[1]++;if(v.o)o[0]++}});
  S+=s;D+=d;if(d)r.by[h.id]=s/d*3});
 if(D)r.f9=S/D*3;return r}
var DAYS={w:7,m:30,y:365};
/* matcher i perioden, och i lika lång tid före den */
function period(H,p,now){var d=DAYS[p]*864e5;if(!d)return {cur:H,prev:null};return {cur:H.filter(function(h){return h.t>now-d}),prev:H.filter(function(h){return h.t<=now-d&&h.t>now-2*d})}}
var api={visits:visits,deep:deep,period:period,BUCK:BUCK};
if(node)module.exports=api;else root.DartTurns=api;
})(typeof self!=="undefined"?self:this);
