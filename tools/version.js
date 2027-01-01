// Sätter versionsnumret överallt: node tools/version.js 2.11.1   Utan nummer: visar vad som står var.
const fs=require("fs"),path=require("path"),R=f=>path.join(__dirname,"..",f);
const P=[["js/app.js",/(APPVER=")([\d.]+)(")/g],["sw.js",/(VERSION=")([\d.]+)(")/g],["tv/index.html",/(\.js\?v=)([\d.]+)(")/g],["package.json",/("version": ")([\d.]+)(")/g]];
const found=()=>P.flatMap(([f,r])=>[...fs.readFileSync(R(f),"utf8").matchAll(r)].map(m=>[f,m[2]]));
if(require.main===module){const v=process.argv[2];
 if(v){if(!/^\d+\.\d+\.\d+$/.test(v))throw Error("Skriv versionen som 2.11.1");for(const[f,r]of P)fs.writeFileSync(R(f),fs.readFileSync(R(f),"utf8").replace(r,(_,a,b,c)=>a+v+c))}
 console.log(found().map(x=>x.join(" ")).join("\n"))}
module.exports={found};
