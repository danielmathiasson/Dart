// Mäter sambandet mellan spridning och snitt och skriver in tabellen i js/bot.js. Kör: node tests/kalibrera.js
const fs=require("fs"),E=require("../js/engine.js"),B=require("../js/bot.js");
function rng(a){return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function run(s,legs,seed){const R=rng(seed||1);let pts=0,d=0;for(let i=0;i<legs;i++){const G=E.create({type:"x01",start:501,dbl:true,names:["x"]}),b={s};let c=0;while(!G.over&&c++<900)B.apply(G,B.toss(G,b,R)),G.hist.length=0;pts+=G.st[0].s;d+=G.st[0].d}return pts/d*3}
module.exports={run,rng};
if(require.main===module){const T=[];for(const s of [100,80,65,54,45,38,32,27,23,20,17.5,15,13,11,9.5,8,7])T.push([+run(s,500).toFixed(1),s]);console.log(JSON.stringify(T));
 const f=__dirname+"/../js/bot.js";fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace(/\/\*CAL\*\/.*\/\*END\*\//,"/*CAL*/"+JSON.stringify(T)+"/*END*/"))}
