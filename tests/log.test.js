// Kör: node --test tests/*.test.js
const test=require("node:test"),a=require("node:assert/strict"),E=require("../js/engine.js"),B=require("../js/bot.js"),T=require("../js/stats.js");
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const rec=G=>({id:"h1",t:1,type:G.type,start:G.start,dbl:G.dbl,names:G.names,win:G.win,fmt:G.fmt,first:G.first,log:G.log.join(" ")});
const same=(R,G)=>{for(const k of["p","st","legs","sets","win","cur","setIdx","legIdx"])a.deepEqual(R[k],G[k],k)};
/* spelar en hel match med slumpade inmatningssätt, ångringar och avbrutna omgångar */
function play(type,o,R){
 const G=E.create(Object.assign({type,start:301,names:["Ada","Bo","Cia"].slice(0,o.n),first:o.first,legs:o.legs,sets:o.sets,dbl:o.dbl},{})),b=B.make(5);let n=0;
 while(!G.over&&n++<20000){
  if(R()<.05&&G.hist.length){for(let i=0;i<1+R()*4;i++)E.undo(G);continue}
  if(type!=="x01"&&R()<.03){E.endTurn(G);continue}
  if(type==="x01"&&!G.tn.length&&R()<.5){const t=Math.floor(R()*181),rem=G.p[G.cur].rem,k=E.outDarts(rem,G.dbl);if(k.length&&R()<.5)E.submitTotal(G,rem,k[Math.floor(R()*k.length)]);else E.submitTotal(G,t);continue}
  B.apply(G,B.toss(G,b,R))}
 a.ok(G.over);return G}
test("loggen går att spela upp till exakt samma match",()=>{const R=rng(7);for(const type of["x01","cricket","clock"])for(let i=0;i<40;i++){const G=play(type,{n:1+i%3,first:i%2,legs:[1,3,5][i%3],sets:i%4?1:3,dbl:!!(i%2)},R),x=E.replay(JSON.parse(JSON.stringify(rec(G))));a.ok(x,type+i);same(x,G)}});
test("ångra tar bort ur loggen, även efter att matchen sparats och lästs in",()=>{let G=E.create({type:"x01",start:301,names:["Ada","Bo"]});E.submitTotal(G,60);E.throwDart(G,25,1);E.throwDart(G,25,2);a.deepEqual(G.log,["60","S25","D25"]);G=JSON.parse(JSON.stringify(G));E.undo(G);E.undo(G);a.deepEqual(G.log,["60"]);E.submitTotal(G,25);a.deepEqual(G.log,["60","25"])});
test("avvisade kast hamnar inte i loggen",()=>{const G=E.create({type:"x01",start:301,names:["Ada"]});E.submitTotal(G,179);a.deepEqual(G.log,[])});
test("match från äldre version får ingen halv logg",()=>{const G=E.create({type:"x01",start:301,names:["Ada"]});delete G.log;E.submitTotal(G,60);E.undo(G);E.submitTotal(G,100);a.equal(G.log,undefined);a.equal(G.p[0].rem,201)});
test("trasig logg ger null, aldrig fel siffror",()=>{const G=play("x01",{n:2,first:0,legs:1,sets:1,dbl:true},rng(3)),h=rec(G);for(const log of["","x","60 60",h.log+" 60","-",null,5])a.equal(E.replay(Object.assign({},h,{log})),null);a.equal(E.replay(Object.assign({},h,{win:1-h.win})),null);a.equal(E.replay(null),null)});
test("säkerhetskopia: loggen följer med, skräp i den tas bort",()=>{const G=play("x01",{n:2,first:1,legs:3,sets:1,dbl:true},rng(5)),h=rec(G),H=[];T.merge(H,[],{app:"dart",players:[],hist:[h,Object.assign({},h,{id:"h2",log:"<img>"})]});a.equal(H[0].log,h.log);a.equal(H[1].log,undefined);same(E.replay(H[0]),G)});
