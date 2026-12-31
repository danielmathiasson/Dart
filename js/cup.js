/* DartPocket – turneringsmotor. Ren logik utan DOM.
   Format: rr = alla möter alla, grp = gruppspel, ko = direktutslagning, gko = gruppspel följt av slutspel.
   Deltagare anges som index i t.pl. Match: {id, g:grupp, rd:omgång} eller {id, k:slutspelsrunda, s:plats}, a/b = deltagare, res = resultat.
   res = {w:0|1 (vem av a/b som vann), l:[leg a, leg b], av:[snitt a, snitt b] eller null} */
(function(root){
"use strict";
function shuffle(a,R){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
/* möjliga antal grupper: minst tre i varje, högst åtta grupper */
function groupOpts(n){var o=[];for(var g=2;g<=8&&Math.floor(n/g)>=3;g++)o.push(g);return o}
function defGroups(n){var o=groupOpts(n);return o.length?o.reduce(function(b,g){return Math.abs(n/g-4)<Math.abs(n/b-4)?g:b}):0}
function advOpts(n,g){var m=Math.floor(n/g);return [1,2,3,4].filter(function(a){return a<m&&a*g>=2})}
function allowed(f,n){return n>=4&&n<=32&&(f==="rr"||f==="ko"||n>=6)}
function rr(L){ /* alla möter alla: omgångar enligt cirkelmetoden, hemma/borta skiftar */
 var a=L.slice(),R=[],n,i,r;if(a.length%2)a.push(null);n=a.length;
 for(r=0;r<n-1;r++){var q=[];for(i=0;i<n/2;i++){var x=a[i],y=a[n-1-i];if(x!==null&&y!==null)q.push((r+i)%2?[y,x]:[x,y])}R.push(q);a.splice(1,0,a.pop())}
 return R}
function sizes(n,g){var o=[];for(var i=0;i<g;i++)o.push(Math.floor(n/g)+(i<n%g?1:0));return o}
function koCount(q,bronze){return q-1+(bronze&&q>=4?1:0)}
function count(f,n,g,adv,bronze){
 var pr=function(k){return k*(k-1)/2};if(f==="rr")return pr(n);if(f==="ko")return koCount(n,bronze);
 return sizes(n,g).reduce(function(a,k){return a+pr(k)},0)+(f==="gko"?koCount(g*adv,bronze):0)}
function create(o,R){
 R=R||Math.random;var n=o.pl.length,t={v:1,id:"t"+Date.now().toString(36)+Math.floor(R()*1e6).toString(36),t:Date.now(),name:o.name,fmt:o.fmt,pl:o.pl.map(function(p){return p.bot?{n:p.n,bot:p.bot}:{n:p.n}}),set:Object.assign({},o.set),adv:o.fmt==="gko"?o.adv:0,bronze:!!o.bronze,gs:[],m:[]};
 var d=shuffle(o.pl.map(function(_,i){return i}),R);
 if(o.fmt==="ko")makeKO(t,d);
 else{
  var g=o.fmt==="rr"?1:o.groups,rs;for(var i=0;i<g;i++)t.gs.push([]);d.forEach(function(p,i){t.gs[i%g].push(p)});
  rs=t.gs.map(rr);for(var r=0;rs.some(function(x){return x[r]});r++)rs.forEach(function(x,gi){(x[r]||[]).forEach(function(q,s){t.m.push({id:"g"+gi+"r"+r+"m"+s,g:gi,rd:r,a:q[0],b:q[1],res:null})})})}
 return t}
/* ---------- slutspel ---------- */
function order(B){var o=[1];while(o.length<B){var k=o.length*2+1;o=o.reduce(function(a,x){return a.concat([x,k-x])},[])}return o}
function makeKO(t,seeds){
 var B=2,q=seeds.length;while(B<q)B*=2;var rounds=Math.log2(B),o=order(B),r,s;
 for(r=0;r<rounds;r++)for(s=0;s<B>>(r+1);s++){var m={id:"k"+r+"s"+s,k:r,s:s,a:null,b:null,res:null};
  if(r===0){var x=seeds[o[2*s]-1],y=seeds[o[2*s+1]-1];m.a=x===undefined?null:x;m.b=y===undefined?null:y;if(m.a===null||m.b===null)m.bye=true}
  t.m.push(m)}
 if(t.bronze&&q>=4)t.m.push({id:"br",k:rounds-1,s:1,br:true,a:null,b:null,res:null});
 t.rounds=rounds;spread(t)}
function byId(t,id){return t.m.filter(function(m){return m.id===id})[0]||null}
function winner(m){return !m?null:m.bye?(m.a===null?m.b:m.a):m.res?(m.res.w?m.b:m.a):null}
function loser(m){return m&&m.res?(m.res.w?m.a:m.b):null}
function spread(t){ /* för vinnarna vidare i trädet */
 t.m.forEach(function(m){if(m.k===undefined)return;
  if(m.br){m.a=loser(byId(t,"k"+(t.rounds-2)+"s0"));m.b=loser(byId(t,"k"+(t.rounds-2)+"s1"))}
  else if(m.k>0){m.a=winner(byId(t,"k"+(m.k-1)+"s"+2*m.s));m.b=winner(byId(t,"k"+(m.k-1)+"s"+(2*m.s+1)))}})}
function hasKO(t){return t.m.some(function(m){return m.k!==undefined})}
function groupsDone(t){return t.m.every(function(m){return m.k!==undefined||m.res})}
/* gruppettor seedas före tvåor och så vidare; lag från samma grupp möts inte i första rundan om det går att undvika */
function seedKO(t){
 var T=t.gs.map(function(_,g){return table(t,g)}),S=[],gr={},k;
 t.gs.forEach(function(g,i){g.forEach(function(p){gr[p]=i})});
 for(k=0;k<t.adv;k++)S=S.concat(T.map(function(x){return x[k]}).sort(cmp).map(function(x){return x.i}));
 var B=2;while(B<S.length)B*=2;var o=order(B),P=[];for(k=0;k<B;k+=2)P.push([o[k]-1,o[k+1]-1].sort(function(a,b){return a-b}));
 var clash=function(p){return S[p[1]]!==undefined&&gr[S[p[0]]]===gr[S[p[1]]]};
 P.forEach(function(p){if(!clash(p))return;
  /* byt den lägre seedade mot en annan lägre seedad så att ingen av matcherna krockar */
  P.slice().sort(function(a,b){return Math.abs(a[1]-p[1])-Math.abs(b[1]-p[1])}).some(function(q){if(q===p||S[q[1]]===undefined)return false;var x=S[p[1]];S[p[1]]=S[q[1]];S[q[1]]=x;if(!clash(p)&&!clash(q))return true;S[q[1]]=S[p[1]];S[p[1]]=x;return false})});
 makeKO(t,S)}
/* ---------- resultat ---------- */
function locked(t,m){ /* en senare match bygger redan på resultatet */
 if(!m)return true;if(m.k===undefined)return t.m.some(function(x){return x.k!==undefined&&x.res});
 if(m.br)return false;return t.m.some(function(x){return x.res&&x.k===m.k+1&&(x.br?m.k===t.rounds-2:x.s===m.s>>1)})}
function setRes(t,id,res){
 var m=byId(t,id);if(!m||m.bye||m.a===null||m.b===null||locked(t,m)||!res||res.l[0]===res.l[1]||(res.l[1]>res.l[0]?1:0)!==res.w)return false;
 m.res=res;if(m.k===undefined&&t.fmt==="gko"){dropKO(t);if(groupsDone(t))seedKO(t)}else spread(t);return true}
function dropKO(t){t.m=t.m.filter(function(m){return m.k===undefined});delete t.rounds}
function clearRes(t,id){var m=byId(t,id);if(!m||!m.res||locked(t,m))return false;m.res=null;if(m.k===undefined){if(t.fmt==="gko")dropKO(t)}else spread(t);return true}
/* Tabell: 2 poäng per vinst, sedan legskillnad, vunna leg, inbördes möte och till sist lottningen. */
function cmp(x,y){return y.pts-x.pts||y.d-x.d||y.lf-x.lf||x.o-y.o}
function table(t,g){
 var R=t.gs[g].map(function(i,o){return {i:i,o:o,p:0,w:0,l:0,lf:0,la:0,d:0,pts:0}}),B={};R.forEach(function(r){B[r.i]=r});
 var M=t.m.filter(function(m){return m.g===g&&m.res});
 M.forEach(function(m){[[m.a,0],[m.b,1]].forEach(function(q){var r=B[q[0]],me=q[1];r.p++;r.lf+=m.res.l[me];r.la+=m.res.l[1-me];r.d=r.lf-r.la;if(m.res.w===me){r.w++;r.pts+=2}else r.l++})});
 R.sort(cmp);
 for(var k=0;k<R.length-1;k++){var x=R[k],y=R[k+1],eq=function(p,q){return p&&q&&p.pts===q.pts&&p.d===q.d&&p.lf===q.lf};
  if(eq(x,y)&&!eq(y,R[k+2])&&!eq(R[k-1],x)){var h=M.filter(function(m){return (m.a===x.i&&m.b===y.i)||(m.a===y.i&&m.b===x.i)})[0];if(h&&winner(h)===y.i){R[k]=y;R[k+1]=x}}}
 return R}
function status(t){
 var real=t.m.filter(function(m){return !m.bye}),done=real.filter(function(m){return m.res}).length,total=real.length;
 if(t.fmt==="gko"&&!hasKO(t))total+=koCount(t.gs.length*t.adv,t.bronze);
 var over=done===total,win=null;
 if(over)win=t.fmt==="rr"?table(t,0)[0].i:t.fmt==="grp"?null:winner(byId(t,"k"+(t.rounds-1)+"s0"));
 return {done:done,total:total,over:over,win:win,next:real.filter(function(m){return !m.res&&m.a!==null&&m.b!==null})}}
/* 0 = final, 1 = semifinal, 2 = kvartsfinal, 3 = åttondel, 4 = sextondel */
function stage(t,m){return t.rounds-1-m.k}
function rename(t,from,to){t.pl.forEach(function(p){if(!p.bot&&p.n.toLowerCase()===from.toLowerCase())p.n=to})}
/* kontroll av inläst fil */
function valid(t){
 try{var n=t.pl.length,ok=function(x){return x===null||(x>=0&&x<n&&x===Math.floor(x))};
  return typeof t.id==="string"&&n>=4&&n<=32&&["rr","grp","ko","gko"].indexOf(t.fmt)>=0&&t.pl.every(function(p){return typeof p.n==="string"&&p.n&&(!p.bot||(p.bot>=1&&p.bot<=5))})&&["x01","cricket","clock"].indexOf(t.set.type)>=0&&t.gs.every(function(g){return g.every(ok)})&&t.m.every(function(m){return typeof m.id==="string"&&/^[a-z0-9]+$/.test(m.id)&&ok(m.a)&&ok(m.b)&&(!m.res||(m.res.w===0||m.res.w===1)&&m.res.l.every(function(x){return x>=0&&x<100}))})&&!!status(t)}catch(e){return false}}
var api={create:create,groupOpts:groupOpts,defGroups:defGroups,advOpts:advOpts,allowed:allowed,count:count,sizes:sizes,rr:rr,byId:byId,winner:winner,loser:loser,setRes:setRes,clearRes:clearRes,locked:locked,table:table,status:status,stage:stage,hasKO:hasKO,rename:rename,valid:valid};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartCup=api;
})(typeof self!=="undefined"?self:this);
