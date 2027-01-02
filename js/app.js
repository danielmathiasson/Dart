var GAMES=[
 {id:"x01",name:"301–701",desc:"Count down from the starting score to exactly zero."},
 {id:"cricket",name:"Cricket",desc:"Close 20–15 and Bull. Score on numbers your opponents have not closed."},
 {id:"clock",name:"Clock",desc:"Around the Clock: hit 1 to 20 in order, then Bull."}];
var APPVER="2.13.1";
var HIST=[],SF="alla",SETUP={game:"x01",start:301,dbl:false,names:["",""],legs:1,sets:1,entry:"total",voice:false,vl:"",snd:false,bot:0,wake:true},G=null,KP="",MULT=1;
var E=window.Engine,LS=null;try{LS=window.localStorage}catch(e){}
var IDB=null;try{IDB=window.indexedDB||null}catch(e){}
var STORE=DartStore.make(LS||{getItem:function(){return null},setItem:function(){throw 0},removeItem:function(){}},E,IDB),WARNED=false;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function load(){return STORE.load().then(function(s){if(s.setup)SETUP=Object.assign(SETUP,s.setup);if(s.game)G=s.game;HIST=s.hist;if(!SETUP.vl)SETUP.vl=I18N.lang;if(s.lost)setTimeout(function(){toast(T("The history could not be loaded. Close the app and open it again."))},1500)})}
/* light = bara matchen har ändrats, inte historiken: används vid varje kast */
function save(light){tvPush();if(!STORE.save(SETUP,G,HIST,light===true)&&!WARNED){WARNED=true;toast(T("Cannot save on this device"))}}
var app=document.getElementById("app"),ov=document.getElementById("ov");
function logo(){return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#17221D" stroke="#2A3B33" stroke-width="2"/><circle cx="24" cy="24" r="16" fill="#E5484D"/><circle cx="24" cy="24" r="11" fill="#F2F6F3"/><circle cx="24" cy="24" r="6" fill="#2FB36B"/><circle cx="24" cy="24" r="2.4" fill="#E5484D"/></svg>'}
/* ---------- setup ---------- */
function opt(l,a,cur,L){return '<div class="opt"><span>'+l+'</span><div class="seg">'+L.map(function(x){return '<button data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'"'+(x[2]?' aria-label="'+x[2]+'"':"")+'>'+x[1]+'</button>'}).join("")+'</div></div>'}
function bo(L,u){return L.map(function(n){return [n,n,T(u,n)]})}
function leave(){PLAY=false;clearTimeout(BT);wake();clearFx();if(document.body.classList.contains("play")){document.body.classList.remove("play");scrollTo(0,0)}}
/* ---------- menyraden längst ner (döljs under match) ---------- */
var NAV=[["home","Play",'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r=".9"/>'],
 ["admin","Players",'<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c.4-4 3-6 6.5-6s6.1 2 6.5 6M15.500 4.700a3.600 3.600 0 0 1 0 6.600M18 14.600c2 .8 3.200 2.600 3.500 5.400"/>'],
 ["stats","Stats",'<path d="M5 20v-6M12 20V5M19 20v-9" stroke-width="3"/>'],
 ["settings","Settings",'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>']];
/* Under Spela ligger allt man kan spela. Nya lägen läggs till här, inte i menyn längst ner. PT = det som visas nu. */
var PT="home",PLAYTABS=[["home","Match tab"],["cup","Tournament"],["train","Training"]];
function hero(t){return '<header class="hero"><svg viewBox="0 0 200 200" aria-hidden="true">'+DartBoard.face()+'</svg><div><h1 aria-label="DartPocket">DA<span>R</span>T<b>POCKET</b></h1><p>Your game. Your score.</p><small>'+T("Version {0}",APPVER)+'</small></div></header><div class="pts" role="group" aria-label="'+T("Play")+'">'+PLAYTABS.map(function(x){return '<button data-a="'+x[0]+'" aria-pressed="'+(x[0]===t)+'">'+T(x[1])+'</button>'}).join("")+'</div>'}
var VW="";
/* mjuk övergång när man byter sida, men inte när samma sida ritas om */
function enter(k){if(VW===k)return;VW=k;app.classList.remove("vw");void app.offsetWidth;app.classList.add("vw")}
function nav(t){if(t==="home"||t==="cup"||t==="train"){PT=t;t="home"}enter(t);app.classList.remove("hm");document.getElementById("nav").setAttribute("aria-label",T("Menu"));document.getElementById("nav").setAttribute("aria-label",T("Menu"));document.getElementById("nav").innerHTML=NAV.map(function(n){return '<button data-a="'+n[0]+'"'+(n[0]===t?' aria-current="page"':"")+'><svg viewBox="0 0 24 24" aria-hidden="true">'+n[2]+'</svg><span>'+T(n[1])+'</span></button>'}).join("")}
function head(t){return '<h1 class="pt">'+t+'</h1>'}
/* Spela-fliken visar bara valen i korthet; detaljerna ligger i ett ark som öppnas nerifrån. SHEET = {k:"match"} eller {k:"who",i:plats} */
var SHEET=null;
/* En ny version hämtas i bakgrunden (sw.js). När den är på plats visas en ruta på startsidan, men aldrig medan en match pågår. */
var UPD=false;
(function(){
 var w=navigator.serviceWorker,had=w&&w.controller,at=Date.now();if(!w)return;
 w.addEventListener("controllerchange",function(){if(!had){had=true;return}UPD=true;if(app.classList.contains("hm")&&!SHEET)setupView()});
 document.addEventListener("visibilitychange",function(){if(document.hidden||Date.now()-at<36e5)return;at=Date.now();w.getRegistration().then(function(r){if(r)return r.update()}).catch(function(){})});
})();
function setupView(){
 PREV=[];var x=SETUP.game==="x01",n=SETUP.names.length,f=E.need,tot=n+(SETUP.bot?1:0);
 var h=hero("home");
 if(G&&!G.over)h+='<div class="going"><div><b>'+T("Match in progress")+'</b><span class="ell">'+esc(G.names.join(" – "))+'</span></div><button class="btn sm" data-a="resume">'+T("Resume")+'</button><button class="btn sec sm" data-a="endask" style="color:var(--red)">'+T("End")+'</button></div>';
 else if(UPD)h+='<div class="going" role="status"><div><b>'+T("New version available")+'</b><span>'+T("Your matches are kept.")+'</span></div><button class="btn sm" data-a="update">'+T("Update")+'</button></div>';
 h+='<div class="gt">'+[["x01",SETUP.start,T("Count down")],["cricket",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M7 7l10 10"/><circle cx="12" cy="12" r="10"/></svg>',"Cricket"],["clock",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5V12l3.5 2.2"/><circle cx="12" cy="12" r="10"/></svg>',"Clock"]].map(function(g){return '<button data-a="game" data-v="'+g[0]+'" aria-pressed="'+(SETUP.game===g[0])+'"><b>'+g[1]+'</b><span>'+g[2]+'</span></button>'}).join("")+'</div>';
 h+='<button class="rule" data-a="sheet"><span>'+(x?SETUP.start+", "+T(SETUP.dbl?"double out":"straight out"):GAMES.filter(function(g){return g.id===SETUP.game})[0].id==="cricket"?T("Cricket, 20–15 and Bull"):T("Around the Clock, 1–20 and Bull"))+'<small>'+(SETUP.sets>1?T("First to {0} sets, {1} legs per set",f(SETUP.sets),f(SETUP.legs)):SETUP.legs>1?T("Best of {0}, first to {1} legs",SETUP.legs,f(SETUP.legs)):T("One leg decides it"))+'</small></span><i>'+T("Edit")+ICO.next+'</i></button>';
 h+='<div class="lab"><span>'+T("Players")+'</span>'+(tot>1?'<button data-a="delall">'+T("Remove all")+'</button>':"")+'</div><div class="slots">';
 SETUP.names.forEach(function(nm,i){var g=ST.guest(nm),p=g?null:ST.byName(PLAYERS,nm),t=g?T("Player {0}",i+1):nm;h+='<div class="slot'+(g?" g":"")+'"><button data-a="slot" data-v="'+i+'" aria-label="'+esc(T("{0}, change player",t))+'">'+av(p,g?String(i+1):nm)+'<span class="nm2">'+esc(t)+'</span></button>'+(n>1||!g?'<button class="rm" data-a="del" data-i="'+i+'" aria-label="'+esc(T("Remove {0} from the match",t))+'">'+ICO.x+'</button>':"")+'</div>'});
 if(SETUP.bot)h+='<div class="slot"><button data-a="slot" data-v="bot" aria-label="'+T("{0}, change level",DartBot.name(SETUP.bot))+'">'+botAv()+'<span class="nm2">'+DartBot.name(SETUP.bot)+'</span></button><button class="rm" data-a="delbot" aria-label="'+T("Remove the computer from the match")+'">'+ICO.x+'</button></div>';
 if(tot<8)h+='<div class="slot add"><button data-a="slot" data-v="'+n+'"><span class="av" aria-hidden="true">+</span><span class="nm2">'+T("Add")+'</span></button></div>';
 h+='</div><div class="go"><button class="btn" data-a="start-game">'+T("Start match")+'</button></div>';
 leave();nav("home");app.classList.add("hm");app.innerHTML=h;if(SHEET&&SHEET.k!=="cup")sheetView()}
function openSheet(s){SHEET=s;sheetView();ov.firstChild.scrollTop=0}
function closeSheet(){if(!SHEET)return;SHEET=null;ov.hidden=true;ov.className="";ov.innerHTML=""}
function sheetView(){
 var x=SETUP.game==="x01",h,k=ov.firstChild&&SHEET.on?ov.firstChild.scrollTop:0,b=SETUP.bot,i=SHEET.i;
 function hd(t){return '<div class="sh"><b>'+t+'</b><button data-a="sclose" aria-label="'+T("Close")+'">'+ICO.x+'</button></div>'}
 if(SHEET.k==="match"){
  h=hd(T("Match"))+'<p class="sub">'+T(GAMES.filter(function(g){return g.id===SETUP.game})[0].desc)+'</p>';
  if(x)h+=opt(T("Start"),"start",SETUP.start,[[301,301],[501,501],[701,701]])+opt(T("Finish"),"dbl",SETUP.dbl?1:0,[[0,T("Straight out")],[1,T("Double out")]]);
  h+=opt(SETUP.sets>1?T("Legs per set"):T("Best of legs"),"legs",SETUP.legs,bo([1,3,5,7,9],"Best of {0} legs"))+opt(T("Best of sets"),"sets",SETUP.sets,[[1,T("Off"),T("No sets")]].concat(bo([3,5,7,9],"Best of {0} sets")))+'<p class="sum">'+fmtText(SETUP)+'</p><button class="btn" style="margin-top:14px" data-a="sclose">'+T("Done")+'</button>'}
 else{
  var inn=SETUP.names.map(ST.low),S=ST.compute(HIST,PLAYERS),L=PLAYERS.filter(function(p){return inn.indexOf(ST.low(p.n))<0}).sort(function(a,c){return ((S[c.id]||{}).last||c.t||0)-((S[a.id]||{}).last||a.t||0)}),bot=i==="bot",ad=i===SETUP.names.length;
  h=hd(bot?T("Computer level"):ad?T("Add player"):T("Choose player"));
  if(!bot){
   if(L.length)h+='<div class="grd">'+L.map(function(p){var a=ST.avg(S[p.id]);return '<button data-a="pick" data-v="'+esc(p.id)+'">'+av(p,p.n)+'<span>'+esc(p.n)+'<small>'+(a===null?T("No average yet"):T("Avg {0}",dec(a)))+'</small></span></button>'}).join("")+'</div>';
   h+='<h3>'+T("New player")+'</h3><form class="nf" id="nf"><input id="nn" maxlength="20" placeholder="'+T("Name")+'" aria-label="'+T("Name of the new player")+'" autocomplete="off" enterkeyhint="done"><button class="btn">'+T("Add")+'</button></form>';
   if(ad)h+='<button class="btn sec" style="margin-top:8px" data-a="add">'+T("Without a name")+'</button>'}
  if(bot||ad&&!b)h+=(bot?"":'<h3>'+T("Play the computer")+'</h3>')+'<div class="grd">'+[1,2,3,4,5,"a"].map(function(l){var pl=l==="a"?botPlan():null;return '<button data-a="bot" data-v="'+l+'" aria-pressed="'+(b===l)+'">'+botAv()+'<span>'+DartBot.name(l)+'<small>'+(pl?pl.known?T("Like you, {0}",Math.round(pl.avg)):T("Adapts to you"):T("Avg {0}",DartBot.LEVELS[l].avg))+'</small></span></button>'}).join("")+'</div>'}
 ov.hidden=false;ov.className="sheet";if(SHEET.on)ov.className+=" on";SHEET.on=1;ov.innerHTML='<div role="dialog" aria-modal="true">'+h+'</div>';ov.firstChild.scrollTop=k}
function setSlot(n){var i=SHEET?SHEET.i:SETUP.names.length;SETUP.names[i]=n;closeSheet();save();setupView()}
/* datorn är alltid sist i listan; nivå 1–5 eller "a" (anpassad) */
function botPlan(){var L=SETUP.names.filter(function(n){return !ST.guest(n)}),S=ST.compute(HIST,PLAYERS),R=L.map(function(n){var p=ST.byName(PLAYERS,n),s=p&&S[p.id];return DartBot.adapt(s?s.ser.map(function(x){return {a:x.a,w:x.b}}):[])}),K=R.filter(function(r){return r.known}),U=K.length?K:R;
 return {avg:U.length?U.reduce(function(a,r){return a+r.avg},0)/U.length:DartBot.adapt([]).avg,known:K.length>0,who:L}}
/* ---------- inställningar: sådant som inte hör till en enskild match ---------- */
function tgl(a,on,t,d,off){return '<label class="tg"><input type="checkbox" data-a="'+a+'"'+(on?" checked":"")+(off?" disabled":"")+'><span>'+t+'<small>'+d+'</small></span></label>'}
function settingsView(){
 var no=T("Not supported on this device."),h=head(T("Settings"));
 h+='<section class="card"><h2>'+T("Language")+'</h2><div class="seg">'+LANGS.map(function(l){return '<button data-a="lang" data-v="'+l[0]+'" lang="'+l[0]+'" aria-pressed="'+(I18N.lang===l[0])+'" style="font-size:16px">'+l[1]+'</button>'}).join("")+'</div></section><section class="card"><h2>'+T("Commentator")+'</h2>'+tgl("voice",SETUP.voice&&CANVOICE,T("Voice calls"),CANVOICE?T("Calls out scores, big hits and winners."):no,!CANVOICE);
 if(SETUP.voice&&CANVOICE)h+='<div class="vl">'+opt(T("Voice"),"vl",SETUP.vl,[["caller",T("Caller")]].concat(LANGS))+'</div>'+(SETUP.vl==="caller"?'<p class="sub note">'+T("Calls the big moments in English. Everyday scores are not read out.")+'</p>':DartVoice.loaded()&&!DartVoice.hasMale(SETUP.vl)?'<p class="sub note">'+T("No male voice for this language on your phone.")+(SETUP.vl==="en"?"":" "+T("Try English."))+'</p>':"")+'<button class="btn sec" style="margin-top:10px;padding:11px;font-size:16px" data-a="vtest">'+T("Listen")+'</button>';
 h+='</section><section class="card"><h2>'+T("Sound and screen")+'</h2>'+tgl("snd",SETUP.snd,T("Sound effects"),T("Darts hitting the board and a fanfare for the winner."))+tgl("wake",SETUP.wake&&CANWAKE,T("Keep screen on"),CANWAKE?T("The screen stays on during a match."):no,!CANWAKE)+'</section>';
 h+=tvCard()+'<section class="card"><h2>'+T("Backup")+'</h2><p class="sub">'+T("Everything is stored on this device only. Save a file to move to a new phone.")+'</p><div class="row"><button class="btn sec" data-a="export">'+T("Save file")+'</button><button class="btn sec" data-a="import">'+T("Load file")+'</button></div>'+(HIST.length||TRN.length?'<button class="btn sec" data-a="clearhist" style="color:var(--red);margin-top:10px">'+T("Clear history")+'</button>':"")+'</section><p class="ver">DartPocket '+APPVER+' · <a href="privacy/#'+I18N.lang+'" style="color:inherit">'+T("Privacy")+'</a></p>';
 leave();nav("settings");app.innerHTML=h}
function fmtText(f){return f.sets>1?T("Best of {0} sets: first to {1}. Each set: first to {2} legs.",f.sets,E.need(f.sets),E.need(f.legs)):f.legs>1?T("Best of {0} legs: first to {1}.",f.legs,E.need(f.legs)):T("A single leg decides the match.")}
/* ---------- core ---------- */
function undo(){if(!G||!G.hist.length)return;var was=G.over;if(G.over){HIST=HIST.filter(function(h){return h.id!==G.hid});cupUndo()}botReset();E.undo(G);while(isBot(G.cur)&&G.hist.length)E.undo(G);KP="";MULT=1;ov.hidden=true;clearFx();save(!was);render()}
function newGame(first,wins){
 var names=SETUP.names.map(function(n,i){return ST.guest(n)?T("Player {0}",i+1):n.trim()}),lv=SETUP.bot,hn=names.length;
 if(lv)names.push(DartBot.name(lv));
 if(names.some(function(n,i){return names.map(ST.low).indexOf(ST.low(n))!==i})){toast(T("Two players cannot share a name"));return}
 var np=PLAYERS.length,pid=names.map(function(n,i){if(i>=hn)return "bot:"+lv;var p=ST.ensure(PLAYERS,HIST,n);return p?p.id:null});if(PLAYERS.length>np)savePlayers();
 var same=G&&G.names&&G.names.join("|")===names.join("|")&&G.type===SETUP.game;
 G=E.create({type:SETUP.game,start:SETUP.start,dbl:SETUP.dbl,legs:SETUP.legs,sets:SETUP.sets,names:names,first:first||0,wins:wins||(same?G.wins:null)});G.pid=pid;if(lv)G.bot=names.map(function(_,i){return i<hn?null:DartBot.make(lv,lv==="a"?botPlan().avg:0)});botReset();
 KP="";MULT=1;save();render();}
/* Tar emot händelsen från spelmotorn och sköter allt som syns och hörs. */
function after(ev,dart,bot){
 clearFx();
 if(ev.ev==="reject"){toast(ev.msg||T("That score is not possible"));return}
 MULT=1;if(ev.ev!=="dart")KP="";
 var nm=ev.i==null?"":G.names[ev.i];
 if(ev.ev==="match"){record();cupResult();save();render();ov.hidden=true;winScene(dart||(G.type==="clock"?{n:25,m:2}:null));say("win",nm);return}
 save(true);render();
 if(ev.ev==="leg"){fx("leg","Leg",nm+legScore(G.legs),dart||(G.type==="clock"?{n:25,m:2}:null));say("leg",nm)}
 else if(ev.ev==="set"){fx("leg","Set",nm+legScore(G.sets),dart||(G.type==="clock"?{n:25,m:2}:null));say("set",nm)}
 else if(ev.ev==="bust"){fx("bust","Bust",T("{0} stays on {1}",nm,G.p[ev.i].rem),dart);say("bust",null,null,nextLeft())}
 else if(ev.ev==="score"){if(ev.total>=100)fx(ev.total===180?"max":"hi",ev.total===180?"1<span>8</span>0":String(ev.total),ev.total===180?T("Maximum!"):nm,ev.total===180?{n:20,m:3}:null);if(!(bot&&ev.total<100&&isBot(G.cur)))say(ev.total===180?"max":ev.total>=100?"hi":ev.total?"score":"zero",ev.total,null,nextLeft())}
 else if(ev.ev==="next"&&!isBot(G.cur))toast(T("Next: {0}",G.names[G.cur]));
 /* enskild fullträff: visas om inte omgången, legget eller matchen redan firas */
 var hit=dart&&(dart.n===20&&dart.m===3?"t20":dart.n===25&&dart.m===2?"bull":"");
 if(hit&&!bot&&(ev.ev==="dart"||ev.ev==="next"||(ev.ev==="score"&&ev.total<100))){
  var two=hit==="t20"&&G.tn.length===2&&E.turnSum(G)===120;
  fx(hit,hit==="t20"?T("Treble")+" <span>20</span>":"Bulls<span>eye</span>",two?T("One more for 180!"):"",dart);if(ev.ev!=="score")say(two?"t20x2":hit)}}
/* "Anna, 40 kvar" när nästa spelare har chans att gå ut */
function nextLeft(){var r=G.p[G.cur].rem;return G.p.length>1&&E.checkout(r,3,G.dbl)?DartVoice.line(SETUP.vl,"left",G.names[G.cur],r):[]}
function legScore(a){return a.length===2?" · "+a.join("–"):""}
function record(){G.hid="h"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
 HIST.push({id:G.hid,t:Date.now(),type:G.type,start:G.start,dbl:G.dbl,names:G.names.slice(),pid:(G.pid||G.names.map(function(n){var p=ST.byName(PLAYERS,n);return p?p.id:null})).slice(),win:G.win,fmt:G.fmt,legs:G.legs.slice(),sets:G.sets.slice(),st:E.clone(G.st)});
 if(G.log&&G.log.length){var r=HIST[HIST.length-1];r.first=G.first;r.log=G.log.join(" ")}}
function result(m){if(!m.fmt)return "";var a=m.fmt.sets>1?m.sets:m.fmt.legs>1?m.legs:null;return a?a.join("–"):""}
function dec(x){return x==null?"–":x.toFixed(1).replace(".",I18N.lang==="en"?".":",")}
function showWin(){
 var res=result(G),x=G.type==="x01",two='<div class="row wr2"><button class="btn sec" data-a="undo">'+T("Undo last")+'</button><button class="btn sec" data-a="share">'+T("Share result")+'</button></div>';
 ov.hidden=false;ov.innerHTML='<div class="box"><div class="bigcup">'+cup(gp(G.win))+'</div><div class="w">'+esc(T("{0} wins!",G.names[G.win]))+'</div>'+(res&&G.names.length===2?'<div class="res">'+res+'</div>':"")
 +(x?'<table class="ws"><tr><th></th><th>'+T("Average")+'</th><th>'+T("Checkout")+'</th><th>180</th><th>140+</th><th>100+</th></tr>'+G.names.map(function(n,i){var s=G.st[i];return '<tr><td>'+esc(n)+'</td><td>'+dec(E.avg(s))+'</td><td>'+(s.co||"–")+'</td><td>'+s.n180+'</td><td>'+s.n140+'</td><td>'+s.n100+'</td></tr>'}).join("")+'</table>':"")
 +(G.cup?'<button class="btn" data-a="cback">'+T("To the tournament")+'</button>'+two+'</div>':'<p>'+T("Matches won in this series:")+' '+G.names.map(function(n,i){return esc(n)+" "+G.wins[i]}).join(" · ")+'</p><button class="btn" data-a="rematch">'+T("Rematch")+'</button>'+two+'<button class="btn sec" data-a="menu">'+T("New match / settings")+'</button></div>')}
function askEnd(next){
 clearFx();
 var pos=G.fmt.sets>1?T("Score in sets: {0}.",G.sets.join("–"))+" ":G.fmt.legs>1?T("Score in legs: {0}.",G.legs.join("–"))+" ":"";
 ov.hidden=false;ov.innerHTML='<div class="box"><div class="w">'+T("End the current match?")+'</div><p>'+esc(G.names.join(" · "))+'<br>'+pos+T("The match is not saved to the history.")+'</p><button class="btn dng" data-a="'+(next||"endyes")+'">'+(next?T("End and start new"):T("Yes, end it"))+'</button><button class="btn sec" data-a="'+(next?"resume":"cclose")+'">'+T("Keep playing")+'</button></div>'}
function gp(i){return pById(G.pid&&G.pid[i])}
function mini(i){if(isBot(i))return botAv("mi");var p=gp(i);return p&&p.img?av(p,p.n,"mi"):""}
var PREV=[];function val(p){return p.rem!==undefined?p.rem:p.t}
function cards(f){var h='<div class="pls'+(G.p.length===1?" one":G.p.length>4?" many":G.p.length>2?" mid":"")+'">'+G.p.map(function(p,i){var cur=i===G.cur&&!G.over;return '<div class="pc'+(cur?" cur":"")+(PREV[i]!==undefined&&PREV[i]!==val(p)?" chg":"")+'"><div class="n">'+mini(i)+esc(G.names[i])+(cur?'<span class="vh"> '+T("is throwing")+'</span>':"")+'</div>'+f(p,i,cur)+'</div>'}).join("")+'</div>';PREV=G.p.map(val);return h}
/* ---------- datorns tur: ett kast i taget visas på tavlan innan det räknas ---------- */
var BT=null,BP=null,BX=[],BFAST=false;
function isBot(i){return !!(G&&G.bot&&G.bot[i])}
function botReset(){clearTimeout(BT);BT=null;BP=null;BX=[];BFAST=false}
function botSched(){clearTimeout(BT);BT=null;if(!PLAY||!G||G.over||!isBot(G.cur))return;BT=setTimeout(botStep,BFAST?60:BP?800:BX.length&&BX.length<3?450:900)}
function botStep(){
 BT=null;if(!PLAY||!G||G.over||!isBot(G.cur))return;
 if(!ov.hidden||document.getElementById("fx")||document.visibilityState==="hidden"){BT=setTimeout(botStep,300);return} /* vänta in dialoger och firanden */
 if(isGhost()){ghostStep();return}
 if(!BP){if((G.type==="x01"?G.tn.length:G.darts)===0)BX=[];BP=DartBot.toss(G,G.bot[G.cur]);BX.push(BP);snd("dart");render();return}
 var h=BP;BP=null;var ev=DartBot.apply(G,h);if(!isBot(G.cur)||ev.ev==="leg"||ev.ev==="set"){BX=[];BFAST=false}
 after(ev,{n:h.n,m:h.m},true)}
function botPanel(){
 if(isGhost())return ghostPanel();
 var last=BX[BX.length-1];
 return '<div class="disp ds">'+[0,1,2].map(function(i){var d=BX[i];return '<i class="'+(d?"on":i===BX.length?"nx":"")+'">'+(d?E.dartLab(d):T("Dart {0}",i+1))+'</i>'}).join("")+(G.type==="x01"?'<b>'+BX.reduce(function(a,d){return a+E.dartVal(d)},0)+'</b>':"")+'</div>'
 +'<div class="bb">'+DartBoard.throwsAt(BX,!!BP)+'</div><div class="row okr"><span class="bw">'+esc(G.names[G.cur])+(last&&BP?": "+E.dartLab(last):" "+T("is throwing")+" …")+'</span><button class="btn sec sm" data-a="botfast"'+(BFAST?" disabled":"")+'>'+T("Skip")+'</button></div>'}
/* ---------- X01 ---------- */
function x01Submit(){
 var t=KP===""?0:+KP,p=G.p[G.cur],k=t===p.rem?E.outDarts(t,G.dbl):[];
 if(k.length>1&&E.possible(t)){
  ov.hidden=false;ov.innerHTML='<div class="box"><div class="w">'+T("Checkout on {0}!",t)+'</div><p>'+esc(T("How many darts did {0} use this turn?",G.names[G.cur]))+'</p><div class="row" style="margin-bottom:10px">'+k.map(function(n){return '<button class="btn" style="margin:0" data-a="outn" data-v="'+n+'">'+n+'</button>'}).join("")+'</div><button class="btn sec" data-a="cclose">'+T("Change the score")+'</button></div>';return}
 sendTotal(t,k[0])}
function sendTotal(t,k){
 var ev=E.submitTotal(G,t,k);
 if(ev.ev==="reject")ev.msg=ev.why==="checkout"?T("{0} cannot be finished on a double",t):T("{0} is not possible with three darts",t);
 after(ev)}
function x01View(){
 var D=SETUP.entry==="dart"||G.tn.length>0,left=3-G.tn.length,sum=E.turnSum(G);
 var h=topBar(G.start+(G.dbl?" · "+T("double out"):""))+winsLine();
 h+=cards(function(p,i,cur){
  var rem=cur?p.rem-sum:p.rem,co=cur?E.checkout(rem,left,G.dbl):null;
  return '<div class="big">'+rem+'</div><div class="st">'+legTag(i)+T("Avg {0}",dec(E.avg(G.st[i])))+'<br>'+T("Last")+' '+(p.last==null?"–":p.last)+'</div><div class="co">'+(!co?"&nbsp;":(isBot(i)?'<span>':'<button class="cow" data-a="coways" aria-haspopup="dialog">')+'<span class="vh">'+T("Checkout")+': </span>'+co+(isBot(i)?'</span>':'<span class="vh">, '+T("Other ways")+'</span>'+ICO.next+'</button>'))+'</div>'});
 if(isBot(G.cur)&&!G.over){app.innerHTML=h+botPanel();return}
 h+='<div class="ent">'+[["total",T("Full turn")],["dart",T("Dart by dart")]].map(function(m){return '<button data-a="entry" data-v="'+m[0]+'" aria-pressed="'+(D===(m[0]==="dart"))+'">'+m[1]+'</button>'}).join("")+'</div>';
 if(D){
  h+='<div class="disp ds">'+[0,1,2].map(function(i){var d=G.tn[i];return '<i class="'+(d?"on":i===G.tn.length?"nx":"")+'">'+(d?E.dartLab(d):T("Dart {0}",i+1))+'</i>'}).join("")+'<b>'+sum+'</b></div>';
  h+='<div class="mult">'+[[1,T("Single")],[2,T("Double")],[3,T("Treble")]].map(function(m){return '<button data-a="mult" data-v="'+m[0]+'" aria-pressed="'+(MULT===m[0])+'">'+m[1]+'</button>'}).join("")+'</div>';
  h+='<div class="dp">';for(var n=1;n<=20;n++)h+='<button data-a="dt" data-v="'+n+'">'+n+'</button>';
  h+='<button data-a="dt" data-v="25">25</button><button class="w2 bull" data-a="dt" data-v="50">Bull 50</button><button class="w2 miss" data-a="dt" data-v="0">'+T("Miss")+'</button></div>';
  app.innerHTML=h;return}
 var t=KP===""?0:+KP;
 h+='<div class="disp"><span>'+T("Score this turn")+'</span><b id="kpd" class="'+(t>180?"bad":"")+'">'+(KP===""?"0":KP)+'</b></div>';
 h+='<div class="qk">'+[26,41,45,60,81,85,100,140,180].map(function(n){return '<button data-a="q" data-v="'+n+'">'+n+'</button>'}).join("")+'</div>';
 h+='<div class="kp">'+[1,2,3,4,5,6,7,8,9].map(function(n){return '<button data-a="k" data-v="'+n+'">'+n+'</button>'}).join("")+'<button class="fn" data-a="kc">'+T("Clear")+'</button><button data-a="k" data-v="0">0</button><button class="fn" data-a="kb" aria-label="'+T("Delete")+'">'+ICO.del+'</button></div>';
 h+='<div class="row okr"><button class="btn ok-big" id="okb" data-a="x01ok"'+(t>180?" disabled":"")+'>'+(KP===""?T("No score (0)"):"OK: "+t)+'</button><button class="btn sec ic" data-a="calc" aria-label="'+T("Calculator")+'">'+ICO.calc+'</button>'+(SAMPLE?'<button class="btn sec ic" data-a="photo" aria-label="'+T("Photo of the board")+'">'+ICO.cam+'</button>':"")+'</div>';
 app.innerHTML=h}
/* ---------- Cricket ---------- */
var CN=E.CN;
function cricketView(){
 var h=topBar("Cricket")+winsLine();
 h+='<table class="cr"><tr><th></th>'+G.p.map(function(p,i){return '<th class="'+(i===G.cur?"cur":"")+'">'+esc(G.names[i])+legTag(i)+'<small>'+p.pts+'</small></th>'}).join("")+'</tr>';
 CN.forEach(function(n){
  var allClosed=G.p.every(function(q){return q.m[n]>=3});
  h+='<tr><td class="t">'+(n===25?"B":n)+'</td>'+G.p.map(function(p,i){var m=p.m[n];return '<td class="'+(m>=3?"cl":"x")+(i===G.cur?" cur":"")+'" style="'+(allClosed?"opacity:.45":"")+'">'+DartBoard.mark(m)+'</td>'}).join("")+'</tr>'});
 h+='</table>';if(isBot(G.cur)&&!G.over){app.innerHTML=h+botPanel();return}
 h+='<div class="dn"><span>'+esc(G.names[G.cur])+'</span> · '+T("dart {0} of 3",'<b>'+(G.darts+1)+'</b>')+'<button class="btn sec sm" data-a="endturn">'+T("Next player")+'</button></div>';
 h+='<div class="mult">'+[[1,T("Single")],[2,T("Double")],[3,T("Treble")]].map(function(m){return '<button data-a="mult" data-v="'+m[0]+'" aria-pressed="'+(MULT===m[0])+'">'+m[1]+'</button>'}).join("")+'</div>';
 h+='<div class="tgt">'+CN.map(function(n){var off=n===25&&MULT===3;return '<button data-a="ct" data-v="'+n+'"'+(off?' class="off" disabled':'')+'>'+(n===25?"Bull":n)+'</button>'}).join("")+'<button class="miss" data-a="ct" data-v="0">'+T("Miss")+'</button></div>';
 app.innerHTML=h}
/* ---------- Around the clock ---------- */
function clockLab(t){return t===21?"Bull":String(t)}
function clockView(){
 var h=topBar("Around the Clock")+winsLine();
 h+=cards(function(p,i){return '<div class="big">'+clockLab(p.t)+'</div><div class="st">'+legTag(i)+T("Hits {0}",p.h)+'</div><div class="prog"><i style="width:'+Math.min(100,(p.t-1)/21*100)+'%"></i></div>'});
 if(isBot(G.cur)&&!G.over){app.innerHTML=h+botPanel();return}
 var p=G.p[G.cur];
 h+='<div class="dn"><span>'+esc(G.names[G.cur])+'</span> · '+T("dart {0} of 3",'<b>'+(G.darts+1)+'</b>')+' · '+T("aim for {0}",'<b>'+clockLab(p.t)+'</b>')+'<button class="btn sec sm" data-a="endturn">'+T("Next player")+'</button></div>';
 h+='<div class="hit"><button data-a="hit">'+T("Hit")+'</button><button class="m" data-a="miss">'+T("Miss")+'</button></div>';
 app.innerHTML=h}
/* ---------- common ---------- */
function topBar(t){return '<div class="bar"><button class="btn sec sm" data-a="menu">'+ICO.back+T("Menu")+'</button><b>'+esc(t)+'</b><button class="btn sec sm" data-a="undo"'+(G.hist.length?"":" disabled")+'>'+ICO.undo+T("Undo")+'</button></div>'}
function winsLine(){var any=G.wins.some(function(w){return w>0}),f=G.fmt,t=[];
 if(f.sets>1)t.push('<b>Set '+(G.setIdx+1)+'</b>');
 if(f.sets>1||f.legs>1)t.push('<b>Leg '+(G.legIdx+1)+'</b>',(f.sets>1?T("first to {0} sets",E.need(f.sets)):T("first to {0} legs",E.need(f.legs))));
 if(G.cup)t.unshift('<b>'+cupLab()+'</b>');else if(any)t.push(T("matches {0}",'<b>'+G.wins.join("–")+'</b>'));
 return '<div class="fm"><span>'+t.join(" · ")+'</span><button data-a="endask">'+T("End")+'</button></div>'}
function legTag(i){var f=G.fmt;return f.sets>1?'<em>'+T("{0} sets {1} legs",G.sets[i],G.legs[i])+'</em>':f.legs>1?'<em>'+T("{0} legs",G.legs[i])+'</em>':""}
function render(){if(!G)return setupView();var was=document.body.classList.contains("play");document.body.classList.add("play");app.classList.remove("hm");enter("play");if(!was){scrollTo(0,0);}PLAY=!G.over;wake();
 if(G.type==="x01")x01View();else if(G.type==="cricket")cricketView();else clockView();botSched()}
var tt=null;
function toast(m){var o=document.querySelector(".toast");if(o)o.remove();var d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=m;document.body.appendChild(d);clearTimeout(tt);tt=setTimeout(function(){d.remove()},1800)}
/* ---------- skärm, röst och animation ---------- */
var CANWAKE="wakeLock"in navigator,CANVOICE=DartVoice.ok||DartSound.ok,PLAY=false,WL=null,WLP=false;
function wake(){
 var want=PLAY&&SETUP.wake&&CANWAKE&&document.visibilityState==="visible";
 if(want&&!WL&&!WLP){WLP=true;navigator.wakeLock.request("screen").then(function(l){WLP=false;WL=l;l.addEventListener("release",function(){if(WL===l)WL=null});if(!PLAY||!SETUP.wake)wake()}).catch(function(){WLP=false})}
 else if(!(PLAY&&SETUP.wake)&&WL){var l=WL;WL=null;l.release().catch(function(){})}}
document.addEventListener("visibilitychange",wake);
function say(key,a,b,more){if(tvCall(key,a))return;if(SETUP.voice&&SETUP.vl==="caller"){DartSound.unlock();DartCaller.load("tv/rost/");if(key==="test")DartCaller.test();else DartCaller.call(key,+a||0,cupFinal());return}if(SETUP.voice)DartVoice.say(SETUP.vl,DartVoice.line(SETUP.vl,key,a,b).concat(more||[]))}
function snd(k){if(SETUP.snd)DartSound.play(k)}
var fxT=null;
function clearFx(){clearTimeout(fxT);SCENEEND=null;["#fx",".toast"].forEach(function(q){var o=document.querySelector(q);if(o)o.remove()})}
var COL=["#F5B83D","#2FB36B","#E5484D","#F2F6F3"],SCENEEND=null;
function rnd(a,b){return a+Math.random()*(b-a)}
function rain(n,dl){for(var i=0,h="";i<n;i++)h+='<i style="left:'+rnd(0,100).toFixed(1)+'%;background:'+COL[i%4]+';animation-delay:'+rnd(dl,dl+1.2).toFixed(2)+'s;animation-duration:'+rnd(1.7,2.9).toFixed(2)+'s;--r:'+Math.round(rnd(-450,450))+'deg;--x:'+Math.round(rnd(-60,60))+'px"></i>';return h}
/* ett tryck på skärmen avbryter ett firande direkt, och trycket går ändå fram till knappen under */
document.addEventListener("pointerdown",function(){var f=document.getElementById("fx");if(f&&f.className!=="win")clearFx()},true);
function endScene(){var f=SCENEEND;clearFx();SCENEEND=null;if(f)f()}
function fx(kind,big,small,hit){
 tvEvent(kind,big,small,hit);
 clearFx();snd(kind);var d=document.createElement("div"),ms=1500;d.id="fx";d.className=kind;d.setAttribute("aria-hidden","true");
  var k=kind==="max"||!hit?3:1;ms={max:3100,leg:2700,hi:2000,bust:2000}[kind]||2100;d.style.setProperty("--ms",ms+"ms");d.style.setProperty("--hit",(k-1)*.3+"s");
  d.innerHTML='<div class="scn"><div class="brd">'+DartBoard.scene(hit,k)+'</div><div class="ttl"><b>'+big+'</b>'+(small?'<span>'+esc(small)+'</span>':"")+'</div></div>';
 document.body.appendChild(d);buzz(kind==="max"?[0,280,60,140,60,140,90]:kind==="hi"?0:kind==="bust"?[0,280,160]:[0,280,60]);fxT=setTimeout(clearFx,ms)}
function buzz(p){try{if(p&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
/* vinnarens bild i pokalen om det finns en */
function cup(p){return p&&p.img?CUP.replace(/<circle.*(?=<\/svg>)/,'<clipPath id="cc"><circle cx="60" cy="40" r="23"/></clipPath><image href="'+esc(p.img)+'" x="37" y="17" width="46" height="46" clip-path="url(#cc)"/><circle cx="60" cy="40" r="23" fill="none" stroke="#0E1512" stroke-width="2.5"/>'):CUP}
/* Matchvinst: hela skärmen. Pilen/pilarna slår in, pokalen kliver fram, namnet smäller upp, sedan resultatet. Ett tryck hoppar vidare. */
function winScene(hit){
 tvEvent("win","","",hit);
 clearFx();snd("win");var d=document.createElement("button"),nm=G.names[G.win],k=hit?1:3,res=G.names.length===2?result(G):"",h="",i;
 d.id="fx";d.className="win";d.type="button";d.dataset.a="skipwin";d.setAttribute("aria-label",T("{0} wins the match. Tap to continue.",nm));
 d.style.setProperty("--ms","4600ms");d.style.setProperty("--hit",(k-1)*.3+"s");
 for(i=0;i<56;i++){var L=i%2;h+='<em style="'+(L?"left":"right")+':-12px;background:'+COL[i%4]+';--x:'+Math.round((L?1:-1)*rnd(40,330))+'px;--y:'+Math.round(-rnd(260,640))+'px;--r:'+Math.round(rnd(-700,700))+'deg;animation-delay:calc(var(--hit) + '+rnd(.75,1.35).toFixed(2)+'s)"></em>'}
 d.innerHTML='<div class="flash"></div><div class="scn"><div class="brd">'+DartBoard.scene(hit,k)+'</div><div class="cup">'+cup(gp(G.win))+'</div><div class="ttl"><b style="font-size:min(76px,'+(86/Math.max(3,nm.length)/.62).toFixed(1)+'vw)">'+esc(nm)+'</b><strong'+(cupFinal()?' class="tw"':"")+'>'+T(cupFinal()?"Wins the tournament":"Wins")+'</strong>'+(res?'<span>'+res+'</span>':"")+'</div></div>'+h+rain(60,1.2)+'<small class="tap">'+T("Tap to continue")+'</small>';
 document.body.appendChild(d);buzz([0,280,80,120,80,120,200]);SCENEEND=showWin;fxT=setTimeout(endScene,4600)}
var ICO=DartBoard.ICON;
var CUP=DartBoard.CUP;
/* ---------- calculator ---------- */
var CALC="";
function calcRes(){var e=CALC.replace(/[+\-×]+$/,"");if(!/^\d+([+\-×]\d+)*$/.test(e))return null;
 return e.replace(/-/g,"+-").split("+").reduce(function(a,t){var neg=t[0]==="-";return a+(neg?-1:1)*(neg?t.slice(1):t).split("×").reduce(function(x,y){return x*+y},1)},0)}
function calcView(){
 var r=calcRes(),ok=r!==null&&r>=0&&r<=180&&Math.floor(r)===r;
 var keys=["7","8","9","×","4","5","6","−","1","2","3","+","C","0","⌫","="];
 ov.hidden=false;
 ov.innerHTML='<div class="cc"><div class="sc"><div class="ex">'+esc(CALC.replace(/-/g,"−")||" ")+'</div><div class="rs">'+(r===null?"0":r)+'</div></div><div class="kp">'+keys.map(function(k){var op=/[×−+=]/.test(k);return '<button class="'+(op?"op":"")+'" data-a="ck" data-v="'+k+'"'+(k==="⌫"?' aria-label="'+T("Delete")+'"':"")+'>'+(k==="⌫"?ICO.del:k)+'</button>'}).join("")+'</div><div class="acts"><button class="btn sec" data-a="cclose">'+T("Close")+'</button><button class="btn" data-a="cuse"'+(ok?"":" disabled")+'>'+T("Use")+(ok?" "+r:"")+'</button></div></div>'}
function calcKey(k){
 var last=CALC.slice(-1),isOp=/[+\-×]/.test(last);
 if(k==="C")CALC="";
 else if(k==="⌫")CALC=CALC.slice(0,-1);
 else if(k==="="){var r=calcRes();if(r!==null)CALC=String(r)}
 else if(/[0-9]/.test(k)){if(CALC.length<24)CALC+=k}
 else{var o=k==="−"?"-":k;if(!CALC)return;if(isOp)CALC=CALC.slice(0,-1)+o;else CALC+=o}
 calcView()}
/* ---------- photo ---------- */
var SAMPLE=null,PH=null,PAB=null;
(async function(){try{if(typeof claude==="undefined"||!claude.use)return;var s=await claude.use("sample");if(!s)return;var l=await s.limits();if(l&&l.images){SAMPLE=s;if(G&&!G.over&&G.type==="x01")render()}}catch(e){}})();
function segScore(s){if(s==="M"||!s)return 0;if(s==="50")return 50;if(s==="25")return 25;var m=/^([SDT])(\d+)$/.exec(s);return m?(m[1]==="S"?1:m[1]==="D"?2:3)*(+m[2]):0}
function segOpts(sel){var h='<option value="M">Miss / ingen pil (0)</option><option value="50"'+(sel==="50"?" selected":"")+'>Bull (50)</option><option value="25"'+(sel==="25"?" selected":"")+'>Outer bull (25)</option>';
 [["T","Trippel"],["D","Dubbel"],["S","Single"]].forEach(function(g){h+='<optgroup label="'+g[1]+'">';for(var n=20;n>=1;n--){var v=g[0]+n;h+='<option value="'+v+'"'+(v===sel?" selected":"")+'>'+g[1]+" "+n+" ("+segScore(v)+")</option>"}h+="</optgroup>"});return h}
function photoView(){
 if(!PH){ov.hidden=true;return}
 var h='<div class="ph"><h3>Foto av tavlan</h3>'+(PH.url?'<img alt="Foto av dartskivan" src="'+PH.url+'">':"");
 if(PH.st==="loading")h+='<div class="spin">Claude läser av pilarna…</div><div class="acts"><button class="btn sec" data-a="pclose">Avbryt</button></div>';
 else{
  if(PH.st==="err")h+='<div class="nt" style="color:var(--red)">'+esc(PH.note)+'</div>';
  else h+='<div class="nt">Kontrollera pilarna och rätta om något är fel. '+esc(PH.note||"")+'</div>';
  for(var i=0;i<3;i++)h+='<select data-a="pd" data-i="'+i+'" aria-label="Pil '+(i+1)+'">'+segOpts(PH.d[i])+'</select>';
  var tot=PH.d.reduce(function(a,s){return a+segScore(s)},0);
  h+='<div class="tot"><span style="color:var(--mut)">Omgångens poäng</span><b id="ptot">'+tot+'</b></div><div class="acts"><button class="btn sec" data-a="pclose">Stäng</button><button class="btn" data-a="puse">Använd '+tot+'</button></div>'}
 ov.hidden=false;ov.innerHTML=h+'</div>'}
function resizeBlob(file){return new Promise(function(res){
 var fin=false;function done(b){if(fin)return;fin=true;res(b||file)}
 setTimeout(function(){done()},4000);
 try{
  var go=function(src,w,h){var k=Math.min(1,896/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext("2d").drawImage(src,0,0,c.width,c.height);c.toBlob(done,"image/jpeg",.78)};
  if(window.createImageBitmap)createImageBitmap(file,{imageOrientation:"from-image"}).then(function(b){go(b,b.width,b.height)}).catch(function(){done()});
  else{var im=new Image();im.onload=function(){go(im,im.naturalWidth,im.naturalHeight)};im.onerror=function(){done()};im.src=URL.createObjectURL(file)}
 }catch(e){done()}})}
async function readBoard(file){
 if(PAB)PAB.abort();PAB=new AbortController();
 PH={st:"loading",d:["M","M","M"],note:"",url:URL.createObjectURL(file)};photoView();
 var blob=await resizeBlob(file);
 var q='Dartskiva med upp till 3 pilar. Ange vilket fält varje pilspets sitter i. Siffrorna medurs från toppen: 20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5 (skivan kan vara roterad, gå efter siffrorna). Yttre smala ringen = dubbel, inre smala = trippel, röd mitt = 50, grön ring = 25. Pil utanför skivan eller dubbelringen = M. Svara ENDAST med JSON: {"darts":["T20","S5","D16"],"note":"kort svensk mening om osäkerhet"}. Fältformat: S/D/T+1-20, "25", "50" eller "M". Inga pilar: {"darts":[],"note":"Hittade inga pilar"}.';
 try{
  var r=await SAMPLE.json(q,{images:[blob],modelTier:"default",signal:PAB.signal,cache:false});
  if(!PH)return;
  var d=(r&&r.darts||[]).slice(0,3).map(function(s){s=String(s).toUpperCase();return /^([SDT](20|1\d|[1-9])|25|50|M)$/.test(s)?s:"M"});
  while(d.length<3)d.push("M");
  PH.st="done";PH.d=d;PH.note=r&&r.note||""
 }catch(e){if(!PH)return;if(e&&e.name==="AbortError")return;PH.st="err";PH.note=e&&e.code==="not_granted"?"Fotoavläsningen är inte tillåten här. Mata in poängen manuellt.":"Kunde inte läsa av bilden just nu. Rätta pilarna själv nedan eller försök igen."}
 photoView()}
/* ---------- events ---------- */
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-a]");if(!b||b.tagName==="INPUT")return;var a=b.dataset.a,v=b.dataset.v;
 if(a==="game"){SETUP.game=v;save();setupView()}
 else if(a==="start"){SETUP.start=+v;save();setupView()}
 else if(a==="delbot"){SETUP.bot=0;save();setupView()}
 else if(a==="bot"){if(!SETUP.bot)while(SETUP.names.length>1&&ST.guest(SETUP.names[SETUP.names.length-1]))SETUP.names.pop();SETUP.bot=v==="a"?v:+v;closeSheet();save();setupView()}
 else if(a==="botfast"){BFAST=true;botSched()}
 else if(a==="add"){setSlot("")}
 else if(a==="sheet"){openSheet({k:"match"})}
 else if(a==="slot"){openSheet({k:"who",i:v==="bot"?v:+v})}
 else if(a==="sclose"){closeSheet()}
 else if(a==="pick"){setSlot(pById(v).n)}
 else if(a==="del"){SETUP.names.splice(+b.dataset.i,1);if(!SETUP.names.length)SETUP.names=[""];save();setupView()}
 else if(a==="delall"){SETUP.names=[""];SETUP.bot=0;save();setupView()}
 else if(a==="start-game"){if(G&&!G.over)askEnd("startyes");else newGame()}
 else if(a==="startyes"){ov.hidden=true;newGame()}
 else if(a==="lang"){I18N.set(v,true);if(SETUP.vl!=="caller")SETUP.vl=v;document.title=T("DartPocket – scoreboard");save();settingsView()}
 else if(a==="vl"){SETUP.vl=v;save();settingsView();say("test");snd("max")}
 else if(a==="vtest"){say("test");snd("max")}
 else if(a==="skipwin"){endScene()}
 else if(a==="settings"){settingsView();scrollTo(0,0)}
 else if(a==="dbl"){SETUP.dbl=v==="1";save();setupView()}
 else if(a==="legs"){SETUP.legs=+v;save();setupView()}
 else if(a==="sets"){SETUP.sets=+v;save();setupView()}
 else if(a==="entry"){if(v==="total"&&G.tn.length){toast(T("Finish the turn first, or undo the darts"))}else{SETUP.entry=v;KP="";MULT=1;save();render()}}
 else if(a==="dt"){var dd=v==="50"?{n:25,m:2}:{n:+v,m:v==="25"?1:MULT};after(E.throwDart(G,dd.n,dd.m),dd)}
 else if(a==="outn"){ov.hidden=true;sendTotal(+KP,+v)}
 else if(a==="update")location.reload();
 else if(a==="resume"){ov.hidden=true;render()}
 else if(a==="endask"){askEnd()}
 else if(a==="endyes"){var ct=G&&G.cup&&G.cup.t;ov.hidden=true;G=null;KP="";save();if(ct&&cupById(ct)){leave();openCup(ct)}else setupView()}
 else if(a==="menu"&&cupNow()){CACT.cback()}
 else if(a==="menu"){ov.hidden=true;if(G&&!G.over){setupView()}else{G=null;save();setupView()}}
 else if(a==="rematch"&&isGhost()){ov.hidden=true;clearFx();ghostGame(G.bot[1].g,G.pid[0])}
 else if(a==="rematch"){ov.hidden=true;clearFx();var w=G.wins,nm=G.names,st=G.start,db=G.dbl,ty=G.type,first=(G.win+1)%nm.length;SETUP.legs=G.fmt.legs;SETUP.sets=G.fmt.sets;
  SETUP.game=ty;SETUP.start=st;SETUP.dbl=db;SETUP.names=nm.filter(function(_,i){return !isBot(i)});SETUP.bot=G.bot?G.bot.filter(Boolean)[0].l:0;newGame(first,w)}
 else if(a==="undo"){undo()}
 else if(a==="k"){if(KP.length<3){KP=(KP==="0"?"":KP)+v;render()}}
 else if(a==="q"){KP=v;render()}
 else if(a==="kc"){KP="";render()}
 else if(a==="kb"){KP=KP.slice(0,-1);render()}
 else if(a==="stats"){SF="alla";statsView();scrollTo(0,0)}
 else if(a==="home"){setupView();scrollTo(0,0)}
 else if(a==="sf"){SF=v;statsView()}
 else if(a==="clearhist"){ov.hidden=false;ov.innerHTML='<div class="box"><div class="w">'+T("Clear history?")+'</div><p>'+T("All saved matches, training results and statistics are deleted. The players stay. This cannot be undone.")+'</p><button class="btn dng" data-a="clearyes">'+T("Yes, clear")+'</button><button class="btn sec" data-a="cclose">'+T("Cancel")+'</button></div>'}
 else if(a==="clearyes"){HIST=[];TRN=[];TCUR=null;saveTrain(null,true);ov.hidden=true;STORE.clear();save();settingsView();toast(T("History cleared"))}
  else if(a==="photo"){document.getElementById("pf").click()}
 else if(a==="pclose"){if(PAB)PAB.abort();PH=null;ov.hidden=true}
 else if(a==="puse"){var tt2=PH.d.reduce(function(s,x){return s+segScore(x)},0);if(tt2<=180){KP=tt2?String(tt2):"";if(PAB)PAB.abort();PH=null;ov.hidden=true;render()}}
 else if(a==="x01ok"){x01Submit()}
 else if(a==="calc"){CALC=KP;calcView()}
 else if(a==="ck"){calcKey(v)}
 else if(a==="cclose"){ov.hidden=true}
 else if(a==="cuse"){var r=calcRes();if(r!==null&&r>=0&&r<=180&&Math.floor(r)===r){KP=String(r);ov.hidden=true;render()}}
 else if(a==="mult"){MULT=+v;render()}
 else if(a==="ct"){var cd={n:+v,m:MULT};after(E.cricketDart(G,cd.n,cd.m),cd)}
 else if(a==="endturn"){after(E.endTurn(G))}
 else if(a==="hit"){after(E.clockHit(G,true))}
 else if(a==="miss"){after(E.clockHit(G,false))}
});
document.getElementById("pf").addEventListener("change",function(e){var f=e.target.files&&e.target.files[0];e.target.value="";if(f&&SAMPLE)readBoard(f)});
document.addEventListener("change",function(e){var t=e.target;if(t.dataset&&t.dataset.a==="pd"&&PH){PH.d[+t.dataset.i]=t.value;var tot=PH.d.reduce(function(s,x){return s+segScore(x)},0);document.getElementById("ptot").textContent=tot;var u=document.querySelector('[data-a=puse]');u.textContent="Använd "+tot}});
document.addEventListener("submit",function(e){if(e.target.id!=="nf")return;e.preventDefault();var n=document.getElementById("nn").value.trim();if(!n){toast(T("Enter a name"));return}if(SETUP.names.some(function(x,i){return i!==SHEET.i&&ST.low(x)===ST.low(n)})){toast(T("{0} is already in",n));return}setSlot(n)});
ov.addEventListener("click",function(e){if(e.target===ov&&SHEET)closeSheet()});
document.addEventListener("change",function(e){var t=e.target;if(t.dataset&&t.dataset.a==="voice"){SETUP.voice=t.checked;save();settingsView();say("test");if(t.checked)snd("max")}
 else if(t.dataset&&t.dataset.a==="snd"){SETUP.snd=t.checked;save();if(t.checked)snd("t20");else DartSound.stop()}
 else if(t.dataset&&t.dataset.a==="wake"){SETUP.wake=t.checked;save()}});
(function(){var v=document.getElementById("spv");if(v)v.textContent=T("Version {0}",APPVER)})();
/* utroparen: hämta ropen i förväg och väck ljudet vid första trycket, annars missas det första ropet */
document.addEventListener("click",function(){if(SETUP.voice&&SETUP.vl==="caller"){DartSound.unlock();DartCaller.load("tv/rost/")}},true);
load().then(function(){loadPlayers();loadCups();loadTrain();tvLoad();setupView();tvLink()});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
