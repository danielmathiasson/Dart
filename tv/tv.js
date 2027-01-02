/* DartPocket – TV-sidan. Läser ställningen från databasen och ritar den. Skickar aldrig något själv.
   ES5 och utan nyare webbläsarfunktioner, eftersom TV-apparater ofta har gamla webbläsare. */
(function(){
"use strict";
/* Har enheten en äldre sparad app kan den ge oss gamla filer första gången: vänta in den nya versionen och ladda om. */
if(!window.DartSound||!DartSound.clips||!window.DartCaller||!window.DartBoard||!DartBoard.CUP){setTimeout(function(){location.reload()},4000);return}
var C=window.DartTVCfg||{},K="dart-tv-room",CODE=/^\d{6}$/,ROOM=/^[A-Za-z0-9]{24}$/,S=document.getElementById("s"),OFF=document.getElementById("off"),code="",pin="",src=null,poll=null,retry=null,last="",seen=null,fxT=null,beat=0,opened=0,darts=0,PV=[],VW="";
function esc(s){return String(s===null||s===undefined?"":s).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
function dec(x){return x===null||x===undefined?"–":x.toFixed(1).replace(".",I18N.lang==="en"?".":",")}
var LOGO='<span class="lg">DA<i>R</i>T <b>POCKET</b></span>';
/* ---------- kod ---------- */
function pinView(msg){
 code="";var h="",i,Q=qrWait();for(i=0;i<6;i++)h+=pin.charAt(i)?esc(pin.charAt(i)):"<u>–</u>";
 S.innerHTML='<div class="top"><span class="e"></span>'+LOGO+'</div><div class="mid"><p>'+T("Turn on TV in the DartPocket settings on your phone and enter the code here")+'</p>'+(msg?'<p role="alert" style="color:#F5B83D">'+T(msg)+'</p>':"")+(Q?'<div class="two"><div class="qr">'+Q+'<p>'+T("Scan with your phone")+'</p></div><div class="qr">':"<div>")+'<div id="pin">'+h+'</div><div class="kb">'+["1","2","3","4","5","6","7","8","9","C","0","⌫"].map(function(k){return '<button type="button" data-k="'+k+'"'+(k==="⌫"?' aria-label="'+T("Delete")+'"':"")+'>'+k+'</button>'}).join("")+'</div></div>'+(Q?'</div>':"")+'</div>'}
function key(k){
 if(k==="C")pin="";else if(k==="⌫")pin=pin.slice(0,-1);else if(pin.length<6)pin+=k;
 if(pin.length===6){find(pin);return}
 pinView();var b=S.querySelector('[data-k="'+k+'"]');if(b)b.focus()}
document.addEventListener("click",function(e){var t=e.target;if(t.getAttribute&&t.getAttribute("data-k"))key(t.getAttribute("data-k"));else if(t.id==="chg"||t.id==="byt"){BYT.style.display="none";clearFx();SB.style.display="none";stop();put(K,"");pin="";pinView()}});
document.addEventListener("keydown",function(e){if(code)return;var k=e.key||"",n=e.keyCode;if(!/^\d$/.test(k)&&((n>=48&&n<=57)||(n>=96&&n<=105)))k=String((n-48)%48);if(/^\d$/.test(k)){key(k);e.preventDefault()}else if(k==="Backspace"){key("⌫");e.preventDefault()}});
/* QR-koden: TV:n hittar på ett rum, mobilen läser in det och börjar skicka dit. Då behövs ingen kod. */
var QR="",qs=null,qt=null,qb=0;
function qrWait(){
 if(!window.DartQR||!window.crypto||!crypto.getRandomValues||!window.Uint8Array)return "";
 if(!QR){var a=new Uint8Array(24),c="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789",i;crypto.getRandomValues(a);for(i=0;i<24;i++)QR+=c.charAt(a[i]%c.length)}
 if(!qs&&!qt)qrOpen();return DartQR.svg(location.protocol+"//"+location.host+"/?tv="+QR)}
function qrGot(d){if(!code&&d&&d.d)start(QR)}
function qrOpen(){
 clearTimeout(qt);qt=null;qb=Date.now();var u=C.url+"/rooms/"+QR+".json";
 if(!window.EventSource){var x=new XMLHttpRequest();x.open("GET",u);x.onload=function(){try{qrGot(JSON.parse(x.responseText))}catch(e){}};x.send();qt=setTimeout(qrOpen,3000);return}
 qs=new EventSource(u);qs.addEventListener("put",function(e){qb=Date.now();var m;try{m=JSON.parse(e.data)}catch(x){return}if(m)qrGot(m.path==="/"?m.data:{d:1})});
 qs.addEventListener("keep-alive",function(){qb=Date.now()});qs.onerror=function(){qrStop();if(!code)qt=setTimeout(qrOpen,5000)}}
function qrStop(){clearTimeout(qt);qt=null;if(qs)qs.close();qs=null}
setInterval(function(){if(!code&&qs&&Date.now()-qb>75000){qrStop();qrOpen()}},15000);
/* koden är en tillfällig hänvisning till rummet */
function find(c){
 var x=new XMLHttpRequest();function bad(m){if(code)return;pin="";pinView(m)}
 x.open("GET",C.url+"/codes/"+c+".json");x.timeout=8000;
 x.onload=function(){var o=null;if(x.status===200)try{o=JSON.parse(x.responseText)}catch(e){}
  if(o&&ROOM.test(o.r))start(o.r);else bad(x.status>=500?"No connection. Try again.":"The code is wrong or too old. Check the code on your phone.")};
 x.onerror=x.ontimeout=function(){bad("No connection. Try again.")};pinView();x.send()}
/* ---------- anslutning: strömmande svar, annars hämtning varannan sekund ---------- */
function url(){return C.url+"/rooms/"+code+".json"}
function stop(){if(src)src.close();src=null;clearInterval(poll);clearTimeout(retry);poll=null;last="";seen=null}
function online(ok){OFF.style.display=ok?"none":"block";OFF.textContent=T("No connection. Trying again …")}
function start(c){qrStop();QR="";DartCaller.load("rost/");stop();code=c;put(K,c);wait();connect()}
function connect(){
 clearTimeout(retry);if(src)src.close();src=null;
 if(!window.EventSource){startPoll();return}
 opened=0;beat=Date.now();src=new EventSource(url());
 function on(e){beat=Date.now();opened=1;online(true);var m;try{m=JSON.parse(e.data)}catch(x){return}if(!m)return;if(m.path==="/")got(m.data);else once()}
 src.addEventListener("put",on);src.addEventListener("patch",on);
 src.addEventListener("keep-alive",function(){beat=Date.now();online(true)});
 src.addEventListener("cancel",function(){again()});
 src.onerror=function(){again()}}
function again(){if(src)src.close();src=null;clearTimeout(retry);retry=setTimeout(connect,4000);once()}
function once(){
 var x=new XMLHttpRequest(),c=code;x.open("GET",url());x.timeout=8000;
 x.onload=function(){if(c!==code)return;online(true);if(x.status===200){try{got(JSON.parse(x.responseText))}catch(e){}}else if(x.status===401||x.status===403)got(null)};
 x.onerror=x.ontimeout=function(){if(c===code)online(false)};x.send()}
function startPoll(){clearInterval(poll);once();poll=setInterval(once,2000)}
/* tyst för länge: vissa TV-apparater tappar strömmen utan att säga till */
setInterval(function(){if(code&&src&&Date.now()-beat>75000)again()},15000);
function got(o){
 var d=o&&typeof o.d==="string"?o.d:"";if(d===last&&seen!==null)return;last=d;if(!d){fresh=1;seen=seen===null?-1:seen;wait();return}
 var s;try{s=JSON.parse(d)}catch(e){return}
 /* det första som läses in kan vara gammalt; allt som kommer sedan är nytt */
 AT=Date.now()-(seen===null&&o.t>0?Math.max(0,Date.now()-o.t):0);DONE=s.m?s.m.win>=0:!!(s.c&&s.c.win);
 if(stale()){if(s.ev)seen=s.ev.i;if(s.sp)spSeen=s.sp.i;fresh=1;wait();return}
 QON=s.q!==0;if(!QON)DartSound.stop();
 if(s.l&&s.l!==I18N.lang)I18N.set(s.l);
 try{if(s.m)match(s.m);else if(s.c)cup(s.c);else wait()}catch(e){wait()}
 var nd=s.m&&s.m.d&&s.m.d.length!==undefined?s.m.d.length:0,ev=s.ev&&seen!==null&&s.ev.i!==seen&&s.ev.i>0;
 if(ev)flash(s.ev,s.m);else if(nd>darts&&seen!==null)sound("dart");
 if(s.m&&s.m.win<0&&!ev&&document.getElementById("fx")&&document.getElementById("fx").className==="win")clearFx();
 darts=nd;if(s.ev)seen=s.ev.i;if(s.sp){if(s.sp.i!==spSeen&&(spSeen!==null||fresh))DartCaller.call(s.sp.k,s.sp.n,s.m&&s.m.fin);spSeen=s.sp.i}fresh=1;hint()}
/* Ett färdigt resultat visas i tio minuter, en match där inget händer i två timmar. Sedan väntar TV:n på nästa. */
var AT=0,DONE=false,BYT=document.getElementById("byt"),bt=null;
function stale(){return Date.now()-AT>(DONE?6e5:72e5)}
setInterval(function(){if(code&&!document.getElementById("chg")&&last&&stale())wait()},20000);
/* rör man fjärrkontrollen visas knappen för att byta mobil en stund, även mitt i en match */
function byt(){if(!code||document.getElementById("chg")){BYT.style.display="none";return}BYT.textContent=T("Connect another phone");BYT.style.display="block";clearTimeout(bt);bt=setTimeout(function(){BYT.style.display="none"},10000)}
["keydown","mousemove","touchend"].forEach(function(t){document.addEventListener(t,byt)});
/* ---------- ljud ---------- */
var fresh=0,QON=true,SB=document.getElementById("ljud");
function sound(k){if(QON&&DartSound.running())DartSound.play(k)}
function hint(){SB.textContent=T("Press OK on the remote for sound");SB.style.display=code&&QON&&DartSound.ok&&!DartSound.running()?"block":"none"}
["click","keydown","touchend"].forEach(function(t){document.addEventListener(t,function(){DartSound.unlock();setTimeout(hint,300)},true)});
/* kommentatorn: se js/caller.js */
var spSeen=null;
/* ---------- firanden: samma scen som på mobilen ---------- */
var COL=["#F5B83D","#2FB36B","#E5484D","#F2F6F3"],MS={max:3600,leg:3200,hi:2600,bust:2400,t20:2400,bull:2400,win:6000};
function clearFx(){clearTimeout(fxT);var o=document.getElementById("fx");if(o)o.parentNode.removeChild(o)}
function flash(v,m){
 var k=v.k,ms=MS.hasOwnProperty(k)?MS[k]:0,b=esc(v.b),h=v.h&&v.h.m>=1&&v.h.m<=3&&(v.h.n===25||(v.h.n>=1&&v.h.n<=20&&v.h.n%1===0))?{n:v.h.n,m:v.h.m}:null;if(!ms)return;
 clearFx();if(k==="max")b="1<u>8</u>0";else if(k==="t20")b=T("Treble")+" <u>20</u>";else if(k==="bull")b="Bulls<u>eye</u>";
 var n=k==="max"||!h?3:1,d=document.createElement("div"),c="",i,w=k==="win"&&m?m.p[m.win]:null;if(k==="win"&&!w)return;
 if(k==="win"||k==="max")for(i=0;i<26;i++)c+='<em style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+COL[i%4]+';--x:'+Math.round(Math.random()*160-80)+'px;--r:'+Math.round(Math.random()*900-450)+'deg;animation-delay:'+((k==="win"?1.2:.9)+Math.random()*1.4).toFixed(2)+'s"></em>';
 d.id="fx";d.className=k;d.style.setProperty("--ms",ms+"ms");d.style.setProperty("--hit",(n-1)*.3+"s");
 if(w){var L=String(w.n).length;d.innerHTML='<div class="flash"></div><div class="brd">'+DartBoard.scene(h,n)+'</div><div class="cup">'+DartBoard.CUP+'</div><div class="ttl"><b style="font-size:'+Math.min(21,300/Math.max(3,L)).toFixed(1)+'vh">'+esc(w.n)+'</b><span>'+T(m.fin?"Wins the tournament":"Wins")+'</span></div>'+c}
 else d.innerHTML='<div class="brd">'+DartBoard.scene(h,n)+'</div><div class="ttl"><b>'+b+'</b><span class="e">'+(v.s?esc(v.s):"&nbsp;")+'</span></div>'+c;
 document.body.appendChild(d);sound(k);fxT=setTimeout(clearFx,ms);
 /* orkar TV:n inte rita mjukt visas enklare firanden nästa gång */
 if(window.requestAnimationFrame&&!document.body.className){var f=0,t0=0;requestAnimationFrame(function g(t){if(!t0)t0=t;f++;if(t-t0<1500)requestAnimationFrame(g);else if(f<24&&document.visibilityState==="visible")document.body.className="lite"})}}
/* ---------- vyer ---------- */
function top(l){return '<div class="top"><span class="e">'+l+'</span>'+LOGO+'</div>'}
function wait(){view("w");clearFx();hint();S.innerHTML=top("")+'<div class="mid"><h1>'+T("Waiting for a match")+'</h1><p>'+T("Start a match on your phone.")+'</p><div class="kb" style="width:auto"><button type="button" id="chg" style="width:auto;padding:0 3vw;height:8vh;font-size:4vh">'+T("Connect another phone")+'</button></div></div>'}
function fmt(m){var t=[];if(m.fmt[1]>1)t.push("Set <b>"+(+m.set)+"</b>");if(m.fmt[0]>1||m.fmt[1]>1)t.push("Leg <b>"+(+m.leg)+"</b>",m.fmt[1]>1?T("first to {0} sets",Math.floor(m.fmt[1]/2)+1):T("first to {0} legs",Math.floor(m.fmt[0]/2)+1));return t.join(" · ")}
function legs(m,p){return m.fmt[1]>1?T("{0} sets {1} legs",+p.s,+p.l):m.fmt[0]>1?T("{0} legs",+p.l):""}
function mark(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="'+(n>2?"#2FB36B":"#F2F6F3")+'" stroke-width="2.6" stroke-linecap="round">'+(n>0?'<path d="M6 18L18 6"/>':"")+(n>1?'<path d="M6 6l12 12"/>':"")+(n>2?'<circle cx="12" cy="12" r="10"/>':"")+'</svg>'}
/* mjuk övergång när vyn byts, och ett ryck i siffran när poängen ändras */
function view(k){if(VW===k)return;VW=k;S.className="";void S.offsetWidth;S.className="vw"}
function match(m){
 view(m.win>=0?"win":"m"+m.ty+m.p.length);var OLD=PV;PV=m.p.map(function(p){return p.r});
 var n=m.p.length,l=m.win>=0?"":fmt(m),h=top(esc(m.lab)+(l?" · "+l:""));
 if(m.win>=0){var w=m.p[m.win],a=m.fmt[1]>1?"s":m.fmt[0]>1?"l":"";
  S.innerHTML=h+'<div class="mid"><p class="gold">'+T(m.fin?"Wins the tournament":"Wins")+'</p><h1 class="e">'+esc(w.n)+'</h1>'+(a&&n===2?'<h1 class="gold" style="font-size:12vh">'+(+m.p[0][a])+"–"+(+m.p[1][a])+'</h1>':"")+(m.ty==="x01"?'<table class="gt" style="width:80vw;font-size:3.6vh;margin-top:3vh"><tr><th></th><th></th><th>'+T("Average")+'</th><th>'+T("Checkout")+'</th><th>180</th></tr>'+m.p.slice(0,4).map(function(p,i){return '<tr'+(i===m.win?' class="go"':"")+'><td></td><td class="e">'+esc(p.n)+'</td><td>'+dec(p.a)+'</td><td>'+(+p.k||"–")+'</td><td>'+(+p.h)+'</td></tr>'}).join("")+'</table>':"")+'</div>';return}
 if(m.ty==="cricket"){
  S.innerHTML=h+'<table class="cr"><tr><th class="t"></th>'+m.p.map(function(p,i){return '<th class="'+(i===m.cur?"c":"")+'"><div class="e">'+esc(p.n)+'</div><b>'+(+p.r)+'</b>'+legs(m,p)+'</th>'}).join("")+'</tr>'+["20","19","18","17","16","15","Bull"].map(function(t,k){return '<tr><td class="t">'+t+'</td>'+m.p.map(function(p,i){return '<td class="'+(i===m.cur?"c":"")+'">'+mark(+p.m[k])+'</td>'}).join("")+'</tr>'}).join("")+'</table>';return}
 var x=m.ty==="x01",c=n<4?n:n===4?4:n<7?6:8;
 h+='<div class="ps n'+c+'">'+m.p.map(function(p,i){var g=legs(m,p);return '<div class="pc'+(i===m.cur?" cur":"")+(OLD.length===m.p.length&&OLD[i]!==p.r?" chg":"")+'"><div class="in"><div class="nm e">'+esc(p.n)+'</div>'+(g?'<div class="lgs">'+g+'</div>':"")+'<div class="big">'+(x?+p.r:p.r>20?"Bull":+p.r)+'</div>'+(x?'<div class="co">'+(p.c?esc(p.c):"")+'</div><div class="st">'+T("Average")+' <b>'+dec(p.a)+'</b> &nbsp; '+T("Last")+' <b>'+(p.t===null?"–":esc(p.t))+'</b></div>':"")+'</div></div>'}).join("")+'</div>';
 if(x)h+='<div class="ds">'+[0,1,2].map(function(i){return '<i class="'+(m.d[i]?"on":"")+'">'+(m.d[i]?esc(m.d[i]):"·")+'</i>'}).join("")+'</div>';
 S.innerHTML=h}
function table(R,adv,t,f){return '<h2>'+t+'</h2><table class="gt" style="font-size:'+f+'vh"><tr><th></th><th>'+T("Players")+'</th><th>'+T("P")+'</th><th>'+T("W")+'</th><th>+/−</th><th>'+T("Pts")+'</th></tr>'+R.map(function(r,i){var d=+r[3];return '<tr'+(i<(adv||1)&&r[1]?' class="go"':"")+'><td>'+(i+1)+'</td><td class="e">'+esc(r[0])+'</td><td>'+(+r[1])+'</td><td>'+(+r[2])+'</td><td>'+(d>0?"+"+d:d<0?"−"+(-d):0)+'</td><td>'+(+r[4])+'</td></tr>'}).join("")+'</table>'}
function box(a,b,r,bye){var row=function(n,k){return '<div class="'+(r?(r[k]>r[1-k]?"w":"l"):n?"":"l")+'"><span class="e">'+(n?esc(n):bye?T("Bye"):"–")+'</span><b>'+(r?+r[k]:"")+'</b></div>'};return '<div class="bx">'+row(a,0)+row(b,1)+'</div>'}
function cup(c){
 view(c.win?"cw":"c");
 var h=top('<b>'+esc(c.n)+'</b> · '+T("{0} of {1} matches played",+c.done,+c.tot));
 if(c.win)h+='<div class="nx"><span>'+T(c.win.length>1?"Group winners":"Tournament winner")+'</span><b class="e">'+esc(c.win.join(", "))+'</b></div>';
 else if(c.next)h+='<div class="nx"><span>'+T("Next match")+' · '+esc(c.next[2])+'</span><b class="e">'+esc(c.next[0])+' – '+esc(c.next[1])+'</b></div>';
 if(c.ko){ /* stora träd: visa från den runda där det finns något kvar att spela */
  var K=c.ko.slice();while(K.length>1&&(K[0][1].length>4||(c.br&&c.br[0]&&c.br[1]&&K.length>2))&&K[0][1].every(function(x){return x[2]||x[3]}))K.shift();
  if(K[0][1].length>8){var F=K[0][1];h+='<h2>'+esc(K[0][0])+'</h2><div class="cols" style="margin-top:0">'+[0,4,8,12].map(function(i){return '<div class="col"><div class="rnd" style="font-size:3vh;line-height:1.2">'+F.slice(i,i+4).map(function(x){return box(x[0],x[1],x[2],x[3])}).join("")+'</div></div>'}).join("")+'</div>'}
  else h+='<div class="cols">'+K.map(function(r){var q=r[1].length,f=q>8?1.7:q>4?2.2:3.2;return '<div class="col"><h2>'+esc(r[0])+'</h2><div class="rnd" style="font-size:'+f+'vh;line-height:1.2">'+r[1].map(function(x){return box(x[0],x[1],x[2],x[3])}).join("")+'</div></div>'}).join("")+'</div>';
  if(c.br&&c.br[0]&&c.br[1])h+='<div style="width:40vw;font-size:2.8vh"><h2>'+T("Bronze match")+'</h2>'+box(c.br[0],c.br[1],c.br[2])+'</div>'}
 else{
  var g=c.gs.length,rows=g>4?2:1,big=Math.max.apply(null,c.gs.map(function(x){return x.length})),per=Math.ceil(g/rows),f=Math.min(3.6,(68/rows-7)/(big+1)/2.1);
  for(var r=0;r<rows;r++)h+='<div class="cols">'+c.gs.slice(r*per,r*per+per).map(function(R,i){return '<div class="col">'+table(R,c.adv,g>1?T("Group {0}","ABCDEFGH".charAt(r*per+i)):T("Table"),f)+'</div>'}).join("")+'</div>'}
 S.innerHTML=h}
/* håll skärmen vaken där webbläsaren kan */
function awake(){try{if(navigator.wakeLock&&document.visibilityState==="visible")navigator.wakeLock.request("screen").catch(function(){})}catch(e){}}
document.addEventListener("visibilitychange",function(){awake();if(code&&document.visibilityState==="visible")again()});awake();
if(!C.url){S.innerHTML=top("")+'<div class="mid"><h1>TV</h1><p>'+T("TV mode is not available yet.")+'</p></div>';return}
var h=(/^#(\d{6})$/.exec(location.hash)||[])[1],r=get(K);if(h&&CODE.test(h)){if(window.history&&history.replaceState)history.replaceState(null,"",location.pathname);find(h)}else if(ROOM.test(r||""))start(r);else pinView();
})();
