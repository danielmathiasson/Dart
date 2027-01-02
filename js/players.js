/* Dart – vyer för spelare och statistik. Använder hjälpfunktioner och tillstånd från app.js. */
var ST=window.DartStats,PLAYERS=[],SORT="elo",PK=null,VK=null,GM="a",GI=-1,EK=null,PP="all",DT=window.DartTurns;
function loadPlayers(){var p=STORE.loadPlayers();PLAYERS=p||ST.fromHistory(HIST);if(!p&&PLAYERS.length){savePlayers();save()}}
function savePlayers(){if(!STORE.savePlayers(PLAYERS))toast(T("No space left to save more"))}
function pById(id){return PLAYERS.filter(function(p){return p.id===id})[0]||null}
function pName(k,fb){var p=pById(k);return p?p.n:fb||k.slice(2)}
function hName(m,i){var n=m.names[i],q=m.pid&&m.pid[i];if(ST.isBot(m,i)){q=q.slice(4);return DartBot.name(q==="a"||q==="g"?q:+q)}return q?pName(q,n):gName(n)}
/* "Spelare 1", "Player 1" och "Spieler 1" är samma sorts tillfälliga namn: visa det på appens språk */
function gName(n){var k=/^(?:spelare|player|spieler) (\d+)$/i.exec(String(n).trim());return k?T("Player {0}",k[1]):n}
function av(p,n,cls){return '<span class="av '+(cls||"")+'" aria-hidden="true">'+(p&&p.img?'<img alt="" src="'+esc(p.img)+'">':esc((n||"?").trim().split(/\s+/).slice(0,2).map(function(w){return w[0]}).join("").toUpperCase()))+'</span>'}
var ROBOT='<svg viewBox="0 0 24 24" class="rb"><path d="M12 3v3"/><rect x="5" y="6" width="14" height="11" rx="3"/><path d="M9 20.5h6M2.500 10.500v3M21.500 10.500v3"/><circle cx="9.300" cy="11.300" r="1.200" class="f"/><circle cx="14.700" cy="11.300" r="1.200" class="f"/></svg>'.replace(/(\.\d)00/g,"$1");
function botAv(c){return '<span class="av bt '+(c||"")+'" aria-hidden="true">'+ROBOT+'</span>'}
function show(h){app.innerHTML=h;scrollTo(0,0)}
/* ---------- statistik ---------- */
function gLab(h){return h.type==="x01"?h.start+(h.dbl?" "+T("double out"):""):h.type==="cricket"?"Cricket":"Around the Clock"}
function dt(t,y){return new Date(t).toLocaleDateString(I18N.loc,y?{day:"numeric",month:"short",year:"numeric"}:{day:"numeric",month:"short"})}
function pct(s){return s.p?Math.round(s.w/s.p*100)+"%":"–"}
function segs(a,cur,L){return '<div class="seg sg">'+L.map(function(f){return '<button data-a="'+a+'" data-v="'+f[0]+'" aria-pressed="'+(cur===f[0])+'">'+f[1]+'</button>'}).join("")+'</div>'}
function pLink(m,i,t){return ST.isBot(m,i)?esc(hName(m,i)):'<button class="pk" data-a="player" data-v="'+esc(ST.key(m,i))+'">'+(t||"")+esc(hName(m,i))+'</button>'}
function matchCard(m){return '<div class="pc mc"><div class="n">'+DartBoard.ICON.cup+pLink(m,m.win)+'</div><div class="st" style="text-align:right">'+esc(gLab(m))+'</div><div class="st">'+m.names.map(function(_,i){return pLink(m,i)}).join(" · ")+(result(m)?' · '+result(m):"")+'</div><div class="st" style="text-align:right">'+dt(m.t)+" "+new Date(m.t).toLocaleTimeString(I18N.loc,{hour:"2-digit",minute:"2-digit"})+'</div></div>'}
function top2(back,t){return '<div class="bar"><button class="btn sec sm" data-a="'+back+'">'+DartBoard.ICON.back+T("Back")+'</button><b class="ell">'+esc(t)+'</b><span style="width:70px"></span></div>'}
function statsView(){
 nav("stats");PK=VK=null;var L=HIST.filter(function(h){return SF==="alla"||h.type===SF}),S=ST.compute(HIST,PLAYERS,SF),by=SORT==="avg"&&SF!=="alla"&&SF!=="x01"?"elo":SORT,R=ST.rank(S,by);
 var h=head(T("Stats"))+segs("sf",SF,[["alla",T("All")],["x01","301–701"],["cricket","Cricket"],["clock","Clock"]]);
/* alla spelare finns alltid med: först de som har en placering, sedan övriga med streck */
 var inR={};R.forEach(function(s){inR[s.k]=1});
 var all=ST.compute(HIST,PLAYERS),rest=PLAYERS.map(function(p){return p.id}).concat(Object.keys(all)).filter(function(k,i,a){return !inR[k]&&a.indexOf(k)===i}).map(function(k){return S[k]||{k:k,n:pName(k,all[k]&&all[k].n),p:0,w:0,d:0,none:1}}).sort(function(a,b){return a.n.localeCompare(b.n,I18N.lang)});
 var last={elo:[T("Points"),function(s){return Math.round(s.elo)}],wins:[T("Win %"),pct],avg:[T("Average"),function(s){return dec(ST.avg(s))}]}[by];
 var row=function(s,i,r){return '<tr'+(r&&i===0?' class="top"':'')+'><td>'+(r?i+1:"–")+'</td><td class="nm"><button data-a="player" data-v="'+esc(s.k)+'" aria-label="'+esc(T("Show statistics for {0}",gName(s.n)))+'">'+av(pById(s.k),s.n)+'<span>'+esc(gName(s.n))+'</span></button></td><td>'+s.p+'</td><td>'+s.w+'</td><td><b>'+(r||by!=="elo"?last[1](s):"–")+'</b></td></tr>'};
 h+='<h2>'+T("Leaderboard")+'</h2>'+segs("sort",by,[["elo",T("Ranking")],["wins",T("Wins total")]].concat(SF==="alla"||SF==="x01"?[["avg",T("Average")]]:[]));
 if(R.length||rest.length)h+='<table class="sb"><tr><th></th><th>'+T("Players")+'</th><th>'+T("Matches")+'</th><th>'+T("Wins total")+'</th><th>'+last[0]+'</th></tr>'+R.map(function(s,i){return row(s,i,true)}).join("")+rest.map(function(s,i){return row(s,i,false)}).join("")+'</table><p class="sub note">'+T("Tap a player to see all their statistics.")+' '+T(by==="elo"?"Everyone starts on 1000, and beating a higher-ranked opponent earns more points.":by==="wins"?"Solo matches and matches against the computer do not count here.":"Three-dart average. Older matches have no dart statistics.")+'</p>';
 else h+='<p class="sub">'+T("No players yet. Play a match under your own name and you will appear here.")+'</p>';
 if(L.length)h+='<h2>'+T("History")+'</h2>'+L.slice().reverse().slice(0,50).map(matchCard).join("");
 app.innerHTML=h}
function tile(v,l){return '<div><b>'+v+'</b><span>'+l+'</span></div>'}
/* spelarens siffror för den valda perioden */
function pStats(){var q=DT.period(HIST,PP,Date.now()),s=ST.compute(q.cur,PLAYERS)[PK],d=DT.deep(q.cur,PK);if(s)s.ser.forEach(function(x){x.f=d.by[x.id]===undefined?null:d.by[x.id]});return {s:s,d:d,was:q.prev?ST.avg(ST.compute(q.prev,PLAYERS)[PK]):null}}
function diffText(q){var a=ST.avg(q.s),d;if(a===null||q.was===null)return "";d=Math.round(a*10)/10-Math.round(q.was*10)/10;
 return '<p class="sub note">'+(Math.abs(d)<.05?T("Same average as the period before."):T(d>0?"Average {0} higher than the period before.":"Average {0} lower than the period before.",dec(Math.abs(d))))+'</p>'}
function turnCards(d){
 if(!d.m)return '<h2>'+T("Turns")+'</h2><p class="sub">'+T("Appears when you have finished a 301, 501 or 701 match. Older matches have no saved turns.")+'</p>';
 var B=DT.BUCK,mx=Math.max.apply(null,d.dist),h='<h2>'+T("Score per turn")+'</h2><div class="dst">'+d.dist.map(function(c,i){var p=Math.round(c/d.n*100);return '<div><span>'+B[i]+(i<5?"–"+(B[i+1]-1):"")+'</span><i><u style="width:'+(c?Math.max(1.5,c/mx*100):0).toFixed(1)+'%"></u></i><b>'+c+'</b><small>'+(c&&!p?"<1":p)+'%</small></div>'}).reverse().join("")+'</div>';
 var O=[["d",T("Double out")],["s",T("Straight out")]].filter(function(x){return d.out[x[0]][1]});
 if(O.length)h+='<h2>'+T("Checkouts taken")+'</h2><div class="recs">'+O.map(function(x){var o=d.out[x[0]];return '<div><span>'+x[1]+'<small>'+T("{0} of {1} turns",o[0],o[1])+'</small></span><b>'+Math.round(o[0]/o[1]*100)+'%</b></div>'}).join("")+'</div><p class="sub note">'+T("Turns that started on a score you could finish, and how often you did.")+'</p>';
 return h+'<p class="sub note">'+(d.m===1?T("Based on 1 match with saved turns."):T("Based on {0} matches with saved turns.",d.m))+'</p>'}
function playerView(){
 VK=null;var p=pById(PK),S=ST.compute(HIST,PLAYERS),s=S[PK];if(!p&&!s)return statsView();
 var n=p?p.n:gName(s.n),h=top2("tostats",T("Player"));
 h+='<div class="ph1">'+av(p,n,"xl")+'<div><strong>'+esc(n)+'</strong>'+(s&&s.p?'<span>'+T("Ranking")+' '+Math.round(s.elo)+'</span>':"")+'</div></div>';
 if(!s)h+='<p class="sub">'+T("No finished matches yet.")+'</p>';
 else{
  var Q=pStats(),c=Q.s,f9=Q.d.f9;h+=segs("pp",PP,[["w",T("7 days")],["m",T("30 days")],["y",T("1 year")],["all",T("All")]]);
  if(!c)h+='<p class="sub">'+T("No matches in this period.")+'</p>';
  else h+='<div class="tiles">'+tile(c.all,T("Matches"))+tile(c.w,T("Wins total"))+tile(pct(c),T("Win rate"))+tile(dec(ST.avg(c)),T("Average"))+tile(dec(f9),T("First nine"))+tile(c.co||"–",T("Highest checkout"))+tile(c.n180,"180")+tile(c.n140,"140+")+tile(c.n100,"100+")+'</div>'+diffText(Q);
  if(c&&c.all>c.p)h+='<p class="sub note">'+T("Solo matches and matches against the computer count towards averages and records, but not wins or ranking.")+'</p>';
  if(c)h+='<h2>'+T("Progress")+'</h2>'+segs("gm",GM,[["a",T("Average")],["f",T("First nine")],["w",T("Win %")]])+'<div id="gr">'+graph(c)+'</div>'+turnCards(Q.d);
  var R=[];if(s.best!==null)R.push([T("Best match average"),dec(s.best)]);if(s.co)R.push([T("Highest checkout"),s.co]);[301,501,701].forEach(function(x){if(s.bl[x])R.push([T("Fastest leg in {0}",x),T("{0} darts",s.bl[x])])});if(s.m180)R.push([T("Most 180s in a match"),s.m180]);if(s.maxrun>1)R.push([T("Longest winning streak"),T("{0} matches",s.maxrun)]);if(s.mpr!==null)R.push([T("Best Cricket match"),T("{0} marks per turn",dec(s.mpr))]);
  if(R.length)h+='<h2>'+T("Personal records")+'</h2><div class="recs">'+R.map(function(r){return '<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join("")+'</div>';
  var O=ST.opponents(HIST,PK);
  if(O.length)h+='<h2>'+T("Head to head")+'</h2>'+O.map(function(o){var nm=S[o.k].n;return '<button class="vsr" data-a="vs" data-v="'+esc(o.k)+'">'+av(pById(o.k),nm)+'<span class="ell">'+esc(nm)+'</span><b>'+o.r.w.join("–")+'</b><i class="'+(o.r.w[0]>o.r.w[1]?"up":o.r.w[0]<o.r.w[1]?"dn2":"")+'">'+(o.r.w[0]>o.r.w[1]?T("Leading"):o.r.w[0]<o.r.w[1]?T("Trailing"):T("Level"))+'</i></button>'}).join("");
  var VB=["1","2","3","4","5","a","g"].filter(function(k){return s.vb[k]});
  if(VB.length)h+='<h2>'+T("Against the computer")+'</h2><div class="recs">'+VB.map(function(k){return '<div><span>'+DartBot.name(k==="a"||k==="g"?k:+k)+(k==="a"?" ("+T("adaptive")+")":"")+'</span><b>'+s.vb[k].join("–")+'</b></div>'}).join("")+'</div>';
  h+='<h2>'+T("Recent matches")+'</h2>'+HIST.filter(function(m){return m.names.some(function(_,i){return ST.key(m,i)===PK})}).slice(-10).reverse().map(matchCard).join("")}
 app.innerHTML=h}
/* Graf: punkter = matcher, linje = rullande snitt över fem matcher (eller rakt genom punkterna när de är få). */
function graph(s){
 var D=s.ser.map(function(x){return {t:x.t,v:GM==="a"?x.a:GM==="f"?x.f:x.wp}}).filter(function(x){return x.v!==null}),all=D.length;
 if(all<2)return '<p class="sub">'+T(GM==="a"?"The chart appears after two matches of 301, 501 or 701.":GM==="f"?"The chart appears after two matches with saved turns.":"The chart appears after two matches.")+'</p>';
 var roll=GM!=="w"&&all>=6;D.forEach(function(d,i){var q=D.slice(Math.max(0,i-4),i+1);d.r=roll?q.reduce(function(a,x){return a+x.v},0)/q.length:d.v});
 D=D.slice(-30);var W=340,H=172,l=30,r=12,t=10,b=22,vs=D.map(function(d){return d.v}),step=GM==="w"?25:10,lo=GM==="w"?0:Math.floor(Math.min.apply(null,vs)/step)*step,hi=GM==="w"?100:Math.max(lo+step,Math.ceil(Math.max.apply(null,vs)/step)*step);
 while((hi-lo)/step>5)step*=2;hi=lo+Math.ceil((hi-lo)/step)*step;
 var X=function(i){return l+(W-l-r)*(D.length===1?.5:i/(D.length-1))},Y=function(v){return t+(H-t-b)*(1-(v-lo)/(hi-lo))},g="",i,sel=GI>=0&&GI<D.length?GI:D.length-1;
 for(var v=lo;v<=hi;v+=step)g+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#2A3B33"/><text x="'+(l-6)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v+'</text>';
 g+='<text x="'+l+'" y="'+(H-4)+'">'+dt(D[0].t)+'</text><text x="'+(W-r)+'" y="'+(H-4)+'" text-anchor="end">'+dt(D[D.length-1].t)+'</text>';
 g+='<line x1="'+X(sel)+'" x2="'+X(sel)+'" y1="'+t+'" y2="'+(H-b)+'" stroke="#93A79C" stroke-dasharray="3 3"/>';
 if(roll)D.forEach(function(d,j){g+='<circle cx="'+X(j)+'" cy="'+Y(d.v)+'" r="3" fill="#93A79C"/>'});
 g+='<path d="'+D.map(function(d,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Y(d.r).toFixed(1)}).join("")+'" fill="none" stroke="#2FB36B" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+X(sel)+'" cy="'+Y(D[sel].v)+'" r="5" fill="#F5B83D" stroke="#17221D" stroke-width="2"/>';
 var w=(W-l-r)/(D.length-1);D.forEach(function(d,j){g+='<rect data-a="gp" data-v="'+j+'" x="'+(X(j)-w/2)+'" y="0" width="'+w+'" height="'+H+'" fill="transparent"/>'});
 var u=GM==="w"?"%":"",f=function(x){return GM==="w"?Math.round(x):dec(x)};
 return '<div class="gbox"><div class="gtip"><b>'+f(D[sel].v)+u+'</b> '+dt(D[sel].t,true)+(roll?' · '+T("last five: {0}",dec(D[sel].r)):"")+'</div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+T(GM!=="w"?"Average per match from {0} to {1} over {2} matches":"Win rate from {0} to {1} over {2} matches",f(D[0].v)+u,f(D[D.length-1].v)+u,D.length)+'">'+g+'</svg><p class="sub">'+(GM==="w"?T("Win rate after each match."):roll?T("Dots are matches, the line is the average of the last five."):T(GM==="f"?"Average of the first nine darts in each leg.":"Three-dart average in each match."))+(all>30?" "+T("Showing the last 30."):"")+'</p></div>'}
function vsView(){
 var S=ST.compute(HIST,PLAYERS),r=ST.versus(HIST,PK,VK),A=S[PK],B=S[VK],tot=r.w[0]+r.w[1];if(!A||!B||!tot)return playerView();
 var row=function(l,a,b,x,y){return '<tr><td class="'+(x>y?"win":"")+'">'+a+'</td><th>'+l+'</th><td class="'+(y>x?"win":"")+'">'+b+'</td></tr>'},a=ST.avg(r.st[0]),b=ST.avg(r.st[1]),q=r.st,fa=DT.deep(r.m,PK).f9,fb=DT.deep(r.m,VK).f9;
 var h=top2("toplayer",T("Head to head"))+'<div class="duel"><div>'+av(pById(PK),A.n,"xl")+'<strong class="ell">'+esc(A.n)+'</strong></div><b>'+r.w.join("–")+'</b><div>'+av(pById(VK),B.n,"xl")+'<strong class="ell">'+esc(B.n)+'</strong></div></div>';
 h+='<div class="split" aria-hidden="true"><i style="flex:'+r.w[0]+'"></i><i style="flex:'+r.w[1]+'"></i></div><table class="cmp">'+row(T("Wins total"),r.w[0],r.w[1],r.w[0],r.w[1]);
 if(a!==null||b!==null)h+=row(T("Average"),dec(a),dec(b),a||0,b||0)+(fa!==null&&fb!==null?row(T("First nine"),dec(fa),dec(fb),fa,fb):"")+row(T("Highest checkout"),q[0].co||"–",q[1].co||"–",q[0].co,q[1].co)+row("180",q[0].n180,q[1].n180,q[0].n180,q[1].n180)+row("140+",q[0].n140,q[1].n140,q[0].n140,q[1].n140)+row("100+",q[0].n100,q[1].n100,q[0].n100,q[1].n100);
 h+=row(T("Ranking"),Math.round(A.elo),Math.round(B.elo),Math.round(A.elo),Math.round(B.elo))+'</table><p class="sub note">'+T("Everything except ranking covers only their matches against each other.")+'</p><h2>'+T("Meetings")+'</h2>'+r.m.slice(0,20).map(matchCard).join("");
 app.innerHTML=h}
/* ---------- hantera spelare: egen sida, skild från statistiken ---------- */
function adminView(){
 nav("admin");EK=null;var S=ST.compute(HIST,PLAYERS),h=head(T("Players"))+'<button class="btn sec" data-a="newplayer" style="color:var(--green)">+ '+T("New player")+'</button><div style="height:12px"></div>';
 if(!PLAYERS.length)h+='<p class="sub">'+T("No saved players yet. Anyone who plays under their own name is saved automatically.")+'</p>';
 h+=PLAYERS.slice().sort(function(a,b){return ST.low(a.n).localeCompare(ST.low(b.n),I18N.lang)}).map(function(p){var c=(S[p.id]||{}).all||0;return '<button class="vsr" data-a="edit" data-v="'+esc(p.id)+'">'+av(p,p.n,"md")+'<span class="ell">'+esc(p.n)+'<small>'+(c?(c===1?T("1 match"):T("{0} matches",c)):T("No matches yet"))+'</small></span><i>'+T("Edit")+DartBoard.ICON.next+'</i></button>'}).join("");
 app.innerHTML=h}
function editView(){
 var p=pById(EK);if(!p)return adminView();
 app.innerHTML=top2("admin",T("Edit player"))+'<div class="ed"><button class="avb" data-a="photo1" aria-label="'+(p.img?T("Change profile picture"):T("Add profile picture"))+'">'+av(p,p.n,"xl")+'<i>'+DartBoard.ICON.cam+'</i></button><small>'+(p.img?T("Tap the picture to change it"):T("Tap the circle to add a picture"))+'</small><strong>'+esc(p.n)+'</strong></div><div class="stack"><button class="btn sec" data-a="rename">'+T("Rename")+'</button>'+(p.img?'<button class="btn sec" data-a="nophoto">'+T("Remove picture")+'</button>':"")+'<button class="btn sec" data-a="delplayer" style="color:var(--red)">'+T("Delete player")+'</button></div>'}
function nameBox(t,v,act){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:28px">'+t+'</div><div class="pl"><input id="pn" maxlength="20" value="'+esc(v)+'" placeholder="'+T("Name")+'" aria-label="'+T("Name")+'"></div><button class="btn" data-a="'+act+'">'+T("Save")+'</button><button class="btn sec" data-a="cclose">'+T("Cancel")+'</button></div>';document.getElementById("pn").focus()}
function saveName(isNew){
 var n=document.getElementById("pn").value.trim(),p=isNew?null:pById(EK),e=ST.byName(PLAYERS,n);
 if(ST.guest(n)){toast(n?T("Choose a name of your own"):T("Enter a name"));return}
 if(e&&e!==p){toast(T("There is already a player called {0}",e.n));return}
 if(isNew){p=ST.ensure(PLAYERS,HIST,n);EK=p.id}
 else{ST.link(HIST,p);var old=ST.low(p.n);p.n=n;SETUP.names=SETUP.names.map(function(x){return ST.low(x)===old?n:x});if(G)G.names=G.names.map(function(x,i){return G.pid&&G.pid[i]===p.id?n:x});ST.link(HIST,p);CUPS.forEach(function(c){CU.rename(c,old,n)});saveCups()}
 savePlayers();save();ov.hidden=true;editView();scrollTo(0,0)}
/* Beskärning: dra för att flytta, nyp eller använd reglaget för att zooma. CR.x/y = bildens mitt mot ramens mitt i skärmpunkter. */
var CR=null,ZMAX=6;
function openCrop(file){
 var u=URL.createObjectURL(file),im=new Image();
 im.onerror=function(){URL.revokeObjectURL(u);toast(T("The picture cannot be read"))};
 im.onload=function(){
  if(!im.naturalWidth){im.onerror();return}
  ov.hidden=false;ov.innerHTML='<div class="box crop"><div class="w" style="font-size:26px">'+T("Adjust picture")+'</div><div class="stage"></div><div class="zm"><span aria-hidden="true">−</span><input type="range" id="cz" min="0" max="100" value="0" aria-label="'+T("Zoom")+'"><span aria-hidden="true">+</span></div><p>'+T("Drag to move. Pinch with two fingers to zoom.")+'</p><button class="btn" data-a="cropok">'+T("Use picture")+'</button><button class="btn sec" data-a="cropno">'+T("Cancel")+'</button></div>';
  var st=ov.querySelector(".stage"),V=st.clientWidth;im.alt="";im.draggable=false;st.appendChild(im);
  CR={im:im,u:u,V:V,b:V/Math.min(im.naturalWidth,im.naturalHeight),z:1,x:0,y:0,p:{}};
  im.style.width=im.naturalWidth*CR.b+"px";im.style.height=im.naturalHeight*CR.b+"px";drawCrop();
  st.addEventListener("pointerdown",function(e){st.setPointerCapture(e.pointerId);CR.p[e.pointerId]=[e.clientX,e.clientY];e.preventDefault()});
  st.addEventListener("pointermove",function(e){
   var P=CR&&CR.p,o=P&&P[e.pointerId];if(!o)return;var ids=Object.keys(P),n=[e.clientX,e.clientY];
   if(ids.length===1){CR.x+=n[0]-o[0];CR.y+=n[1]-o[1];P[e.pointerId]=n;drawCrop();return}
   var q=P[ids.filter(function(k){return k!==String(e.pointerId)})[0]],r=st.getBoundingClientRect(),d0=Math.hypot(o[0]-q[0],o[1]-q[1]),d1=Math.hypot(n[0]-q[0],n[1]-q[1]);
   CR.x+=(n[0]-o[0])/2;CR.y+=(n[1]-o[1])/2;P[e.pointerId]=n;
   if(d0>5)zoomCrop(CR.z*d1/d0,(n[0]+q[0])/2-r.left-V/2,(n[1]+q[1])/2-r.top-V/2);else drawCrop()});
  ["pointerup","pointercancel"].forEach(function(t){st.addEventListener(t,function(e){if(CR)delete CR.p[e.pointerId]})});
  ["touchstart","touchmove"].forEach(function(t){st.addEventListener(t,function(e){e.preventDefault()},{passive:false})}); /* annars sväljer webbläsaren nästa tryck efter ett drag */
  st.addEventListener("wheel",function(e){e.preventDefault();var r=st.getBoundingClientRect();zoomCrop(CR.z*Math.exp(-e.deltaY*.002),e.clientX-r.left-V/2,e.clientY-r.top-V/2)},{passive:false});
  document.getElementById("cz").addEventListener("input",function(e){zoomCrop(Math.pow(ZMAX,e.target.value/100),0,0)})};
 im.src=u}
/* zooma så att punkten (px,py) i ramen ligger kvar under fingrarna */
function zoomCrop(z,px,py){z=Math.max(1,Math.min(ZMAX,z));var k=z/CR.z;CR.x=px+(CR.x-px)*k;CR.y=py+(CR.y-py)*k;CR.z=z;drawCrop()}
function drawCrop(){
 var s=CR.b*CR.z,mx=Math.max(0,(CR.im.naturalWidth*s-CR.V)/2),my=Math.max(0,(CR.im.naturalHeight*s-CR.V)/2);
 CR.x=Math.max(-mx,Math.min(mx,CR.x));CR.y=Math.max(-my,Math.min(my,CR.y));
 CR.im.style.transform="translate(-50%,-50%) translate("+CR.x+"px,"+CR.y+"px) scale("+CR.z+")";
 document.getElementById("cz").value=Math.log(CR.z)/Math.log(ZMAX)*100}
function closeCrop(){if(CR)URL.revokeObjectURL(CR.u);CR=null;ov.hidden=true;ov.innerHTML=""}
function useCrop(){
 var p=pById(EK),s=CR.b*CR.z,k=CR.V/s,c=document.createElement("canvas");c.width=c.height=320;
 var g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(CR.im,CR.im.naturalWidth/2-CR.x/s-k/2,CR.im.naturalHeight/2-CR.y/s-k/2,k,k,0,0,320,320);
 var u=c.toDataURL("image/jpeg",.85);closeCrop();if(p){p.img=u;savePlayers();editView()}}
/* ---------- säkerhetskopia ---------- */
function exportFile(){
 if(typeof claude!=="undefined"){toast(T("Saving a file only works in the real app"));return}
 var d=new Date(),name="dartpocket-"+d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)+".json",b=new Blob([JSON.stringify({app:"dart",ver:2,t:Date.now(),hist:HIST,players:PLAYERS,cups:CUPS,train:TRN})],{type:"application/json"});
 function dl(){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)}
 try{var f=new File([b],name,{type:"application/json"});if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(e){if(e.name!=="AbortError")dl()});return}}catch(e){}
 dl()}
function importFile(file){
 file.text().then(function(t){var d=JSON.parse(t),r=ST.merge(HIST,PLAYERS,d);if(!r)throw 0;var nc=CUPS.length;(Array.isArray(d.cups)?d.cups:[]).forEach(function(c){if(CU.valid(c)&&!cupById(c.id))CUPS.push(c)});saveCups();savePlayers();save();var tn=TRN.length;saveTrain((Array.isArray(d.train)?d.train:[]).filter(DD.valid).map(function(x){return {id:x.id,d:x.d,pid:r.map[x.pid]||null,t:x.t,L:x.L}}));tn=TRN.length-tn;settingsView();nc=CUPS.length-nc;toast(r.matches||r.players||nc||tn?T("Added: {0} matches, {1} players, {2} tournaments, {3} training sessions",r.matches,r.players,nc,tn):T("Everything in the file was already here"))}).catch(function(){toast(T("This file is not a DartPocket backup"))})}
/* ---------- knappar ---------- */
var PACT={
 sort:function(v){SORT=v;statsView()},player:function(v){PK=v;GI=-1;playerView();scrollTo(0,0)},tostats:function(){statsView();scrollTo(0,0)},toplayer:function(){playerView();scrollTo(0,0)},
 vs:function(v){VK=v;vsView();scrollTo(0,0)},gm:function(v){GM=v;GI=-1;playerView()},gp:function(v){GI=+v;document.getElementById("gr").innerHTML=graph(pStats().s)},pp:function(v){PP=v;GI=-1;playerView()},
 newplayer:function(){nameBox(T("New player"),"","addplayer")},addplayer:function(){saveName(true)},rename:function(){nameBox(T("Rename"),pById(EK).n,"savename")},savename:function(){saveName(false)},
 admin:function(){adminView();scrollTo(0,0)},edit:function(v){EK=v;editView();scrollTo(0,0)},nophoto:function(){delete pById(EK).img;savePlayers();editView()},
 photo1:function(){document.getElementById("af").click()},
 delplayer:function(){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:28px">'+esc(T("Delete {0}?",pById(EK).n))+'</div><p>'+T("The profile, picture and training results are deleted. The matches stay in the history.")+'</p><button class="btn dng" data-a="delyes">'+T("Yes, delete")+'</button><button class="btn sec" data-a="cclose">'+T("Cancel")+'</button></div>'},
 delyes:function(){var p=pById(EK);ST.unlink(HIST,p);PLAYERS=PLAYERS.filter(function(x){return x!==p});if(G&&G.pid)G.pid=G.pid.map(function(x){return x===p.id?null:x});ov.hidden=true;TRN=TRN.filter(function(x){return x.pid!==p.id});if(TCUR&&TCUR.pid===p.id)TCUR=null;saveTrain(null,true);savePlayers();save();adminView();scrollTo(0,0)},
 cropok:useCrop,cropno:closeCrop,
 "export":exportFile,"import":function(){document.getElementById("bf").click()}};
document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(b&&PACT.hasOwnProperty(b.dataset.a))PACT[b.dataset.a](b.dataset.v)});
document.getElementById("af").addEventListener("change",function(e){var f=e.target.files[0];e.target.value="";if(f&&pById(EK))openCrop(f)});
document.getElementById("bf").addEventListener("change",function(e){var f=e.target.files[0];e.target.value="";if(f)importFile(f)});
