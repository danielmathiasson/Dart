/* DartPocket – träningsvyer och Ghost Mode. Reglerna finns i js/drills.js. Träningen sparas för sig och rör aldrig matchhistoriken. */
var DD=window.DartDrills,TRN=[],TCUR=null,TPID=null,TD=null,TDONE=null,GALL=false,TPG="train",GH=null;
function drName(d){return {bob:"Bob's 27",c121:"121 Checkout",c170:"170 Checkout",dbl:T("Double practice"),tre:T("Treble practice"),d100:T("100 darts at 20"),bull:T("Bullseye challenge")}[d]}
function drText(d){return {
 bob:T("Start on 27 points. Three darts at each double, from D1 to D20 and then Bull. Every hit adds the value of the double. Three misses take it away. On zero you are out."),
 c121:T("Ten attempts, starting on 121. Finish on a double within nine darts and the next target is one higher. Miss and it drops by one, but never below 121."),
 c170:T("Five legs from 170, double out. Enter the turn in which you finished. Fewer turns is better."),
 dbl:T("Three darts at every double, from D1 to D20 and then Bull. Shows which doubles you hit and which need work."),
 tre:T("Nine darts at each treble from T20 down to T15."),
 d100:T("One hundred darts at the 20. A single is 20 points, a double 40 and a treble 60."),
 bull:T("Thirty darts at the centre. 25 for the outer ring and 50 for the bull.")}[d]}
function drVal(d,v){var u=DD.BY[d].unit;return u==="%"?Math.round(v)+"%":u==="t"?dec(v):u==="out"?(v||"–"):String(v)}
function drUnit(d){return {p:T("points"),"%":T("hit rate"),t:T("turns per leg"),out:T("highest checkout")}[DD.BY[d].unit]}
function loadTrain(){var s=STORE.loadTrain();TRN=s.list.filter(DD.valid);TCUR=s.cur&&DD.run(s.cur.d,s.cur.L)?s.cur:null;TPID=s.pid||null}
/* läs alltid in listan på nytt före skrivning, så att två flikar inte tar bort varandras pass */
function saveTrain(add,keep){
 if(!keep){var have={};TRN=STORE.loadTrain().list.filter(DD.valid);TRN.forEach(function(x){have[x.id]=1});(add||[]).forEach(function(x){if(!have[x.id])TRN.push(x)})}
 if(!STORE.saveTrain({list:TRN,cur:TCUR,pid:TPID}))toast(T("No space left to save more"))}
function trPid(){if(pById(TPID))return TPID;var n=SETUP.names.filter(function(x){return !ST.guest(x)})[0],p=n&&ST.byName(PLAYERS,n)||PLAYERS[0];return p?p.id:null}
function trName(){var p=pById(trPid());return p?p.n:T("Player {0}",1)}
/* ---------- översikten ---------- */
function trainView(){
 TD=TDONE=null;TPG="train";leave();nav("home");var pid=trPid(),p=pById(pid),h=top2("home",T("Training"));
 h+='<button class="vsr" data-a="drwho">'+av(p,p?p.n:"1","md")+'<span class="ell">'+esc(trName())+'</span><i>'+T("Change")+ICO.next+'</i></button>';
 if(TCUR)h+='<div class="going"><div><b>'+T("Exercise in progress")+'</b><span class="ell">'+esc(drName(TCUR.d))+'</span></div><button class="btn sm" data-a="drresume">'+T("Resume")+'</button><button class="btn sec sm" data-a="drdrop" style="color:var(--red)">'+T("End")+'</button></div>';
 var A=p?adviceFor(pid):[];
 h+='<h2>'+T("Suggested for you")+'</h2>'+(A.length?A.map(function(a){return '<button class="rule adv" data-a="drill" data-v="'+a.d+'"><span>'+esc(drName(a.d))+'<small>'+esc(adviceText(a))+'</small></span><i>'+ICO.next+'</i></button>'}).join(""):'<p class="sub">'+T("Play three matches of 301, 501 or 701 under your own name to get suggestions based on your own statistics.")+'</p>');
 h+='<h2>'+T("Exercises")+'</h2>'+DD.D.map(function(d){var R=DD.series(TRN,d.id,pid),b=DD.best(R,d.id);return '<button class="rule" data-a="drill" data-v="'+d.id+'"><span>'+esc(drName(d.id))+'<small>'+(b?T("Best {0}",drVal(d.id,b.v))+' · '+(R.length===1?T("1 session"):T("{0} sessions",R.length)):T("Not tried yet"))+'</small></span><i>'+ICO.next+'</i></button>'}).join("");
 h+='<h2>'+T("Play against yourself")+'</h2><button class="rule" data-a="drghost"><span>Ghost Mode<small>'+T("Race one of your own earlier legs, turn by turn.")+'</small></span><i>'+ICO.next+'</i></button><button class="rule" data-a="cocalc"><span>'+T("Checkout calculator")+'</span><i>'+ICO.next+'</i></button>';
 app.innerHTML=h}
function adviceFor(pid){var s=ST.compute(HIST,PLAYERS)[pid];return DD.advise(DT.deep(HIST.slice().sort(function(a,b){return a.t-b.t}).slice(-200),pid),ST.avg(s),TRN,pid)}
function adviceText(a){var x=a.a;return a.k==="out"?T("You take {0}% of the double-out finishes you get.",x[0]):a.k==="f9"?T("Your first nine ({0}) are no better than your average ({1}).",dec(x[0]),dec(x[1])):a.k==="low"?T("{0}% of your turns score below 40.",x[0]):a.k==="weak"?T("You have hit {0} with {1} of {2} darts.",x[0],x[1],x[2]):T("It has been a while, or you have not tried it yet.")}
function whoView(){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:28px">'+T("Who is training?")+'</div><div class="grd">'+PLAYERS.slice().sort(function(a,b){return ST.low(a.n).localeCompare(ST.low(b.n),I18N.lang)}).map(function(p){return '<button data-a="drpick" data-v="'+esc(p.id)+'" aria-pressed="'+(p.id===trPid())+'">'+av(p,p.n)+'<span>'+esc(p.n)+'</span></button>'}).join("")+'</div><form class="nf" id="tf"><input id="tn" maxlength="20" placeholder="'+T("Name")+'" aria-label="'+T("Name of the new player")+'" autocomplete="off"><button class="btn">'+T("Add")+'</button></form><button class="btn sec" style="margin-top:12px" data-a="cclose">'+T("Cancel")+'</button></div>'}
/* ---------- en övning ---------- */
function trendSvg(R,d){
 var D=R.slice(-20),W=340,H=120,l=34,r=10,t=10,b=10,vs=D.map(function(x){return x.v}),lo=Math.min.apply(null,vs),hi=Math.max.apply(null,vs);if(hi===lo){hi+=1;lo=Math.max(0,lo-1)}
 var X=function(i){return l+(W-l-r)*i/(D.length-1)},Y=function(v){return t+(H-t-b)*(1-(v-lo)/(hi-lo))},g=[lo,hi].map(function(v){return '<line x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#2A3B33"/><text x="'+(l-6)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+drVal(d,DD.BY[d].unit==="p"||DD.BY[d].unit==="out"?Math.round(v):v)+'</text>'}).join("");
 g+='<path d="'+D.map(function(x,i){return (i?"L":"M")+X(i).toFixed(1)+" "+Y(x.v).toFixed(1)}).join("")+'" fill="none" stroke="#2FB36B" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+D.map(function(x,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x.v).toFixed(1)+'" r="'+(i===D.length-1?5:3)+'" fill="'+(i===D.length-1?"#F5B83D":"#2FB36B")+'"/>'}).join("");
 return '<div class="gbox"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(T("Results from {0} to {1} over {2} sessions",drVal(d,D[0].v),drVal(d,D[D.length-1].v),D.length))+'">'+g+'</svg><p class="sub">'+(DD.BY[d].lo?T("Each dot is a session. Lower is better."):T("Each dot is a session."))+'</p></div>'}
function drillView(){
 TDONE=null;leave();nav("home");var d=TD,R=DD.series(TRN,d,trPid()),b=DD.best(R,d),n=R.length,h=top2("train",drName(d))+'<p class="sub drt">'+drText(d)+'</p>';
 if(TCUR&&TCUR.d===d)h+='<button class="btn" data-a="drresume">'+T("Resume")+'</button><button class="btn sec" style="margin-top:8px" data-a="drgo">'+T("Start over")+'</button>';
 else h+='<button class="btn" data-a="drgo">'+T("Start")+'</button>';
 if(n){
  h+='<h2>'+esc(trName())+'</h2><div class="tiles">'+tile(drVal(d,b.v),T("Best result"))+tile(drVal(d,R[n-1].v),T("Latest"))+tile(n,T("Sessions"))+'</div>'+(DD.BY[d].unit==="p"?"":'<p class="sub note">'+T("Result: {0}.",drUnit(d))+'</p>');
  if(n>1)h+='<h2>'+T("Progress")+'</h2>'+trendSvg(R,d);
  var c=d==="tre"?"T":d==="bob"||d==="dbl"?"D":"",w=c?DD.weak(TRN,trPid(),c):[];
  if(w.length)h+='<h2>'+(c==="D"?T("Your doubles"):T("Your trebles"))+'</h2>'+hitGrid(w.slice().sort(function(a,b){return hitNo(a.k)-hitNo(b.k)}))+'<p class="sub note">'+T("All sessions together. Shown after nine darts at the same target.")+'</p>';
  h+='<h2>'+T("Recent sessions")+'</h2><div class="recs">'+R.slice(-10).reverse().map(function(x){return '<div><span>'+dt(x.t,true)+'<small>'+accText(d,x.s)+'</small></span><b>'+drVal(d,x.v)+'</b></div>'}).join("")+'</div>'}
 app.innerHTML=h}
function hitNo(k){return k==="Bull"?99:+k.slice(1)}
function hitGrid(L){return '<div class="hg">'+L.map(function(o){var p=Math.round(o.h/o.d*100);return '<div><b>'+o.k+'</b><i><u style="height:'+p+'%"></u></i><small>'+p+'%</small></div>'}).join("")+'</div>'}
function accText(d,s){return DD.BY[d].kind==="fin"?T("{0} of {1} finished",s.h,s.d):T("{0} of {1} darts hit",s.h,s.d)}
/* ---------- pågående pass ---------- */
function drStart(){TCUR={id:"t"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),d:TD,pid:trPid(),t:Date.now(),L:""};saveTrain(null,true);sessView()}
function sessView(){
 var c=TCUR,d=c.d,q=DD.BY[d],s=DD.run(d,c.L),was=document.body.classList.contains("play");TD=d;
 document.body.classList.add("play");app.classList.remove("hm");enter("sess");if(!was)scrollTo(0,0);PLAY=true;wake();
 var big=q.kind==="fin"?String(s.goal):s.aim==="Bull"?"Bull":q.kind==="dart"?"20":s.aim,route=d==="c121"?E.checkout(s.goal,3,true):"",
  h='<div class="bar"><button class="btn sec sm" data-a="drpause">'+ICO.back+T("Training")+'</button><b class="ell">'+esc(drName(d))+'</b><button class="btn sec sm" data-a="drundo"'+(c.L?"":" disabled")+'>'+ICO.undo+T("Undo")+'</button></div>';
 h+='<div class="dn"><span>'+esc(c.pid&&pById(c.pid)?pById(c.pid).n:T("Player {0}",1))+'</span> · '+(q.kind==="dart"?T("dart {0} of {1}",s.i+1,s.n):q.kind==="fin"?T("attempt {0} of {1}",s.i+1,s.n):T("round {0} of {1}",s.i+1,s.n))+'</div><div class="prog"><i style="width:'+(s.i/s.n*100).toFixed(1)+'%"></i></div>';
 h+='<div class="co2 ses"><div class="cob">'+DartBoard.aims(route?route.split(" "):s.aim?[s.aim]:[])+'</div><div class="cor"><small>'+(q.kind==="fin"?T("Check out from"):T("Aim for"))+'</small><div class="cot"><b>'+big+'</b></div>'+(route?'<strong>'+route.split(" ").join(" · ")+'</strong>':"")+'<small>'+(q.kind==="fin"?T("Completed"):q.unit==="%"?T("Hits"):T("Points"))+'</small><span class="sv" aria-live="polite">'+(q.kind==="fin"||q.unit==="%"?s.h+" / "+s.d:s.v)+(d==="bob"&&s.i?'<em class="'+(s.add<0?"neg":"")+'">'+(s.add>0?"+":"−")+Math.abs(s.add)+'</em>':"")+'</span></div></div>';
 if(q.kind==="dart"){
  h+='<div class="disp ds">'+[0,1,2].map(function(i){var x=s.tn[i];return '<i class="'+(x?"on":i===s.tn.length?"nx":"")+'">'+(x?drDart(d,x):T("Dart {0}",i+1))+'</i>'}).join("")+'</div>';
  h+='<div class="trb t'+(d==="bull"?3:4)+'">'+(d==="bull"?["D","S","M"]:["T","S","D","M"]).map(function(k){return '<button data-a="drin" data-v="'+k+'"'+(k==="M"?' class="m"':"")+'>'+(k==="M"?T("Miss"):d==="bull"?(k==="D"?"Bull":"25"):{S:T("Single"),D:T("Double"),T:T("Treble")}[k])+'</button>'}).join("")+'</div>'}
 else if(q.kind==="hits")h+='<p class="sub trq">'+T("How many of three darts hit?")+'</p><div class="trb t3">'+[1,2,3].map(function(k){return '<button data-a="drin" data-v="'+k+'">'+k+'</button>'}).join("")+'</div><div class="trb t1"><button class="m" data-a="drin" data-v="0">'+T("None")+'</button></div>';
 else h+='<p class="sub trq">'+T("In which turn did you finish?")+'</p><div class="trb t3">'+(d==="c121"?[1,2,3]:[1,2,3,4,5,6,7,8,9]).map(function(k){return '<button data-a="drin" data-v="'+k+'">'+k+'</button>'}).join("")+'</div><div class="trb t1"><button class="m" data-a="drin" data-v="0">'+(d==="c121"?T("Missed"):T("Not within nine turns"))+'</button></div>';
 app.innerHTML=h}
function drDart(d,x){return x==="M"?T("Miss"):d==="bull"?(x==="D"?"Bull":"25"):x+"20"}
function drInput(v){
 if(!TCUR)return;var L=TCUR.L+v,s=DD.run(TCUR.d,L);if(!s)return;TCUR.L=L;snd("dart");buzz(12);
 if(!s.over){saveTrain(null,true);sessView();return}
 var x={id:TCUR.id,d:TCUR.d,pid:TCUR.pid,t:Date.now(),L:L},old=DD.best(DD.series(TRN,x.d,x.pid),x.d);TCUR=null;TDONE={x:x,s:s,old:old};saveTrain([x]);doneView()}
function doneView(){
 var x=TDONE.x,d=x.d,s=TDONE.s,o=TDONE.old,rec=!!o&&DD.better(d,s.v,o.v),h;leave();nav("home");enter("done");
 if(rec)snd("leg");
 h=top2("drill2",drName(d))+'<div class="dne'+(rec?" rec":"")+'" role="status"><small>'+(rec?T("New personal record!"):s.out?T("Out on {0}",s.out):T("Done!"))+'</small><b>'+drVal(d,s.v)+'</b><span>'+drUnit(d)+'</span></div><div class="recs"><div><span>'+T("Accuracy")+'<small>'+accText(d,s)+'</small></span><b>'+Math.round(DD.pc(s))+'%</b></div>'+(o?'<div><span>'+T("Previous best")+'</span><b>'+drVal(d,o.v)+'</b></div>':"")+(d==="d100"?'<div><span>'+T("Trebles")+'</span><b>'+(s.by.T||0)+'</b></div>':d==="bull"?'<div><span>Bull</span><b>'+(s.by.D||0)+'</b></div>':"")+'</div>';
 if(DD.BY[d].kind==="hits"&&d!=="bob")h+='<h2>'+T("Hits per target")+'</h2>'+hitGrid(Object.keys(s.by).sort(function(a,b){return hitNo(a)-hitNo(b)}).map(function(k){return {k:k,h:s.by[k][0],d:s.by[k][1]}}));
 h+='<div class="stack" style="margin-top:16px"><button class="btn" data-a="drgo">'+T("Once more")+'</button><button class="btn sec" data-a="drback">'+T("Undo last")+'</button></div>';
 app.innerHTML=h;scrollTo(0,0)}
/* ---------- Ghost Mode ---------- */
function ghostList(){return DD.ghosts(HIST,trPid(),DT.visits,ST.key)}
function ghostView(){
 TPG="ghost";leave();nav("home");var L=trPid()?ghostList():[],pid=trPid(),p=pById(pid),B={},h=top2("train","Ghost Mode")+'<p class="sub drt">'+T("Choose a leg that you won. The ghost scores exactly what you scored then, turn by turn. You start.")+'</p>';
 h+='<button class="vsr" data-a="drwho">'+av(p,p?p.n:"1","md")+'<span class="ell">'+esc(trName())+'</span><i>'+T("Change")+ICO.next+'</i></button>';
 if(!L.length){app.innerHTML=h+'<p class="sub">'+T("No legs to race yet. Win a leg of 301, 501 or 701 under your own name and it appears here. Matches from before version 2.11 have no saved turns.")+'</p>';return}
 L.forEach(function(g){var k=g.start+(g.dbl?"d":"s");if(!B[k]||g.d<B[k].d)B[k]=g});
 var row=function(g){return '<button class="rule" data-a="ghgo" data-v="'+esc(g.id)+'"><span>'+T("{0} darts",g.d)+'<small>'+g.start+(g.dbl?" "+T("double out"):"")+' · '+dt(g.t,true)+'</small></span><i>'+T("Play")+ICO.next+'</i></button>'};
 h+='<h2>'+T("Your best legs")+'</h2>'+Object.keys(B).sort().map(function(k){return row(B[k])}).join("")+'<h2>'+T("Latest legs")+'</h2>'+L.slice(0,GALL?50:5).map(row).join("")+(L.length>5&&!GALL?'<button class="btn sec" style="margin-top:10px" data-a="ghall">'+T("Show more")+'</button>':"")+'<p class="sub note">'+T("The match counts towards your average and records, like a match against the computer, but not wins or ranking.")+'</p>';
 app.innerHTML=h}
function ghostGame(g,pid){
 var p=pById(pid);if(!p||!g)return;closeSheet();
 G=E.create({type:"x01",start:g.start,dbl:g.dbl,legs:1,sets:1,names:[p.n,DartBot.name("g")],first:0});G.pid=[p.id,"bot:g"];G.bot=[null,{l:"g",g:g}];botReset();KP="";MULT=1;save();render()}
function isGhost(){return !!(G&&G.bot&&G.bot[1]&&G.bot[1].l==="g")}
/* spökets omgång: samma poäng som i det sparade legget */
function ghostStep(){var v=G.bot[G.cur].g.q[G.p[G.cur].turns]||[0,3];BX=[];snd("dart");after(E.submitTotal(G,v[0],v[1]),null,true)}
function ghostPanel(){var g=G.bot[1].g,n=G.p[1].turns;return '<div class="gho"><b>'+T("Ghost is throwing")+' …</b><span>'+T("{0} darts",g.d)+' · '+dt(g.t,true)+'</span><small>'+T("Turn {0} of {1}",Math.min(n+1,g.q.length),g.q.length)+'</small></div>'}
Object.assign(PACT,{
 train:function(){trainView();scrollTo(0,0)},drill:function(v){TD=v;drillView();scrollTo(0,0)},drill2:function(){drillView();scrollTo(0,0)},
 drgo:function(){drStart()},drresume:function(){sessView()},drpause:function(){trainView();scrollTo(0,0)},
 drdrop:function(){TCUR=null;saveTrain(null,true);trainView()},
 drundo:function(){if(TCUR&&TCUR.L){TCUR.L=TCUR.L.slice(0,-1);saveTrain(null,true);sessView()}},
 drin:drInput,
 /* ångra sista inmatningen i ett avslutat pass: passet tas bort ur historiken och fortsätter */
 drback:function(){var x=TDONE.x;TRN=STORE.loadTrain().list.filter(function(y){return DD.valid(y)&&y.id!==x.id});TCUR={id:x.id,d:x.d,pid:x.pid,t:x.t,L:x.L.slice(0,-1)};TDONE=null;saveTrain(null,true);sessView()},
 drwho:whoView,drpick:function(v){TPID=v;ov.hidden=true;saveTrain(null,true);if(TPG==="ghost")ghostView();else trainView()},
 drghost:function(){GALL=false;ghostView();scrollTo(0,0)},ghall:function(){GALL=true;ghostView()},
 ghgo:function(v){GH=v;if(G&&!G.over)askEnd("ghyes");else ghgo2()},ghyes:function(){ov.hidden=true;ghgo2()}});
function ghgo2(){var g=ghostList().filter(function(x){return x.id===GH})[0];ghostGame(g,trPid())}
document.addEventListener("submit",function(e){if(e.target.id!=="tf")return;e.preventDefault();var n=document.getElementById("tn").value.trim();if(ST.guest(n)){toast(n?T("Choose a name of your own"):T("Enter a name"));return}var c=PLAYERS.length,p=ST.ensure(PLAYERS,HIST,n);if(PLAYERS.length>c){savePlayers();save()}PACT.drpick(p.id)});
