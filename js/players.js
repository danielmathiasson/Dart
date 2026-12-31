/* Dart – vyer för spelare och statistik. Använder hjälpfunktioner och tillstånd från app.js. */
var ST=window.DartStats,PLAYERS=[],SORT="elo",PK=null,VK=null,GM="a",GI=-1,EK=null;
function loadPlayers(){var p=STORE.loadPlayers();PLAYERS=p||ST.fromHistory(HIST);if(!p&&PLAYERS.length){savePlayers();save()}}
function savePlayers(){if(!STORE.savePlayers(PLAYERS))toast("Det finns inte plats att spara mer")}
function pById(id){return PLAYERS.filter(function(p){return p.id===id})[0]||null}
function pName(k,fb){var p=pById(k);return p?p.n:fb||k.slice(2)}
function hName(m,i){return m.pid&&m.pid[i]?pName(m.pid[i],m.names[i]):m.names[i]}
function av(p,n,cls){return '<span class="av '+(cls||"")+'" aria-hidden="true">'+(p&&p.img?'<img alt="" src="'+esc(p.img)+'">':esc((n||"?").trim().split(/\s+/).slice(0,2).map(function(w){return w[0]}).join("").toUpperCase()))+'</span>'}
var ROBOT='<svg viewBox="0 0 24 24" class="rb"><path d="M12 3v3"/><rect x="5" y="6" width="14" height="11" rx="3"/><path d="M9 20.5h6M2.500 10.500v3M21.500 10.500v3"/><circle cx="9.300" cy="11.300" r="1.200" class="f"/><circle cx="14.700" cy="11.300" r="1.200" class="f"/></svg>'.replace(/(\.\d)00/g,"$1");
function botAv(c){return '<span class="av bt '+(c||"")+'" aria-hidden="true">'+ROBOT+'</span>'}
function show(h){app.innerHTML=h;scrollTo(0,0)}
/* ---------- val av sparade spelare på startsidan ---------- */
function savedChips(){
 var S=ST.compute(HIST,PLAYERS),inn=SETUP.names.map(ST.low),L=PLAYERS.filter(function(p){return inn.indexOf(ST.low(p.n))<0}),cap=SETUP.bot?7:8,full=SETUP.names.length>=cap&&!SETUP.names.some(ST.guest);
 if(full)return "";
 return '<div class="chips">'+(SETUP.names.length<cap?'<button data-a="add" class="new"><span>+ Ny</span></button>':"")+(SETUP.bot?"":'<button data-a="addbot" class="new"><span>+ Dator</span></button>')+L.sort(function(a,b){return ((S[b.id]||{}).last||b.t||0)-((S[a.id]||{}).last||a.t||0)}).map(function(p){return '<button data-a="chip" data-v="'+esc(p.id)+'" aria-label="Lägg till '+esc(p.n)+'">'+av(p,p.n)+'<span>'+esc(p.n)+'</span></button>'}).join("")+'</div>'}
function chip(id){
 var p=pById(id),L=SETUP.names,i=L.map(ST.low).indexOf(ST.low(p.n));
 if(i>=0){if(L.length>1)L.splice(i,1);else L[0]=""}
 else{for(i=0;i<L.length&&!ST.guest(L[i]);i++);if(i>=(SETUP.bot?7:8)){toast("Högst åtta spelare");return}L[i]=p.n}
 save();setupView()}
/* ---------- statistik ---------- */
function gLab(h){return h.type==="x01"?h.start+(h.dbl?" dubbel ut":""):h.type==="cricket"?"Cricket":"Around the Clock"}
function dt(t,y){return new Date(t).toLocaleDateString("sv-SE",y?{day:"numeric",month:"short",year:"numeric"}:{day:"numeric",month:"short"})}
function pct(s){return s.p?Math.round(s.w/s.p*100)+"%":"–"}
function segs(a,cur,L){return '<div class="seg sg">'+L.map(function(f){return '<button data-a="'+a+'" data-v="'+f[0]+'" aria-pressed="'+(cur===f[0])+'">'+f[1]+'</button>'}).join("")+'</div>'}
function pLink(m,i,t){return ST.isBot(m,i)?esc(hName(m,i)):'<button class="pk" data-a="player" data-v="'+esc(ST.key(m,i))+'">'+(t||"")+esc(hName(m,i))+'</button>'}
function matchCard(m){return '<div class="pc mc"><div class="n">🏆 '+pLink(m,m.win)+'</div><div class="st" style="text-align:right">'+esc(gLab(m))+'</div><div class="st">'+m.names.map(function(_,i){return pLink(m,i)}).join(" · ")+(result(m)?' · '+result(m):"")+'</div><div class="st" style="text-align:right">'+dt(m.t)+" "+new Date(m.t).toLocaleTimeString("sv-SE",{hour:"2-digit",minute:"2-digit"})+'</div></div>'}
function top2(back,t){return '<div class="bar"><button class="btn sec sm" data-a="'+back+'">‹ '+"Tillbaka"+'</button><b class="ell">'+esc(t)+'</b><span style="width:70px"></span></div>'}
function statsView(){
 nav("stats");PK=VK=null;var L=HIST.filter(function(h){return SF==="alla"||h.type===SF}),S=ST.compute(HIST,PLAYERS,SF),by=SORT==="avg"&&SF!=="alla"&&SF!=="x01"?"elo":SORT,R=ST.rank(S,by);
 var h=head("Statistik")+segs("sf",SF,[["alla","Alla"],["x01","301–701"],["cricket","Cricket"],["clock","Clock"]]);
/* alla spelare finns alltid med: först de som har en placering, sedan övriga med streck */
 var inR={};R.forEach(function(s){inR[s.k]=1});
 var all=ST.compute(HIST,PLAYERS),rest=PLAYERS.map(function(p){return p.id}).concat(Object.keys(all)).filter(function(k,i,a){return !inR[k]&&a.indexOf(k)===i}).map(function(k){return S[k]||{k:k,n:pName(k,all[k]&&all[k].n),p:0,w:0,d:0,none:1}}).sort(function(a,b){return a.n.localeCompare(b.n,"sv")});
 var last={elo:["Poäng",function(s){return Math.round(s.elo)}],wins:["Vinst%",pct],avg:["Snitt",function(s){return dec(ST.avg(s))}]}[by];
 var row=function(s,i,r){return '<tr'+(r&&i===0?' class="top"':'')+'><td>'+(r?i+1:"–")+'</td><td class="nm"><button data-a="player" data-v="'+esc(s.k)+'" aria-label="Visa statistik för '+esc(s.n)+'">'+av(pById(s.k),s.n)+'<span>'+esc(s.n)+'</span></button></td><td>'+s.p+'</td><td>'+s.w+'</td><td><b>'+(r||by!=="elo"?last[1](s):"–")+'</b></td></tr>'};
 h+='<h2>Topplista</h2>'+segs("sort",by,[["elo","Ranking"],["wins","Vinster"]].concat(SF==="alla"||SF==="x01"?[["avg","Snitt"]]:[]));
 if(R.length||rest.length)h+='<table class="sb"><tr><th></th><th>Spelare</th><th>Matcher</th><th>Vinster</th><th>'+last[0]+'</th></tr>'+R.map(function(s,i){return row(s,i,true)}).join("")+rest.map(function(s,i){return row(s,i,false)}).join("")+'</table><p class="sub note">Tryck på en spelare för att se all statistik. '+(by==="elo"?"Alla börjar på 1000, och en vinst ger fler poäng ju högre rankad motståndaren är.":by==="wins"?"Matcher ensam eller mot datorn räknas inte här.":"Snitt per tre pilar. Äldre matcher saknar pilstatistik.")+'</p>';
 else h+='<p class="sub">Inga spelare än. Spela en match med eget namn så dyker du upp här.</p>';
 if(L.length)h+='<h2>Historik</h2>'+L.slice().reverse().slice(0,50).map(matchCard).join("");
 app.innerHTML=h}
function tile(v,l){return '<div><b>'+v+'</b><span>'+l+'</span></div>'}
function playerView(){
 VK=null;var p=pById(PK),S=ST.compute(HIST,PLAYERS),s=S[PK];if(!p&&!s)return statsView();
 var n=p?p.n:s.n,h=top2("tostats","Spelare");
 h+='<div class="ph1">'+av(p,n,"xl")+'<div><strong>'+esc(n)+'</strong>'+(s&&s.p?'<span>Ranking '+Math.round(s.elo)+'</span>':"")+'</div></div>';
 if(!s)h+='<p class="sub">Inga avslutade matcher än.</p>';
 else{
  h+='<div class="tiles">'+tile(s.all,"Matcher")+tile(pct(s),"Vinst")+tile(dec(ST.avg(s)),"Snitt")+tile(s.co||"–","Högsta utgång")+tile(s.n180,"180")+tile(s.n140,"140+")+tile(s.n100,"100+")+tile(s.w,"Vinster")+tile(s.maxrun,"Vinster i rad")+'</div>';
  if(s.all>s.p)h+='<p class="sub note">Matcher ensam eller mot datorn räknas i snitt och rekord, men inte i vinster och ranking.</p>';
  h+='<h2>Utveckling</h2>'+segs("gm",GM,[["a","Snitt"],["w","Vinst%"]])+'<div id="gr">'+graph(s)+'</div>';
  var R=[];if(s.best!==null)R.push(["Bästa matchsnitt",dec(s.best)]);if(s.co)R.push(["Högsta utgång",s.co]);[301,501,701].forEach(function(x){if(s.bl[x])R.push(["Snabbaste leg i "+x,s.bl[x]+" pilar"])});if(s.m180)R.push(["Flest 180 i en match",s.m180]);if(s.maxrun>1)R.push(["Längsta vinstsvit",s.maxrun+" matcher"]);if(s.mpr!==null)R.push(["Bästa Cricket-match",dec(s.mpr)+" märken per omgång"]);
  if(R.length)h+='<h2>Personliga rekord</h2><div class="recs">'+R.map(function(r){return '<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join("")+'</div>';
  var O=ST.opponents(HIST,PK);
  if(O.length)h+='<h2>Inbördes möten</h2>'+O.map(function(o){var nm=S[o.k].n;return '<button class="vsr" data-a="vs" data-v="'+esc(o.k)+'">'+av(pById(o.k),nm)+'<span class="ell">'+esc(nm)+'</span><b>'+o.r.w.join("–")+'</b><i class="'+(o.r.w[0]>o.r.w[1]?"up":o.r.w[0]<o.r.w[1]?"dn2":"")+'">'+(o.r.w[0]>o.r.w[1]?"Leder":o.r.w[0]<o.r.w[1]?"Ligger under":"Lika")+'</i></button>'}).join("");
  var VB=["1","2","3","4","5","a"].filter(function(k){return s.vb[k]});
  if(VB.length)h+='<h2>Mot datorn</h2><div class="recs">'+VB.map(function(k){return '<div><span>'+DartBot.name(k==="a"?k:+k)+(k==="a"?" (anpassad)":"")+'</span><b>'+s.vb[k].join("–")+'</b></div>'}).join("")+'</div>';
  h+='<h2>Senaste matcher</h2>'+HIST.filter(function(m){return m.names.some(function(_,i){return ST.key(m,i)===PK})}).slice(-10).reverse().map(matchCard).join("")}
 app.innerHTML=h}
/* Graf: punkter = matcher, linje = rullande snitt över fem matcher (eller rakt genom punkterna när de är få). */
function graph(s){
 var D=s.ser.map(function(x){return {t:x.t,v:GM==="a"?x.a:x.wp}}).filter(function(x){return x.v!==null}),all=D.length;
 if(all<2)return '<p class="sub">Grafen visas efter två matcher'+(GM==="a"?" i 301, 501 eller 701":"")+'.</p>';
 var roll=GM==="a"&&all>=6;D.forEach(function(d,i){var q=D.slice(Math.max(0,i-4),i+1);d.r=roll?q.reduce(function(a,x){return a+x.v},0)/q.length:d.v});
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
 return '<div class="gbox"><div class="gtip"><b>'+f(D[sel].v)+u+'</b> '+dt(D[sel].t,true)+(roll?' · senaste fem: '+dec(D[sel].r):"")+'</div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(GM==="a"?"Snitt per match":"Vinstprocent")+' från '+f(D[0].v)+u+' till '+f(D[D.length-1].v)+u+' över '+D.length+' matcher">'+g+'</svg><p class="sub">'+(GM==="w"?"Vinstprocent efter varje match.":roll?"Punkterna är matcher, linjen är snittet av de fem senaste.":"Snitt per tre pilar i varje match.")+(all>30?" De 30 senaste visas.":"")+'</p></div>'}
function vsView(){
 var S=ST.compute(HIST,PLAYERS),r=ST.versus(HIST,PK,VK),A=S[PK],B=S[VK],tot=r.w[0]+r.w[1];if(!A||!B||!tot)return playerView();
 var row=function(l,a,b,x,y){return '<tr><td class="'+(x>y?"win":"")+'">'+a+'</td><th>'+l+'</th><td class="'+(y>x?"win":"")+'">'+b+'</td></tr>'},a=ST.avg(r.st[0]),b=ST.avg(r.st[1]),q=r.st;
 var h=top2("toplayer","Inbördes möten")+'<div class="duel"><div>'+av(pById(PK),A.n,"xl")+'<strong class="ell">'+esc(A.n)+'</strong></div><b>'+r.w.join("–")+'</b><div>'+av(pById(VK),B.n,"xl")+'<strong class="ell">'+esc(B.n)+'</strong></div></div>';
 h+='<div class="split" aria-hidden="true"><i style="flex:'+r.w[0]+'"></i><i style="flex:'+r.w[1]+'"></i></div><table class="cmp">'+row("Vinster",r.w[0],r.w[1],r.w[0],r.w[1]);
 if(a!==null||b!==null)h+=row("Snitt",dec(a),dec(b),a||0,b||0)+row("Högsta utgång",q[0].co||"–",q[1].co||"–",q[0].co,q[1].co)+row("180",q[0].n180,q[1].n180,q[0].n180,q[1].n180)+row("140+",q[0].n140,q[1].n140,q[0].n140,q[1].n140)+row("100+",q[0].n100,q[1].n100,q[0].n100,q[1].n100);
 h+=row("Ranking",Math.round(A.elo),Math.round(B.elo),Math.round(A.elo),Math.round(B.elo))+'</table><p class="sub note">Allt utom rankingen gäller bara matcherna mot varandra.</p><h2>Möten</h2>'+r.m.slice(0,20).map(matchCard).join("");
 app.innerHTML=h}
/* ---------- hantera spelare: egen sida, skild från statistiken ---------- */
function adminView(){
 nav("admin");EK=null;var S=ST.compute(HIST,PLAYERS),h=head("Spelare")+'<button class="btn sec" data-a="newplayer" style="color:var(--green)">+ Ny spelare</button><div style="height:12px"></div>';
 if(!PLAYERS.length)h+='<p class="sub">Inga sparade spelare än. Alla som spelar med eget namn sparas också automatiskt.</p>';
 h+=PLAYERS.slice().sort(function(a,b){return ST.low(a.n).localeCompare(ST.low(b.n),"sv")}).map(function(p){var c=(S[p.id]||{}).all||0;return '<button class="vsr" data-a="edit" data-v="'+esc(p.id)+'">'+av(p,p.n,"md")+'<span class="ell">'+esc(p.n)+'<small>'+(c?c+(c===1?" match":" matcher"):"Inga matcher än")+'</small></span><i>Ändra ›</i></button>'}).join("");
 app.innerHTML=h}
function editView(){
 var p=pById(EK);if(!p)return adminView();
 app.innerHTML=top2("admin","Ändra spelare")+'<div class="ed"><button class="avb" data-a="photo1" aria-label="'+(p.img?"Byt profilbild":"Lägg till profilbild")+'">'+av(p,p.n,"xl")+'<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></i></button><small>'+(p.img?"Tryck på bilden för att byta":"Tryck på cirkeln för att lägga till bild")+'</small><strong>'+esc(p.n)+'</strong></div><div class="stack"><button class="btn sec" data-a="rename">Byt namn</button>'+(p.img?'<button class="btn sec" data-a="nophoto">Ta bort bilden</button>':"")+'<button class="btn sec" data-a="delplayer" style="color:var(--red)">Ta bort spelaren</button></div>'}
function nameBox(t,v,act){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:28px">'+t+'</div><div class="pl"><input id="pn" maxlength="20" value="'+esc(v)+'" placeholder="Namn" aria-label="Namn"></div><button class="btn" data-a="'+act+'">Spara</button><button class="btn sec" data-a="cclose">Avbryt</button></div>';document.getElementById("pn").focus()}
function saveName(isNew){
 var n=document.getElementById("pn").value.trim(),p=isNew?null:pById(EK),e=ST.byName(PLAYERS,n);
 if(ST.guest(n)){toast(n?"Välj ett eget namn":"Skriv ett namn");return}
 if(e&&e!==p){toast("Det finns redan en spelare som heter "+e.n);return}
 if(isNew){p=ST.ensure(PLAYERS,HIST,n);EK=p.id}
 else{ST.link(HIST,p);var old=ST.low(p.n);p.n=n;SETUP.names=SETUP.names.map(function(x){return ST.low(x)===old?n:x});if(G)G.names=G.names.map(function(x,i){return G.pid&&G.pid[i]===p.id?n:x});ST.link(HIST,p)}
 savePlayers();save();ov.hidden=true;editView();scrollTo(0,0)}
/* Beskärning: dra för att flytta, nyp eller använd reglaget för att zooma. CR.x/y = bildens mitt mot ramens mitt i skärmpunkter. */
var CR=null,ZMAX=6;
function openCrop(file){
 var u=URL.createObjectURL(file),im=new Image();
 im.onerror=function(){URL.revokeObjectURL(u);toast("Bilden går inte att läsa")};
 im.onload=function(){
  if(!im.naturalWidth){im.onerror();return}
  ov.hidden=false;ov.innerHTML='<div class="box crop"><div class="w" style="font-size:26px">Anpassa bilden</div><div class="stage"></div><div class="zm"><span aria-hidden="true">−</span><input type="range" id="cz" min="0" max="100" value="0" aria-label="Zooma"><span aria-hidden="true">+</span></div><p>Dra för att flytta. Nyp med två fingrar för att zooma.</p><button class="btn" data-a="cropok">Använd bilden</button><button class="btn sec" data-a="cropno">Avbryt</button></div>';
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
 if(typeof claude!=="undefined"){toast("Att spara fil fungerar bara i din riktiga app");return}
 var d=new Date(),name="dart-"+d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)+".json",b=new Blob([JSON.stringify({app:"dart",ver:2,t:Date.now(),hist:HIST,players:PLAYERS})],{type:"application/json"});
 function dl(){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)}
 try{var f=new File([b],name,{type:"application/json"});if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(e){if(e.name!=="AbortError")dl()});return}}catch(e){}
 dl()}
function importFile(file){
 file.text().then(function(t){var r=ST.merge(HIST,PLAYERS,JSON.parse(t));if(!r)throw 0;savePlayers();save();settingsView();toast(r.matches||r.players?r.matches+(r.matches===1?" match":" matcher")+" och "+r.players+" spelare lades till":"Allt i filen fanns redan")}).catch(function(){toast("Filen går inte att läsa som en säkerhetskopia från Dart")})}
/* ---------- knappar ---------- */
var PACT={
 chip:function(v){chip(v)},sort:function(v){SORT=v;statsView()},player:function(v){PK=v;GI=-1;playerView();scrollTo(0,0)},tostats:function(){statsView();scrollTo(0,0)},toplayer:function(){playerView();scrollTo(0,0)},
 vs:function(v){VK=v;vsView();scrollTo(0,0)},gm:function(v){GM=v;GI=-1;playerView()},gp:function(v){GI=+v;document.getElementById("gr").innerHTML=graph(ST.compute(HIST,PLAYERS)[PK])},
 newplayer:function(){nameBox("Ny spelare","","addplayer")},addplayer:function(){saveName(true)},rename:function(){nameBox("Byt namn",pById(EK).n,"savename")},savename:function(){saveName(false)},
 admin:function(){adminView();scrollTo(0,0)},edit:function(v){EK=v;editView();scrollTo(0,0)},nophoto:function(){delete pById(EK).img;savePlayers();editView()},
 photo1:function(){document.getElementById("af").click()},
 delplayer:function(){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:28px">Ta bort '+esc(pById(EK).n)+'?</div><p>Profilen och bilden tas bort. Matcherna finns kvar i historiken.</p><button class="btn dng" data-a="delyes">Ja, ta bort</button><button class="btn sec" data-a="cclose">Avbryt</button></div>'},
 delyes:function(){var p=pById(EK);ST.unlink(HIST,p);PLAYERS=PLAYERS.filter(function(x){return x!==p});if(G&&G.pid)G.pid=G.pid.map(function(x){return x===p.id?null:x});ov.hidden=true;savePlayers();save();adminView();scrollTo(0,0)},
 cropok:useCrop,cropno:closeCrop,
 "export":exportFile,"import":function(){document.getElementById("bf").click()}};
document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(b&&PACT.hasOwnProperty(b.dataset.a))PACT[b.dataset.a](b.dataset.v)});
document.getElementById("af").addEventListener("change",function(e){var f=e.target.files[0];e.target.value="";if(f&&pById(EK))openCrop(f)});
document.getElementById("bf").addEventListener("change",function(e){var f=e.target.files[0];e.target.value="";if(f)importFile(f)});
