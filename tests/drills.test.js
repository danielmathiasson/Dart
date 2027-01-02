// Kör: node --test tests/*.test.js
const test=require("node:test"),a=require("node:assert/strict"),D=require("../js/drills.js"),T=require("../js/turns.js"),S=require("../js/stats.js"),E=require("../js/engine.js"),B=require("../js/bot.js");
const P=(d,L,t,pid)=>({id:"t"+d+t,d,L,t,pid:pid||"pa"});
test("Bob's 27: träffar, missar och slut på noll, mot handräknat facit",()=>{
 let s=D.run("bob","1");a.equal(s.v,29);s=D.run("bob","10");a.equal(s.v,25);s=D.run("bob","103");a.equal(s.v,43);a.equal(s.aim,"D4");
 s=D.run("bob","00000");a.ok(s.over);a.equal(s.v,0);a.equal(s.out,"D5"); // 27-2-4-6-8=7, sedan -10
 a.equal(D.run("bob","000000"),null);s=D.run("bob","3".repeat(21));a.equal(s.v,1437);a.ok(s.over);a.equal(D.pc(s),100)});
test("121: målet höjs och sänks, aldrig under 121",()=>{let s=D.run("c121","");a.equal(s.goal,121);a.equal(D.run("c121","0").goal,121);s=D.run("c121","110");a.equal(s.goal,122);a.equal(s.v,122);s=D.run("c121","1".repeat(10));a.ok(s.over);a.equal(s.v,130);a.equal(D.run("c121","0000000000").v,0);a.equal(D.run("c121","4"),null);for(let g=121;g<=130;g++)a.ok(E.checkout(g,3,true),g)});
test("170: snitt på omgångar, missat leg räknas som tio",()=>{const s=D.run("c170","34506");a.equal(s.v,28/5);a.equal(s.h,4);a.ok(s.over);a.ok(D.better("c170",4,5))});
test("dubblar och tripplar: procent och träffar per mål",()=>{let s=D.run("dbl","1".repeat(21));a.equal(Math.round(s.v*10),333);a.equal(s.d,63);a.deepEqual(s.by.Bull,[1,3]);s=D.run("tre","210");a.deepEqual(s.by.T20,[3,9]);a.equal(s.aim,"T19");a.equal(D.run("tre","0".repeat(18)).d,54)});
test("100 pilar och bullseye: poäng, omgång och slut",()=>{let s=D.run("d100","TSMD");a.equal(s.v,120);a.deepEqual(s.tn,["D"]);a.deepEqual(D.run("d100","TSM").tn,[]);s=D.run("d100","S".repeat(100));a.equal(s.v,2000);a.ok(s.over);a.equal(D.run("d100","S".repeat(101)),null);s=D.run("bull","DSM".repeat(10));a.equal(s.v,750);a.equal(s.h,20);a.equal(D.run("bull","T"),null)});
test("bara avslutade och riktiga pass är giltiga",()=>{a.ok(D.valid(P("bob","00000",1)));for(const x of[P("bob","1",1),P("bob","<b>",1),P("x","1",1),P("bob","00000",0),{},null,Object.assign(P("bob","00000",1),{id:5}),P("toString","1",1)])a.ok(!D.valid(x))});
test("rekord, serie per spelare och svaga dubblar",()=>{const H=[P("c170","55555",2),P("c170","33333",1),P("c170","11111",3,"pb")],R=D.series(H,"c170","pa");a.deepEqual(R.map(x=>x.v),[3,5]);a.equal(D.best(R,"c170").v,3);
 const W=[1,2,3].map(t=>P("dbl","0"+"1".repeat(20),t));a.deepEqual(D.weak(W,"pa","D")[0],{k:"D1",h:0,d:9});a.equal(D.weak(W.slice(0,2),"pa","D").length,0)});
test("råd: inget utan underlag, annars med skäl ur siffrorna",()=>{const q=o=>Object.assign({m:5,n:100,f9:60,dist:[20,20,40,15,4,1],out:{d:[5,20],s:[0,0]}},o);a.deepEqual(D.advise(q({m:2}),50,[],"pa"),[]);
 a.deepEqual(D.advise(q({out:{d:[1,20],s:[0,0]}}),50,[],"pa").map(x=>[x.d,x.a[0]]),[["dbl",5]]);a.equal(D.advise(q({f9:50}),50,[],"pa")[0].d,"d100");a.equal(D.advise(q({dist:[60,20,10,5,4,1]}),50,[],"pa")[0].d,"tre");a.equal(D.advise(q({}),50,[],"pa")[0].k,"old");a.ok(D.advise(q({f9:40,dist:[60,0,0,0,0,0],out:{d:[0,20],s:[0,0]}}),50,[],"pa").length===2)});
test("Ghost: vunna leg ger exakt samma poäng och pilar när de spelas upp",()=>{let s=9;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let n=0;n<25;n++){const G=E.create({type:"x01",start:[301,501][n%2],dbl:n%3>0,names:["Ada","Bo"],legs:5,first:n%2}),b=[B.make(4),B.make(3)];while(!G.over)B.apply(G,B.toss(G,b[G.cur],R));
  const h={id:"g"+n,t:n+1,type:"x01",start:G.start,dbl:G.dbl,names:G.names,pid:["pa","pb"],win:G.win,fmt:G.fmt,first:G.first,log:G.log.join(" ")},L=D.ghosts([h],"pa",T.visits,S.key);a.equal(L.length,G.st[0].lw);
  if(L.length)a.equal(Math.min(...L.map(x=>x.d)),G.st[0].bl);
  for(const g of L){const M=E.create({type:"x01",start:g.start,dbl:g.dbl,names:["x"]});for(const v of g.q){a.ok(!M.over);a.notEqual(E.submitTotal(M,v[0],v[1]).ev,"reject")}a.ok(M.over);a.equal(M.st[0].d,g.d)}}});
test("Ghost-matcher räknas som mot datorn",()=>{const h={id:"x",t:1,type:"clock",names:["Ada","Ghost"],pid:["pa","bot:g"],win:0},C=S.compute([h],[{id:"pa",n:"Ada"}]);a.equal(C.pa.p,0);a.equal(C.pa.all,1);a.deepEqual(C.pa.vb.g,[1,0]);a.equal(Object.keys(C).length,1)});
