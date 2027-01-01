// Kör: node --test tests/*.test.js
const test=require("node:test"),a=require("node:assert/strict"),fs=require("fs"),path=require("path"),{found}=require("../tools/version.js"),R=path.join(__dirname,"..");
const rd=f=>fs.readFileSync(path.join(R,f),"utf8");
test("samma versionsnummer överallt, och det finns i ändringsloggen",()=>{const V=found(),v=V[0][1];a.ok(V.length>=9);for(const[f,x]of V)a.equal(x,v,f);a.ok(rd("CHANGELOG.md").includes("## "+v+" "),"CHANGELOG saknar "+v)});
test("allt som sidan laddar finns i offline-listan, och allt i listan finns",()=>{const F=eval(rd("sw.js").match(/F=(\[[\s\S]*?\]\.concat\(.*?\));/)[1]);for(const m of rd("index.html").matchAll(/(?:src|href)="([^"#:]+\.(?:js|png|woff2|webmanifest))"/g))a.ok(F.includes(m[1]),m[1]);for(const f of F)a.ok(fs.existsSync(path.join(R,f)),f)});
