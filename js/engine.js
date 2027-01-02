/* Dart – spelmotor. Ren regellogik utan DOM, så att den kan testas och återanvändas
   (turnering, TV-läge, datorspelare). Alla funktioner som ändrar matchen returnerar en händelse:
   {ev:"reject"|"dart"|"score"|"bust"|"leg"|"set"|"match", ...} */
(function(root){
"use strict";
var CN=[20,19,18,17,16,15,25];
function zeros(n){var a=[];while(a.length<n)a.push(0);return a}
function need(bestOf){return Math.ceil((bestOf||1)/2)}
function clone(x){return JSON.parse(JSON.stringify(x))}

/* ---------- kast och utgångar ---------- */
var SEGS=(function(){var a=[];for(var n=20;n>=1;n--){
  a.push({s:3*n,l:"T"+n,c:n===20?3:n===19?3.2:n===18?3.4:n===17?3.5:n>=15?3.9:4.6});
  a.push({s:2*n,l:"D"+n,d:1,c:4.5,f:({20:2,16:2,18:2.4,12:2.5,10:2.5,8:2.6,14:2.8,6:3,4:3.1,2:3.3,1:4})[n]||3.6});
  a.push({s:n,l:"S"+n,c:1})}
  a.push({s:50,l:"Bull",d:1,c:5,f:6},{s:25,l:"25",c:3});
  return a.sort(function(x,y){return y.s-x.s})})();
/* bästa väg till exakt noll med högst 1, 2 eller 3 pilar; kostnaden speglar hur svår vägen är */
function buildOuts(dbl){
  var t=[null,{},{},{}],k,r;
  SEGS.forEach(function(g){if(dbl&&!g.d)return;var c=dbl?g.f:g.c;if(!t[1][g.s]||c<t[1][g.s].c)t[1][g.s]={c:c,l:[g.l]}});
  for(k=2;k<=3;k++){
    for(r in t[k-1])t[k][r]=t[k-1][r];
    for(r=2;r<=180;r++)SEGS.forEach(function(g){var b=t[k-1][r-g.s];if(!b)return;var c=b.c+g.c+2.5;if(!t[k][r]||c<t[k][r].c-1e-9)t[k][r]={c:c,l:[g.l].concat(b.l)}});
  }
  return t}
var OUT={d:buildOuts(true),s:buildOuts(false)};
function checkout(rem,darts,dbl){
  if(darts===undefined)darts=3;if(dbl===undefined)dbl=true;
  var t=OUT[dbl?"d":"s"][darts],x=t&&t[rem];return x?x.l.join(" "):null}
/* de n lättaste vägarna ut, lättast först. Samma pilar i annan ordning räknas som en väg. */
function routes(rem,darts,dbl,n){
  var t=OUT[dbl?"d":"s"],L=[],have={};
  SEGS.forEach(function(g){var b;if(g.s===rem&&(!dbl||g.d))L.push({c:dbl?g.f:g.c,l:[g.l]});
    if(darts>1&&(b=t[darts-1][rem-g.s]))L.push({c:b.c+g.c+2.5,l:[g.l].concat(b.l)})});
  return L.sort(function(a,b){return Math.round((a.c-b.c)*1e6)}).filter(function(x){var k=x.l.slice(0,-1).sort().join()+"|"+x.l[x.l.length-1];if(have[k])return false;have[k]=1;return true}).slice(0,n).map(function(x){return x.l})}
/* hur svår den bästa utgången är; oändligt om ingen finns */
function outCost(rem,darts,dbl){var x=OUT[dbl?"d":"s"][darts][rem];return x?x.c:Infinity}
function outDarts(total,dbl){return [1,2,3].filter(function(k){return exact(total,k,dbl)})}
var EX={};
function exact(total,k,dbl){ /* går det att checka ut total på exakt k pilar? (miss räknas som 0) */
  var key=total+"|"+k+"|"+(dbl?1:0);if(key in EX)return EX[key];
  return EX[key]=!!OUT[dbl?"d":"s"][k][total]}
var POSS=(function(){var o={},v=[0].concat(SEGS.map(function(g){return g.s}));v.forEach(function(a){v.forEach(function(b){v.forEach(function(c){o[a+b+c]=1})})});return o})();
function possible(t){return POSS[t]===1}
function dartVal(d){return d.n===25?(d.m>=2?50:25):d.n*d.m}
function dartLab(d){return !d.n?"Miss":d.n===25?(d.m>=2?"Bull":"25"):["","S","D","T"][d.m]+d.n}
function turnSum(G){return (G.tn||[]).reduce(function(a,d){return a+dartVal(d)},0)}

/* ---------- match ---------- */
function mkp(type,start){
  if(type==="x01")return {rem:start,scored:0,turns:0,last:null,d:0};
  if(type==="cricket")return {m:{15:0,16:0,17:0,18:0,19:0,20:0,25:0},pts:0};
  return {t:1,h:0}}
function mkst(){return {d:0,s:0,n180:0,n140:0,n100:0,co:0,bl:0,lw:0,mk:0}}
function create(o){
  var n=o.names.length,first=(o.first||0)%n;
  return {v:2,type:o.type,start:o.start,dbl:!!o.dbl,fmt:{legs:o.legs||1,sets:o.sets||1},names:o.names.slice(),wins:(o.wins||zeros(n)).slice(),
    first:first,setIdx:0,legIdx:0,cur:first,darts:0,tn:[],legs:zeros(n),sets:zeros(n),st:o.names.map(mkst),over:false,win:-1,hist:[],log:[],
    p:o.names.map(function(){return mkp(o.type,o.start)})}}
var SNAP=["p","cur","darts","over","win","tn","legs","sets","st","setIdx","legIdx","wins"];
/* G.log = allt som matats in, i ordning. Räcker för att spela upp hela matchen igen (se replay).
   Poäng för hel omgång: "60", utgång på två pilar: "40/2". En pil: "T20", "S5", "S25", "D25" (bull), "M" (miss). Clock: "1" träff, "0" miss. Nästa spelare i förtid: "-".
   En match som påbörjades före 2.11 har ingen logg, hellre än en halv. */
function tok(n,m){return n?["","S","D","T"][m]+n:"M"}
function note(G,t){if(G.log)G.log.push(t)}
function snap(G){if(!G.hist)return;var s={};SNAP.forEach(function(k){s[k]=G[k]});if(G.log)s.ln=G.log.length;G.hist.push(JSON.stringify(s));if(G.hist.length>300)G.hist.shift()}
function undo(G){if(!G||!G.hist.length)return false;var s=JSON.parse(G.hist.pop());SNAP.forEach(function(k){if(s[k]!==undefined)G[k]=s[k]});if(G.log)G.log.length=s.ln||0;return true}
function next(G){G.cur=(G.cur+1)%G.p.length;G.darts=0;G.tn=[]}
function legWon(G,i){
  G.st[i].lw++;G.legs[i]++;G.darts=0;G.tn=[];
  var ev={ev:"leg",i:i};
  if(G.legs[i]>=need(G.fmt.legs)){
    G.sets[i]++;
    if(G.sets[i]>=need(G.fmt.sets)){G.over=true;G.win=i;G.wins[i]=(G.wins[i]||0)+1;ev.ev="match";return ev}
    ev.ev="set";ev.legs=G.legs.slice();G.legs=zeros(G.p.length);G.setIdx++;G.legIdx=0}
  else G.legIdx++;
  G.p=G.p.map(function(){return mkp(G.type,G.start)});
  G.cur=(G.first+G.setIdx+G.legIdx)%G.p.length; /* den som börjar turas om per leg och per set */
  return ev}
function commit(G,total,darts,bust){
  var i=G.cur,p=G.p[i],s=G.st[i],e;
  p.turns++;p.d+=darts;s.d+=darts;
  if(bust){p.last="Bust";next(G);return {ev:"bust",i:i}}
  p.rem-=total;p.scored+=total;p.last=total;s.s+=total;
  if(total===180)s.n180++;else if(total>=140)s.n140++;else if(total>=100)s.n100++;
  if(p.rem===0){s.co=Math.max(s.co,total);s.bl=s.bl?Math.min(s.bl,p.d):p.d;e=legWon(G,i)}
  else{next(G);e={ev:"score",i:i}}
  e.total=total;return e}
/* Hel omgång. darts = antal pilar vid utgång (3 om det inte anges). */
function submitTotal(G,t,darts){
  if(G.over||G.tn.length)return {ev:"reject",why:"state"};
  if(t!==Math.floor(t)||t<0||!possible(t))return {ev:"reject",why:"impossible"};
  var nr=G.p[G.cur].rem-t;
  if(nr===0&&!outDarts(t,G.dbl).length)return {ev:"reject",why:"checkout"};
  snap(G);note(G,t+(nr===0&&darts&&darts<3?"/"+darts:""));
  var bust=nr<0||(G.dbl&&nr===1);
  return commit(G,t,nr===0&&darts?darts:3,bust)}
/* En pil i taget. n = 0 (miss), 1–20 eller 25. m = 1, 2 eller 3. */
function throwDart(G,n,m){
  if(G.over||G.tn.length>2)return {ev:"reject",why:"state"};
  if(n===25&&m>2)return {ev:"reject",why:"impossible"};
  snap(G);
  var d={n:n,m:n?m:0};G.tn.push(d);note(G,tok(d.n,d.m));G.darts=G.tn.length;
  var tot=turnSum(G),nr=G.p[G.cur].rem-tot,isD=d.m===2;
  if(nr<0||(G.dbl&&(nr===1||(nr===0&&!isD))))return commit(G,tot,3,true);
  if(nr===0||G.tn.length===3)return commit(G,tot,G.tn.length,false);
  return {ev:"dart",i:G.cur}}
function cricketDart(G,num,mult){
  if(G.over)return {ev:"reject",why:"state"};
  snap(G);note(G,tok(num,mult));var i=G.cur,p=G.p[i];G.st[i].d++;
  if(num){var inc=num===25&&mult>2?2:mult,have=p.m[num],use=Math.min(3-have,inc),add=inc-use;p.m[num]=have+use;
    var open=G.p.some(function(q,j){return j!==i&&q.m[num]<3});
    G.st[i].mk+=use;
    if(add>0&&open){p.pts+=add*num;G.st[i].mk+=add}}
  G.darts++;
  if(CN.every(function(n){return p.m[n]>=3})&&G.p.every(function(q,j){return j===i||q.pts<=p.pts}))return legWon(G,i);
  if(G.darts>=3){next(G);return {ev:"next",i:i}}
  return {ev:"dart",i:i}}
function clockHit(G,hit){
  if(G.over)return {ev:"reject",why:"state"};
  snap(G);note(G,hit?"1":"0");var i=G.cur,p=G.p[i];G.st[i].d++;
  if(hit){p.h++;p.t++;G.st[i].mk++;if(p.t>21)return legWon(G,i)}
  G.darts++;
  if(G.darts>=3){next(G);return {ev:"next",i:i}}
  return {ev:"dart",i:i}}
/* Spela upp en sparad match från loggen. Ger matchen i sitt slutläge, eller null om loggen saknas eller inte stämmer. each(G, händelse) anropas efter varje steg. */
function replay(h,each){
  if(!h||typeof h.log!=="string"||!h.log||!h.fmt)return null;
  var G=create({type:h.type,start:h.start,dbl:h.dbl,legs:h.fmt.legs,sets:h.fmt.sets,names:h.names,first:h.first}),L=h.log.split(" "),i,t,d,e;G.hist=null; /* ingen ångrahistorik: då går det snabbt även med tusentals matcher */
  for(i=0;i<L.length;i++){
    if(G.over)return null;
    t=L[i];d=/^([SDT])(\d+)$/.exec(t);d=d?[+d[2],"_SDT".indexOf(d[1])]:t==="M"?[0,1]:null;
    e=t==="-"&&G.type!=="x01"?endTurn(G):G.type==="clock"?clockHit(G,t==="1"):G.type==="cricket"?(d?cricketDart(G,d[0],d[1]):null):d?throwDart(G,d[0],d[1]):/^\d+(\/[12])?$/.test(t)?submitTotal(G,parseInt(t,10),+t.split("/")[1]||3):null;
    if(!e||e.ev==="reject")return null;
    if(each)each(G,e)}
  G.hist=[];return G.over&&G.win===h.win?G:null}
function endTurn(G){snap(G);note(G,"-");var i=G.cur;next(G);return {ev:"next",i:i}}
function avg(st){return st&&st.d?st.s/st.d*3:null}

/* Pågående match från första versionen av appen: fyll på de nya fälten, även i ångrahistoriken. */
function upgradeGame(g){
  if(!g||g.v>=2)return g;
  var n=g.names.length;
  function fill(o){
    if(g.type==="x01")o.p.forEach(function(p){p.d=p.turns*3});
    o.tn=[];o.legs=zeros(n);o.sets=zeros(n);o.setIdx=0;o.legIdx=0;
    o.st=o.p.map(function(p){var s=mkst();if(g.type==="x01"){s.d=p.d;s.s=p.scored}else if(g.type==="clock")s.mk=p.h;return s});
    return o}
  fill(g);g.v=2;g.fmt={legs:1,sets:1};g.first=0;g.wins=g.wins||zeros(n);
  g.hist=(g.hist||[]).map(function(s){var o=fill(JSON.parse(s));o.wins=g.wins;return JSON.stringify(o)});
  return g}

var api={CN:CN,need:need,clone:clone,checkout:checkout,routes:routes,outCost:outCost,outDarts:outDarts,possible:possible,dartVal:dartVal,dartLab:dartLab,turnSum:turnSum,
  create:create,snap:snap,undo:undo,submitTotal:submitTotal,throwDart:throwDart,cricketDart:cricketDart,clockHit:clockHit,endTurn:endTurn,replay:replay,avg:avg,upgradeGame:upgradeGame};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.Engine=api;
})(typeof self!=="undefined"?self:this);
