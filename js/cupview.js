/* DartPocket – turneringsvyer. Använder motorn i cup.js och hjälpfunktioner från app.js och players.js. */
var CU=window.DartCup,CUPS=[],CT=null,CTAB="m",DR=null,CM=null,PEND=null;
function loadCups(){CUPS=(STORE.loadCups()||[]).filter(CU.valid)}
function saveCups(){tvPush();if(!STORE.saveCups(CUPS))toast(T("No space left to save more"))}
function cupById(id){return CUPS.filter(function(t){return t.id===id})[0]||null}
function cupNow(){return G&&G.cup?cupById(G.cup.t):null}
var FM={rr:["Round robin","Everyone plays everyone."],grp:["Groups","Several groups, one winner in each."],ko:["Knockout","Lose and you are out."],gko:["Groups and knockout","The best in each group go through."]};
function pn(t,i){return i===null||i===undefined?"":t.pl[i].n}
function pav(p,c){return p.bot?botAv(c):av(ST.byName(PLAYERS,p.n),p.n,c)}
function stageName(t,m){return m.br?T("Bronze match"):[T("Final"),T("Semi-final"),T("Quarter-final"),T("Last 16"),T("Last 32")][CU.stage(t,m)]}
function matchLab(t,m){return m.k!==undefined?stageName(t,m):t.gs.length>1?T("Group {0}","ABCDEFGH"[m.g])+" · "+T("Round {0}",m.rd+1):T("Round {0}",m.rd+1)}
function setLab(s,ko){return (s.type==="x01"?s.start+(s.dbl?" "+T("double out"):""):s.type==="cricket"?"Cricket":"Around the Clock")+" · "+T("best of {0}",ko?s.ko:s.legs)}
/* ---------- lista ---------- */
function cupsView(){
 nav("cup");CT=null;var h=head(T("Tournaments"))+'<button class="btn" data-a="cnew">+ '+T("New tournament")+'</button><div style="height:14px"></div>';
 if(!CUPS.length)h+='<div class="empty">'+DartBoard.ICON.cup+'<p>'+T("Gather 4 to 32 players. The app draws the matches and keeps the tables and the bracket up to date.")+'</p></div>';
 h+=CUPS.slice().sort(function(a,b){return b.t-a.t}).map(function(t){var s=CU.status(t);return '<button class="cc2" data-a="copen" data-v="'+t.id+'"><span class="ell"><b>'+esc(t.name)+'</b><small>'+T(FM[t.fmt][0])+' · '+T("{0} players",t.pl.length)+'</small></span><i class="'+(s.over?"ok":"")+'">'+(s.over?s.win!==null?DartBoard.ICON.cup+esc(pn(t,s.win)):T("Finished"):s.done+"/"+s.total)+'</i><u style="width:'+Math.round(s.done/s.total*100)+'%"></u></button>'}).join("");
 app.innerHTML=h}
/* ---------- skapa ---------- */
function newDraft(){DR={name:"",pl:[],fmt:"",g:0,adv:2,bronze:false,type:"x01",start:501,dbl:true,legs:3,ko:3}}
function fixDraft(){
 var n=DR.pl.length,c=Math.max(4,n);if(!DR.fmt||!CU.allowed(DR.fmt,c))DR.fmt2=c<6?"rr":"gko";else DR.fmt2=DR.fmt;
 var o=CU.groupOpts(c);DR.g2=o.indexOf(DR.g)>=0?DR.g:CU.defGroups(c);var a=DR.g2?CU.advOpts(c,DR.g2):[];DR.adv2=a.indexOf(DR.adv)>=0?DR.adv:a[a.length-1]||0;return {o:o,a:a,c:c}}
function createView(keep){
 var x=fixDraft(),n=DR.pl.length,f=DR.fmt2,L=PLAYERS.filter(function(p){return !DR.pl.some(function(q){return ST.low(q.n)===ST.low(p.n)})}),grp=f==="grp"||f==="gko",ko=f==="ko"||f==="gko";
 var h=top2("cup",T("New tournament"))+'<div class="nf"><input id="cn" maxlength="30" placeholder="'+T("Tournament")+' '+dt(Date.now())+'" aria-label="'+T("Name of the tournament")+'" value="'+esc(DR.name)+'" autocomplete="off"></div>';
 h+='<div class="lab"><span>'+T("Players")+' '+n+'/32</span>'+(n?'<button data-a="cclear">'+T("Remove all")+'</button>':"")+'</div>';
 if(n)h+='<div class="slots">'+DR.pl.map(function(p,i){return '<div class="slot">'+'<button data-a="cdel" data-v="'+i+'" aria-label="'+esc(T("Remove {0}",p.n))+'">'+pav(p)+'<span class="nm2">'+esc(p.n)+'</span></button><span class="rm" aria-hidden="true">'+ICO.x+'</span></div>'}).join("")+'</div>';
 if(n<32){
  h+='<form class="nf" id="cf" style="margin-top:9px"><input id="cp" maxlength="20" placeholder="'+T("Name")+'" aria-label="'+T("Name of the new player")+'" autocomplete="off" enterkeyhint="done"><button class="btn sec">'+T("Add")+'</button></form>';
  if(L.length)h+='<div class="chips wr">'+L.map(function(p){return '<button data-a="cpick" data-v="'+esc(p.id)+'">'+av(p,p.n)+'<span>'+esc(p.n)+'</span></button>'}).join("")+'</div>';
  h+='<p class="sub" style="margin:10px 2px 6px">'+T("Fill up with computer players:")+'</p><div class="chips wr">'+[1,2,3,4,5].map(function(l){return '<button data-a="cbot" data-v="'+l+'">'+botAv()+'<span>'+DartBot.name(l)+'</span></button>'}).join("")+'</div>'}
 h+='<div class="lab"><span>'+T("Format")+'</span></div><div class="fmts">'+["rr","grp","ko","gko"].map(function(k){var ok=CU.allowed(k,x.c);return '<button data-a="cfmt" data-v="'+k+'" aria-pressed="'+(f===k)+'"'+(ok?"":" disabled")+'><b>'+T(FM[k][0])+'</b><small>'+(ok?T(FM[k][1]):T("Needs at least 6 players."))+'</small></button>'}).join("")+'</div>';
 h+='<section class="card">';
 if(grp)h+=opt(T("Groups"),"cgr",DR.g2,x.o.map(function(g){return [g,g]}));
 if(f==="gko")h+=opt(T("Go through"),"cadv",DR.adv2,x.a.map(function(a){return [a,a,T("{0} from each group",a)]}));
 h+=opt(T("Game"),"cty",DR.type,[["x01","301–701"],["cricket","Cricket"],["clock","Clock"]]);
 if(DR.type==="x01")h+=opt(T("Start"),"cst",DR.start,[[301,301],[501,501],[701,701]])+opt(T("Finish"),"cdb",DR.dbl?1:0,[[0,T("Straight out")],[1,T("Double out")]]);
 if(f!=="ko")h+=opt(ko?T("Group legs"):T("Best of legs"),"clg",DR.legs,bo([1,3,5,7,9],"Best of {0} legs"));
 if(ko)h+=opt(f==="ko"?T("Best of legs"):T("Knockout legs"),"cko",DR.ko,bo([1,3,5,7,9],"Best of {0} legs"));
 if(ko)h+=opt(T("Bronze match"),"cbr",DR.bronze?1:0,[[0,T("No")],[1,T("Yes")]]);
 h+='<p class="sum">'+(n<4?T("Add at least 4 players."):(grp?T("{0} groups with {1} players.",DR.g2,CU.sizes(n,DR.g2).filter(function(v,i,a){return a.indexOf(v)===i}).reverse().join("–"))+" ":"")+T("{0} matches in total.",CU.count(f,n,DR.g2,DR.adv2,DR.bronze)))+'</p></section>';
 h+='<div class="go"><button class="btn" data-a="cstart"'+(n<4?" disabled":"")+'>'+T("Draw and start")+'</button></div>';
 var y=scrollY;app.innerHTML=h;if(keep)scrollTo(0,y)}
function addCupPlayer(n,bot){
 if(DR.pl.length>=32){toast(T("At most 32 players"));return false}
 if(bot){var b=DartBot.name(bot),k=2;n=b;while(DR.pl.some(function(p){return ST.low(p.n)===ST.low(n)}))n=b+" "+k++}
 else{n=n.trim();if(!n){toast(T("Enter a name"));return false}if(DR.pl.some(function(p){return ST.low(p.n)===ST.low(n)})){toast(T("{0} is already in",n));return false}}
 DR.pl.push(bot?{n:n,bot:bot}:{n:n});return true}
/* ---------- turneringen ---------- */
function mRow(t,m){
 var s=t.pl,r=m.res,live=G&&!G.over&&G.cup&&G.cup.t===t.id&&G.cup.m===m.id,w=r?r.w:-1,side=function(i,k){return '<span class="ell'+(w===k?" wn":r?" ls":"")+'">'+esc(pn(t,i))+'</span>'};
 return '<button class="mr" data-a="cm" data-v="'+m.id+'">'+side(m.a,0)+'<b class="'+(live?"live":"")+'">'+(r?r.l.join("–"):live?T("Live"):"–")+'</b>'+side(m.b,1)+'</button>'}
function tableHtml(t,g){
 var R=CU.table(t,g);return (t.gs.length>1?'<h2>'+T("Group {0}","ABCDEFGH"[g])+'</h2>':"")+'<table class="sb ct"><tr><th></th><th>'+T("Players")+'</th><th>'+T("P")+'</th><th>'+T("W")+'</th><th>'+T("Legs")+'</th><th>'+T("Pts")+'</th></tr>'+R.map(function(r,i){var p=t.pl[r.i];return '<tr class="'+(t.adv&&i<t.adv?"thru":!t.adv&&i===0&&r.p?"top":"")+'"><td>'+(i+1)+'</td><td class="nm"><div>'+pav(p)+'<span>'+esc(p.n)+'</span></div></td><td>'+r.p+'</td><td>'+r.w+'</td><td>'+r.lf+"–"+r.la+'</td><td><b>'+r.pts+'</b></td></tr>'}).join("")+'</table>'}
function bracketHtml(t){
 if(!CU.hasKO(t))return '<p class="sub">'+T("The bracket is drawn when all group matches are played.")+'</p>';
 var h='<div class="bw2" tabindex="0" role="region" aria-label="'+T("Bracket")+'"><div class="brk">',r,box=function(m){
  var l=function(i,k){var r=m.res,q=i===null?(m.bye?T("Bye"):""):pn(t,i);return '<span class="'+(r&&r.w===k?"wn":r||i===null?"ls":"")+'"><em class="ell">'+esc(q)+'</em>'+(r?'<b>'+r.l[k]+'</b>':"")+'</span>'};
  return '<button class="bx'+(m.bye?" by":"")+(!m.res&&m.a!==null&&m.b!==null?" rdy":"")+'" data-a="cm" data-v="'+m.id+'"'+(m.bye||m.a===null||m.b===null?" disabled":"")+'>'+l(m.a,0)+l(m.b,1)+'</button>'};
 for(r=0;r<t.rounds;r++){var M=t.m.filter(function(m){return m.k===r&&!m.br}).sort(function(a,b){return a.s-b.s});h+='<div class="col"><h3>'+stageName(t,M[0])+'</h3><div class="cb">';
  for(var i=0;i<M.length;i+=2)h+=M[i+1]?'<div class="pr">'+box(M[i])+box(M[i+1])+'</div>':'<div class="pr one">'+box(M[i])+'</div>';h+='</div></div>'}
 h+='</div></div>';var b=CU.byId(t,"br");if(b)h+='<h2>'+T("Bronze match")+'</h2><div class="brz">'+box(b)+'</div>';return h}
function cupView(){
 nav("cup");var t=cupById(CT);if(!t)return cupsView();tvPush();
 var s=CU.status(t),tabs=[["m",T("Matches")]];if(t.gs.length)tabs.push(["t",T(t.gs.length>1?"Groups":"Table")]);if(t.fmt==="ko"||t.fmt==="gko")tabs.push(["b",T("Bracket")]);
 if(!tabs.some(function(x){return x[0]===CTAB}))CTAB="m";
 var h=top2("cup",t.name),n=s.next[0],live=G&&!G.over&&G.cup&&G.cup.t===t.id?CU.byId(t,G.cup.m):null;
 if(s.over){var W=s.win!==null?[s.win]:t.gs.map(function(_,g){return CU.table(t,g)[0].i}),gp1=s.win!==null?ST.byName(PLAYERS,pn(t,s.win)):null;
  h+='<div class="champ">'+cup(gp1)+'<small>'+T(s.win!==null?"Tournament winner":"Group winners")+'</small><strong>'+W.map(function(i){return esc(pn(t,i))}).join(", ")+'</strong></div>'}
 else{var m=live||n;if(m)h+='<div class="nxt"><small>'+(live?T("Match in progress"):T("Next match"))+' · '+matchLab(t,m)+'</small><div class="vs"><div>'+pav(t.pl[m.a],"lg")+'<span class="ell">'+esc(pn(t,m.a))+'</span></div><i>'+T("vs")+'</i><div>'+pav(t.pl[m.b],"lg")+'<span class="ell">'+esc(pn(t,m.b))+'</span></div></div><button class="btn" data-a="'+(live?"resume":"cm")+'" data-v="'+m.id+'">'+(live?T("Resume"):T("Play match"))+'</button></div>'}
 h+='<div class="pgr"><u style="width:'+Math.round(s.done/s.total*100)+'%"></u></div><p class="sub" style="text-align:center;margin:0 0 12px">'+T("{0} of {1} matches played",s.done,s.total)+'</p>'+(tabs.length>1?segs("ctab",CTAB,tabs):"");
 if(CTAB==="m"){
  var left=s.next.filter(function(m){return m!==live&&(live||m!==n)}),done=t.m.filter(function(m){return m.res}).reverse(),grpBy=function(L){var o="",p="";L.forEach(function(m){var l=matchLab(t,m);if(l!==p){o+='<h3 class="rl">'+l+'</h3>';p=l}o+=mRow(t,m)});return o};
  if(left.length)h+='<h2>'+T("Coming up")+'</h2>'+grpBy(left);if(done.length)h+='<h2>'+T("Played")+'</h2>'+grpBy(done)}
 else if(CTAB==="t"){h+=t.gs.map(function(_,g){return tableHtml(t,g)}).join("")+'<p class="sub note">'+T("Two points per win. If level: leg difference, legs won, the match between them and finally the draw.")+(t.adv?" "+T("Green players go through."):"")+'</p>'}
 else h+=bracketHtml(t);
 h+='<p class="sub note" style="margin-top:22px">'+T(FM[t.fmt][0])+' · '+setLab(t.set,t.fmt==="ko")+(t.fmt==="gko"&&t.set.ko!==t.set.legs?" · "+T("best of {0} in the knockout",t.set.ko):"")+'</p>'+(s.done?"":'<button class="btn sec" style="margin-top:12px" data-a="credraw">'+T("Draw again")+'</button>')+'<button class="btn sec" style="margin-top:10px;color:var(--red)" data-a="cask">'+T("Delete tournament")+'</button>';
 app.innerHTML=h}
function show1(){cupView();scrollTo(0,0)}
/* ark för en match: spela, skriv in resultat eller ta bort det */
function cmSheet(){
 var t=cupById(CT),m=CU.byId(t,CM.m),r=m.res,ko=m.k!==undefined,nd=E.need(ko?t.set.ko:t.set.legs),B=[t.pl[m.a].bot,t.pl[m.b].bot],lk=CU.locked(t,m);
 if(CM.l===undefined){CM.l=r?r.l.slice():null;CM.f=CM.f||0}
 var h='<div class="sh"><b>'+matchLab(t,m)+'</b><button data-a="sclose" aria-label="'+T("Close")+'">'+ICO.x+'</button></div><div class="nxt fl"><div class="vs"><div>'+pav(t.pl[m.a],"lg")+'<span class="ell">'+esc(pn(t,m.a))+'</span></div><i>'+(r?r.l.join("–"):T("vs"))+'</i><div>'+pav(t.pl[m.b],"lg")+'<span class="ell">'+esc(pn(t,m.b))+'</span></div></div>'+(r&&r.av?'<p class="sub" style="text-align:center">'+T("Average")+' '+r.av.map(dec).join(" – ")+'</p>':"")+'</div>';
 if(r&&lk)h+='<p class="sub">'+T("The result is locked because a later match depends on it.")+'</p>';
 else if(CM.edit){
  h+='<p class="sub">'+T("First to {0} legs. Enter the legs each player won.",nd)+'</p>'+[0,1].map(function(k){return '<div class="lg2"><span class="ell">'+esc(pn(t,k?m.b:m.a))+'</span><div class="seg">'+Array.apply(null,Array(nd+1)).map(function(_,i){return '<button data-a="cleg" data-v="'+k+"-"+i+'" aria-pressed="'+(CM.l&&CM.l[k]===i)+'">'+i+'</button>'}).join("")+'</div></div>'}).join("");
  var ok=CM.l&&CM.l[0]!==null&&CM.l[1]!==null&&(CM.l[0]===nd)!==(CM.l[1]===nd);h+='<button class="btn" style="margin-top:14px" data-a="csave"'+(ok?"":" disabled")+'>'+T("Save result")+'</button>'}
 else if(r)h+='<button class="btn sec" data-a="cedit">'+T("Change result")+'</button><button class="btn sec" style="margin-top:8px;color:var(--red)" data-a="cundo">'+T("Remove result")+'</button>';
 else{
  if(B[0]&&B[1])h+='<button class="btn" data-a="csim">'+T("Let the computers play")+'</button>';
  else h+=opt(T("Starts"),"cfirst",CM.f,[[0,esc(pn(t,m.a))],[1,esc(pn(t,m.b))]])+'<button class="btn" style="margin-top:14px" data-a="cplay">'+T("Play match")+'</button>';
  h+='<button class="btn sec" style="margin-top:8px" data-a="cedit">'+T("Enter result")+'</button><p class="sub" style="text-align:center;margin:12px 0 0">'+setLab(t.set,ko)+'</p>'}
 ov.hidden=false;ov.className="sheet"+(CM.on?" on":"");CM.on=1;SHEET={k:"cup"};ov.innerHTML='<div role="dialog" aria-modal="true">'+h+'</div>'}
function playCup(force){
 var t=cupById(CT),m=CU.byId(t,CM.m),f=CM.f;
 if(G&&!G.over&&!force){PEND=CM;SHEET=null;ov.className="";askEnd("cforce");return}
 closeSheet();var P=[t.pl[m.a],t.pl[m.b]],np=PLAYERS.length,s=t.set;
 var pid=P.map(function(p){if(p.bot)return "bot:"+p.bot;var q=ST.ensure(PLAYERS,HIST,p.n);return q?q.id:null});if(PLAYERS.length>np)savePlayers();
 G=E.create({type:s.type,start:s.start,dbl:s.dbl,legs:m.k!==undefined?s.ko:s.legs,sets:1,names:P.map(function(p){return p.n}),first:f});
 G.pid=pid;if(P[0].bot||P[1].bot)G.bot=P.map(function(p){return p.bot?DartBot.make(p.bot):null});G.cup={t:t.id,m:m.id};botReset();KP="";MULT=1;save();render()}
/* resultatet från den vanliga poängvyn */
function cupResult(){var t=cupNow();if(!t)return;CU.setRes(t,G.cup.m,{w:G.win,l:G.legs.slice(),av:G.type==="x01"?G.st.map(function(s){return E.avg(s)}):null,hid:G.hid});saveCups()}
function cupUndo(){var t=cupNow();if(t){CU.clearRes(t,G.cup.m);saveCups()}}
function cupLab(){var t=cupNow(),m=t&&CU.byId(t,G.cup.m);return m?matchLab(t,m):""}
function cupFinal(){var t=cupNow(),m=t&&CU.byId(t,G.cup.m);return !!(m&&m.k!==undefined&&!m.br&&CU.stage(t,m)===0)}
function simCup(t,m){
 var P=[t.pl[m.a],t.pl[m.b]],s=t.set,g=E.create({type:s.type,start:s.start,dbl:s.dbl,legs:m.k!==undefined?s.ko:s.legs,sets:1,names:["a","b"],first:Math.random()<.5?0:1}),b=P.map(function(p){return DartBot.make(p.bot)}),c=0;
 while(!g.over&&c++<60000){DartBot.apply(g,DartBot.toss(g,b[g.cur]));g.hist.length=0}
 if(!g.over)return false;return CU.setRes(t,m.id,{w:g.win,l:g.legs.slice(),av:s.type==="x01"?g.st.map(function(x){return E.avg(x)}):null})}
function openCup(id){CT=id;show1()}
/* ---------- knappar ---------- */
var CACT={
 cup:function(){closeSheet();cupsView();scrollTo(0,0)},cnew:function(){newDraft();createView();scrollTo(0,0)},copen:function(v){CTAB="m";openCup(v)},ctab:function(v){CTAB=v;cupView()},
 cclear:function(){DR.pl=[];createView(1)},cdel:function(v){DR.pl.splice(+v,1);createView(1)},cpick:function(v){addCupPlayer(pById(v).n);createView(1)},cbot:function(v){addCupPlayer("",+v);createView(1)},
 cfmt:function(v){DR.fmt=v;createView(1)},cgr:function(v){DR.g=+v;createView(1)},cadv:function(v){DR.adv=+v;createView(1)},cty:function(v){DR.type=v;createView(1)},cst:function(v){DR.start=+v;createView(1)},cdb:function(v){DR.dbl=v==="1";createView(1)},clg:function(v){DR.legs=+v;createView(1)},cko:function(v){DR.ko=+v;createView(1)},cbr:function(v){DR.bronze=v==="1";createView(1)},
 cstart:function(){fixDraft();if(DR.pl.length<4)return;var t=CU.create({name:DR.name.trim()||T("Tournament")+" "+dt(Date.now()),fmt:DR.fmt2,pl:DR.pl,groups:DR.g2,adv:DR.adv2,bronze:DR.bronze,set:{type:DR.type,start:DR.start,dbl:DR.dbl,legs:DR.legs,ko:DR.ko}});
  DR.pl.forEach(function(p){if(!p.bot)ST.ensure(PLAYERS,HIST,p.n)});savePlayers();save();CUPS.push(t);saveCups();CTAB=t.fmt==="ko"?"b":"m";openCup(t.id)},
 cm:function(v){var t=cupById(CT);if(G&&!G.over&&G.cup&&G.cup.t===CT&&G.cup.m===v){render();return}CM={m:v,f:0};cmSheet()},
 cfirst:function(v){CM.f=+v;cmSheet()},cedit:function(){CM.edit=1;cmSheet()},cleg:function(v){var x=v.split("-"),t=cupById(CT),m=CU.byId(t,CM.m),nd=E.need(m.k!==undefined?t.set.ko:t.set.legs),k=+x[0],i=+x[1];CM.l=CM.l||[null,null];CM.l[k]=i;if(i===nd&&CM.l[1-k]===nd)CM.l[1-k]=null;if(i<nd&&CM.l[1-k]===null)CM.l[1-k]=nd;cmSheet()},
 csave:function(){var t=cupById(CT),l=CM.l;if(CU.setRes(t,CM.m,{w:l[1]>l[0]?1:0,l:l.slice(),av:null})){saveCups();closeSheet();cupView()}},
 cundo:function(){var t=cupById(CT);if(CU.clearRes(t,CM.m)){saveCups();closeSheet();cupView()}},
 csim:function(){var t=cupById(CT);if(simCup(t,CU.byId(t,CM.m)))saveCups();closeSheet();cupView()},
 cplay:function(){playCup()},cforce:function(){CM=PEND;PEND=null;ov.hidden=true;playCup(true)},
 cback:function(){var id=G&&G.cup?G.cup.t:CT;ov.hidden=true;if(G&&G.over)G=null;clearFx();save();leave();CTAB=CTAB||"m";openCup(id)},
 credraw:function(){var t=cupById(CT);if(CU.status(t).done)return;if(G&&G.cup&&G.cup.t===t.id){G=null;save()}var n=CU.create({name:t.name,fmt:t.fmt,pl:t.pl,groups:t.gs.length,adv:t.adv,bronze:t.bronze,set:t.set});n.id=t.id;n.t=t.t;CUPS[CUPS.indexOf(t)]=n;saveCups();show1();toast(T("New draw made"))},
 cask:function(){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:28px">'+T("Delete tournament?")+'</div><p>'+T("The draw, tables and bracket are deleted. Matches already played stay in the statistics.")+'</p><button class="btn dng" data-a="cdelyes">'+T("Yes, delete")+'</button><button class="btn sec" data-a="cclose">'+T("Cancel")+'</button></div>'},
 cdelyes:function(){if(G&&G.cup&&G.cup.t===CT){G=null;save()}CUPS=CUPS.filter(function(t){return t.id!==CT});saveCups();ov.hidden=true;cupsView();scrollTo(0,0)}};
document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(b&&!b.disabled&&CACT.hasOwnProperty(b.dataset.a))CACT[b.dataset.a](b.dataset.v)});
document.addEventListener("input",function(e){if(e.target.id==="cn"&&DR)DR.name=e.target.value});
document.addEventListener("submit",function(e){if(e.target.id!=="cf")return;e.preventDefault();var i=document.getElementById("cp");if(addCupPlayer(i.value)){createView(1);document.getElementById("cp").focus({preventScroll:true})}});
