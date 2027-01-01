// Databasreglerna för TV-läget, provade i en simulator. Kör: npm ci && node --test tests/*.test.js
const test=require("node:test"),a=require("node:assert/strict"),fs=require("fs"),T=require("targaryen");
const rules=JSON.parse(fs.readFileSync(__dirname+"/../database.rules.json","utf8")),now=1.8e12,M=6e4,H=36e5,R="Abcdefghijkmnopqrstuvwx2",A={uid:"anna"},B={uid:"bo"};
const db=(d,u)=>T.database(rules,d||{},now).as(u||null).with({now});
const rd=(d,p,u)=>db(d,u).read(p,{now}).allowed,wr=(d,p,v,u)=>db(d,u).write(p,v,{now}).allowed;
const code=(o)=>Object.assign({u:"anna",t:now,r:R},o),room=o=>Object.assign({u:"anna",t:now,d:"{}"},o);
test("koden går att läsa i tio minuter, sedan inte",()=>{const d=t=>({codes:{123456:code({t})}});a.ok(rd(d(now-9*M),"/codes/123456"));a.ok(!rd(d(now-11*M),"/codes/123456"));a.ok(!rd(d(now),"/codes/654321"))});
test("ingen kan lista koder eller rum",()=>{const d={codes:{123456:code()},rooms:{[R]:room()}};for(const p of["/","/codes","/rooms"])for(const u of[null,A])a.ok(!rd(d,p,u),p)});
test("bara den egna koden går att skriva över, tills den gått ut",()=>{a.ok(wr({},"/codes/123456",code(),A));a.ok(!wr({},"/codes/123456",code(),null));a.ok(!wr({codes:{123456:code({t:now-M})}},"/codes/123456",code({u:"bo"}),B));a.ok(wr({codes:{123456:code({t:now-11*M})}},"/codes/123456",code({u:"bo"}),B));a.ok(wr({codes:{123456:code()}},"/codes/123456",null,A));a.ok(!wr({codes:{123456:code()}},"/codes/123456",null,B))});
test("koden måste peka på ett riktigt rum och bära rätt avsändare",()=>{for(const o of[{r:"123456"},{r:R+"x"},{u:"bo"},{t:now+1e9},{x:1}])a.ok(!wr({},"/codes/123456",code(o),A),JSON.stringify(o));a.ok(!wr({},"/codes/12345",code(),A))});
test("rum: långt id krävs, bara ägaren skriver, läsbart i tolv timmar",()=>{a.ok(wr({},"/rooms/"+R,room(),A));a.ok(!wr({},"/rooms/123456",room(),A));a.ok(!rd({rooms:{123456:room()}},"/rooms/123456"));a.ok(!wr({rooms:{[R]:room()}},"/rooms/"+R,room({u:"bo"}),B));a.ok(rd({rooms:{[R]:room()}},"/rooms/"+R));a.ok(rd({},"/rooms/"+R));a.ok(!rd({rooms:{[R]:room({t:now-13*H})}},"/rooms/"+R));a.ok(!wr({},"/rooms/"+R,room({d:"x".repeat(30001)}),A))});
