// Kör: node --test tests/engine.test.js
const test=require("node:test"),a=require("node:assert/strict"),E=require("../js/engine.js"),S=require("../js/store.js");
const x=o=>E.create(Object.assign({type:"x01",start:501,dbl:true,names:["A","B"]},o));
const rem=(G,...r)=>r.forEach((v,i)=>{G.p[i].rem=v});
const strip=G=>{const c=E.clone(G);delete c.hist;return c};

test("poängräkning och spelarbyte",()=>{const G=x({names:["A","B","C"]});
 a.equal(E.submitTotal(G,60).ev,"score");a.equal(G.p[0].rem,441);a.equal(G.cur,1);E.submitTotal(G,180);E.submitTotal(G,0);a.equal(G.cur,0);a.equal(G.st[1].n180,1)});
test("omöjliga poäng avvisas utan att matchen ändras",()=>{const G=x(),b=strip(G);
 for(const t of [163,166,169,172,173,175,176,178,179,181,-1,1.5])a.equal(E.submitTotal(G,t).ev,"reject",String(t));a.deepEqual(strip(G),b);a.equal(G.hist.length,0)});
test("bust: över noll, och 1 kvar vid dubbel ut",()=>{let G=x();rem(G,40,40);a.equal(E.submitTotal(G,41).ev,"bust");a.equal(G.p[0].rem,40);a.equal(E.submitTotal(G,39).ev,"bust");a.equal(G.cur,0);
 G=x({dbl:false});rem(G,40);a.equal(E.submitTotal(G,39).ev,"score");a.equal(G.p[0].rem,1)});
test("bust pil för pil återställer hela omgången och avslutar den",()=>{const G=x();rem(G,50);E.throwDart(G,20,1);const e=E.throwDart(G,20,2);a.equal(e.ev,"bust");a.equal(G.p[0].rem,50);a.equal(G.cur,1);a.equal(G.tn.length,0);a.equal(G.st[0].d,3)});
test("dubbel ut kräver dubbel, bull räknas",()=>{let G=x();rem(G,20);a.equal(E.throwDart(G,20,1).ev,"bust");
 G=x();rem(G,20);a.equal(E.throwDart(G,10,2).ev,"match");a.equal(G.st[0].co,20);a.equal(G.st[0].d,1);
 G=x();rem(G,50);a.equal(E.throwDart(G,25,2).ev,"match");
 G=x();rem(G,60);a.equal(E.throwDart(G,20,3).ev,"bust");
 G=x({dbl:false});rem(G,60);a.equal(E.throwDart(G,20,3).ev,"match")});
test("utgång som inte går avvisas vid dubbel ut",()=>{for(const r of [159,162,165,168]){const G=x();rem(G,r);a.equal(E.submitTotal(G,r).ev,"reject")}
 const G=x();rem(G,170);a.equal(E.submitTotal(G,170,3).ev,"match")});
test("alla utgångsförslag stämmer, och finns exakt när de ska",()=>{
 const val=l=>l==="Bull"?50:l==="25"?25:+l.slice(1)*({S:1,D:2,T:3})[l[0]];
 const no=[159,162,163,165,166,168,169];
 for(let r=2;r<=170;r++)for(const k of [1,2,3]){const c=E.checkout(r,k);if(k===3)a.equal(!!c,!no.includes(r),String(r));if(!c)continue;
  const p=c.split(" ");a.ok(p.length<=k);a.equal(p.reduce((s,l)=>s+val(l),0),r);a.match(p[p.length-1],/^(D|Bull)/)}
 a.equal(E.checkout(1),null);a.equal(E.checkout(171),null);a.equal(E.checkout(170),"T20 T20 Bull");a.equal(E.checkout(60),"S20 D20");a.equal(E.checkout(40),"D20")});
test("antal pilar vid utgång",()=>{a.deepEqual(E.outDarts(40,true),[1,2,3]);a.deepEqual(E.outDarts(100,true),[2,3]);a.deepEqual(E.outDarts(170,true),[3]);a.deepEqual(E.outDarts(169,true),[])});
test("bäst av 3–9 leg avgörs vid rätt antal och starten turas om",()=>{for(const bo of [1,3,5,7,9]){const G=x({legs:bo,start:301});let n=0,e;
 do{a.equal(G.cur,n%2);G.cur=0;rem(G,40);e=E.submitTotal(G,40,1);n++}while(e.ev==="leg");a.equal(e.ev,"match");a.equal(n,(bo+1)/2);a.equal(G.legs[0],n);a.equal(G.st[0].lw,n)}});
test("set: leg nollställs, matchen avgörs i set",()=>{const G=x({legs:3,sets:5}),ev=[];while(!G.over){G.cur=0;rem(G,32);ev.push(E.submitTotal(G,32,1).ev)}
 a.deepEqual(ev,["leg","set","leg","set","leg","match"]);a.deepEqual(G.sets,[3,0]);a.equal(G.wins[0],1)});
test("ny leg efter 2-0 börjar från full poäng",()=>{const G=x({legs:3});rem(G,40,100);E.submitTotal(G,40,2);a.deepEqual(G.p.map(p=>p.rem),[501,501]);a.equal(G.cur,1)});
test("snitt räknas på kastade pilar",()=>{const G=x({start:301});G.p[0].rem=140;E.submitTotal(G,100);E.submitTotal(G,0);E.submitTotal(G,40,1);a.equal(E.avg(G.st[0]),105);a.equal(G.st[0].bl,4)});
test("ångra återställer exakt, även över leg, set och matchvinst",()=>{
 let seed=7;const R=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n};
 for(const type of ["x01","cricket","clock"])for(let g=0;g<60;g++){
  const G=x({type,start:301,dbl:g%2===0,legs:3,sets:g%3?1:3,names:["A","B","C"].slice(0,1+g%3)}),st=[];
  for(let i=0;i<250&&!G.over;i++){const b=strip(G);let e;
   if(type==="cricket")e=E.cricketDart(G,[0,...E.CN][R(8)],1+R(3));else if(type==="clock")e=E.clockHit(G,R(3)>0);
   else{const r=G.p[G.cur].rem;e=!G.tn.length&&R(2)?E.submitTotal(G,r<100&&R(2)?r:R(120)):E.throwDart(G,R(21),1+R(3))}
   if(e.ev!=="reject")st.push(b);else a.deepEqual(strip(G),b);
   G.p.forEach(p=>type==="x01"&&a.ok(p.rem>=0&&!(G.dbl&&p.rem===1)))}
  a.ok(st.length<=300);while(st.length){a.ok(E.undo(G));a.deepEqual(strip(G),st.pop())}a.equal(E.undo(G),false)}});
test("cricket: stänga, poäng och vinst",()=>{const G=x({type:"cricket"});E.cricketDart(G,20,3);E.cricketDart(G,20,3);a.equal(G.p[0].pts,60);E.cricketDart(G,25,3);a.equal(G.p[0].m[25],2);a.equal(G.cur,1);
 E.CN.forEach(n=>{G.p[1].m[n]=3});G.p[1].m[15]=2;a.equal(E.cricketDart(G,15,1).ev,"dart","ligger under i poäng");G.p[0].pts=0;a.equal(E.cricketDart(G,0,1).ev,"match")});
test("clock: 1–20 och bull",()=>{const G=x({type:"clock",names:["A"]});let e;for(let i=0;i<21;i++)e=E.clockHit(G,true);a.equal(e.ev,"match")});

const mem=o=>({d:Object.assign({},o),getItem(k){return k in this.d?this.d[k]:null},setItem(k,v){if(this.full&&v.length>this.full)throw Error("quota");this.d[k]=v}});
const OLD={setup:{game:"x01",start:501,dbl:true,names:["Ada","Bo"]},hist:[{id:"h1",t:1,type:"x01",start:501,dbl:true,names:["Ada","Bo"],win:1}],
 game:{type:"x01",start:501,dbl:true,names:["Ada","Bo"],wins:[2,1],cur:1,darts:0,over:false,win:-1,p:[{rem:441,scored:60,turns:1,last:60},{rem:501,scored:0,turns:0,last:null}],
 hist:[JSON.stringify({p:[{rem:501,scored:0,turns:0,last:null},{rem:501,scored:0,turns:0,last:null}],cur:0,darts:0,over:false,win:-1})]}};
test("gammal data läses, säkerhetskopieras och pågående match går att spela och ångra",async()=>{const raw=JSON.stringify(OLD),ls=mem({"dart-v1":raw}),st=S.make(ls,E),s=await st.load();
 a.deepEqual(s.hist,OLD.hist);a.equal(ls.d["dart-v1-backup"],raw);st.save(s.setup,s.game,s.hist);const s2=await S.make(ls,E).load();a.deepEqual(s2.hist,OLD.hist);
 const G=s2.game;a.equal(E.avg(G.st[0]),60);E.submitTotal(G,100);E.undo(G);E.undo(G);a.equal(G.p[0].rem,501);a.equal(E.avg(G.st[0]),null);a.deepEqual(G.wins,[2,1])});
test("oläsbar data kopieras undan i stället för att skrivas över",async()=>{const ls=mem({"dart-v1":"{trasig"});await S.make(ls,E).load();a.ok(Object.entries(ls.d).some(([k,v])=>k!=="dart-v1"&&v==="{trasig"))});
test("fullt minne: resultaten sparas ändå",()=>{const G=x();for(let i=0;i<200;i++)E.submitTotal(G,0);const ls=mem();ls.full=20000;a.ok(S.make(ls,E).save({},G,OLD.hist));a.equal(Object.keys(JSON.parse(ls.d["dart-v2"]).pend).length,1)});
