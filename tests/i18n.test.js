// Kör: node --test tests/*.test.js
const test=require("node:test"),a=require("node:assert/strict"),fs=require("fs"),{I18N:I,T}=require("../js/i18n.js"),S=require("../js/stats.js");
test("språk väljs efter enheten, annars engelska",()=>{a.equal(I.detect(["sv-SE","en"]),"sv");a.equal(I.detect(["fr-FR","de-AT"]),"de");a.equal(I.detect(["fr","ja"]),"en");a.equal(I.detect([]),"en");a.equal(I.detect(undefined),"en")});
test("alla texter finns på tre språk med samma platshållare",()=>{const h=s=>(s.match(/\{\d\}/g)||[]).sort().join();for(const[k,v]of Object.entries(I.dict)){a.equal(v.length,2,k);for(const x of v){a.ok(x&&x.trim(),k);a.equal(h(x),h(k),k)}}});
test("varje text som koden använder finns i ordlistan",()=>{for(const f of["app","players","board","cupview","checkout","share","tv","../tv/tv"]){const s=fs.readFileSync(__dirname+"/../js/"+f+".js","utf8");for(const m of s.matchAll(/\bT\(("(?:[^"\\]|\\.)*")/g))a.ok(JSON.parse(m[1])in I.dict,f+": "+m[1])}});
test("platshållare fylls i",()=>{I.set("sv");a.equal(T("Next: {0}","Bo"),"Nästa: Bo");I.set("de");a.equal(T("First to {0} sets, {1} legs per set",2,3),"Bis 2 Sets, 3 Legs pro Set");I.set("en");a.equal(T("Next: {0}","Bo"),"Next: Bo");a.equal(T("Wins total"),"Wins")});
test("tillfälliga namn känns igen på alla språk",()=>{for(const n of["Spelare 1","Player 2","spieler 3",""])a.ok(S.guest(n),n);a.ok(!S.guest("Player One"))});
