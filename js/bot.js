/* Dart – datormotståndaren. Ren logik utan DOM.
   Varje kast är en punkt på en tavla med verkliga mått (mm): datorn siktar som en spelare skulle göra
   och träffar med en spridning som beror på nivån. Därför missar den som en människa, till exempel S5 bredvid T20. */
(function(root,E){
"use strict";
var N=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
/* sigma = spridning i mm, avg = ungefärligt snitt per tre pilar i 501 med dubbel ut (kalibrerat med simulering) */
var LEVELS=[null,
 {n:"Rookie",s:0,avg:28},{n:"Amateur",s:0,avg:40},{n:"Club player",s:0,avg:54},{n:"Pro",s:0,avg:72},{n:"Elite",s:0,avg:95}];
/* snitt → spridning, uppmätt med tests/kalibrera.js */
var CAL=/*CAL*/[[4.7,100],[6.9,80],[9.3,65],[12.1,54],[15.5,45],[18.5,38],[22.9,32],[28,27],[34.9,23],[40.6,20],[45.5,17.5],[53.7,15],[61.5,13],[70.3,11],[77.7,9.5],[86.9,8],[93.8,7]]/*END*/;
function sigmaFor(avg){
 if(avg<=CAL[0][0])return CAL[0][1];
 for(var i=1;i<CAL.length;i++)if(avg<=CAL[i][0]){var a=CAL[i-1],b=CAL[i],u=(avg-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u}
 return CAL[CAL.length-1][1]}
LEVELS.forEach(function(l){if(l)l.s=sigmaFor(l.avg)});
function gauss(R){var u=0;while(u===0)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R())}
function point(n,m){ /* siktpunkt */
 if(n===25)return [0,0];var r=m===3?103:m===2?166:134,a=N.indexOf(n)*18*Math.PI/180;return [r*Math.sin(a),-r*Math.cos(a)]}
function hitAt(x,y){
 var r=Math.sqrt(x*x+y*y);if(r<=6.35)return {n:25,m:2};if(r<=15.9)return {n:25,m:1};if(r>170)return {n:0,m:0};
 var a=Math.atan2(x,-y)*180/Math.PI,n=N[Math.floor(((a+369)%360)/18)];
 return {n:n,m:r>=162?2:r>=99&&r<=107?3:1}}
function parse(l){return l==="Bull"?{n:25,m:2}:l==="25"?{n:25,m:1}:{n:+l.slice(1),m:{S:1,D:2,T:3}[l[0]]}}
var SET=[];[20,19,18,17].forEach(function(n){SET.push({n:n,m:3})});for(var q=20;q>0;q--)SET.push({n:q,m:1});
function aimX01(rem,left,dbl){
 var c=E.checkout(rem,left,dbl);if(c)return parse(c.split(" ")[0]);
 if(rem>230)return {n:20,m:3};
 /* går inte att gå ut nu: lämna en så bra utgång som möjligt */
 var best=null,bc=1e9;SET.forEach(function(t){var r=rem-t.n*t.m;if(r<2)return;var k=E.outCost(r,3,dbl);if(k<bc-1e-9){bc=k;best=t}});
 return best||{n:rem>62?20:1,m:rem>62?3:1}}
function aimCricket(G){
 var me=G.p[G.cur],op=G.p.filter(function(_,i){return i!==G.cur}),lead=me.pts-Math.max.apply(null,op.map(function(p){return p.pts}).concat([0]));
 var open=E.CN.filter(function(n){return me.m[n]<3}),score=E.CN.filter(function(n){return me.m[n]>=3&&op.some(function(p){return p.m[n]<3})});
 var n=score.length&&(lead<0||!open.length)?score[0]===25&&score.length>1?score[1]:score[0]:open[0];
 if(n===undefined)n=25;
 return {n:n,m:n===25?2:3}}
function aim(G){return G.type==="x01"?aimX01(G.p[G.cur].rem-E.turnSum(G),3-G.tn.length,G.dbl):G.type==="cricket"?aimCricket(G):{n:G.p[G.cur].t>20?25:G.p[G.cur].t,m:1}}
/* Formen varierar mellan leg och mellan omgångar, så att samma nivå kan ha både bra och dåliga stunder. */
function form(R){return Math.exp(gauss(R)*.09)}
function toss(G,bot,R){
 R=R||Math.random;var leg=G.setIdx+"."+G.legIdx,turn=G.type==="x01"?G.tn.length===0:G.darts===0;
 if(bot.leg!==leg){bot.leg=leg;bot.f=form(R)}
 if(turn||!bot.v)bot.v=Math.exp(gauss(R)*.12);
 var t=aim(G),p=point(t.n,t.m),s=bot.s*bot.f*bot.v,x=p[0]+gauss(R)*s*.94,y=p[1]+gauss(R)*s*1.06,h=hitAt(x,y);
 return {x:x,y:y,n:h.n,m:h.m,aim:t}}
/* Kastar i den match som skickas in och returnerar motorns händelse. */
function apply(G,h){
 if(G.type==="x01")return E.throwDart(G,h.n,h.m);
 if(G.type==="cricket")return E.cricketDart(G,E.CN.indexOf(h.n)>=0?h.n:0,h.m||1);
 return E.clockHit(G,h.n===(G.p[G.cur].t>20?25:G.p[G.cur].t))}
/* Anpassad nivå. H = spelarens senaste resultat, nyast sist: {a: snitt eller null, w: 1/0 mot den anpassade datorn eller null} */
function adapt(H){
 var A=H.filter(function(h){return h.a!==null}).slice(-10),w=0,s=0;
 A.forEach(function(h,i){var k=i+3;s+=h.a*k;w+=k});
 var base=w?s/w:LEVELS[2].avg*.85,adj=0;
 H.filter(function(h){return h.w!==null&&h.w!==undefined}).slice(-5).forEach(function(h){adj+=h.w?.04:-.04});
 return {avg:Math.max(18,Math.min(100,base*(1+adj))),known:w>0}}
function make(level,avg){return {l:level,s:level==="a"?sigmaFor(avg):LEVELS[level].s,avg:Math.round(level==="a"?avg:LEVELS[level].avg)}}
var api={LEVELS:LEVELS,sigmaFor:sigmaFor,point:point,hitAt:hitAt,aim:aim,aimX01:aimX01,toss:toss,apply:apply,adapt:adapt,make:make,name:function(l){var n=l==="g"?"Ghost":l==="a"?"Shadow":LEVELS[l].n;return root.T?root.T(n):n}};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartBot=api;
})(typeof self!=="undefined"?self:this,typeof require==="function"&&typeof module!=="undefined"?require("./engine.js"):self.Engine);
