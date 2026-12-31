/* DartPocket – TV-sidan. Läser ställningen från databasen och ritar den. Skickar aldrig något själv.
   ES5 och utan nyare webbläsarfunktioner, eftersom TV-apparater ofta har gamla webbläsare. */
(function(){
"use strict";
var C=window.DartTVCfg||{},K="dart-tv-code",S=document.getElementById("s"),OFF=document.getElementById("off"),FX=document.getElementById("fx"),code="",pin="",src=null,poll=null,retry=null,last="",seen=null,fxT=null,beat=0,opened=0;
function esc(s){return String(s===null||s===undefined?"":s).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
function dec(x){return x===null||x===undefined?"–":x.toFixed(1).replace(".",I18N.lang==="en"?".":",")}
var LOGO='<span class="lg">DA<i>R</i>T <b>POCKET</b></span>';
/* ---------- kod ---------- */
function pinView(){
 code="";var h="",i;for(i=0;i<6;i++)h+=pin.charAt(i)?esc(pin.charAt(i)):"<u>–</u>";
 S.innerHTML='<div class="top"><span class="e"></span>'+LOGO+'</div><div class="mid"><p>'+T("Turn on TV in the DartPocket settings on your phone and enter the code here")+'</p><div id="pin">'+h+'</div><div class="kb">'+["1","2","3","4","5","6","7","8","9","C","0","⌫"].map(function(k){return '<button type="button" data-k="'+k+'"'+(k==="⌫"?' aria-label="'+T("Delete")+'"':"")+'>'+k+'</button>'}).join("")+'</div></div>'}
function key(k){
 if(k==="C")pin="";else if(k==="⌫")pin=pin.slice(0,-1);else if(pin.length<6)pin+=k;
 if(pin.length===6){start(pin);return}
 pinView();var b=S.querySelector('[data-k="'+k+'"]');if(b)b.focus()}
document.addEventListener("click",function(e){var t=e.target;if(t.getAttribute&&t.getAttribute("data-k"))key(t.getAttribute("data-k"));else if(t.id==="chg"){stop();put(K,"");pin="";pinView()}});
document.addEventListener("keydown",function(e){if(code)return;var k=e.key||"",n=e.keyCode;if(!/^\d$/.test(k)&&((n>=48&&n<=57)||(n>=96&&n<=105)))k=String((n-48)%48);if(/^\d$/.test(k)){key(k);e.preventDefault()}else if(k==="Backspace"){key("⌫");e.preventDefault()}});
/* ---------- anslutning: strömmande svar, annars hämtning varannan sekund ---------- */
function url(){return C.url+"/rooms/"+code+".json"}
function stop(){if(src)src.close();src=null;clearInterval(poll);clearTimeout(retry);poll=null;last="";seen=null}
function online(ok){OFF.style.display=ok?"none":"block";OFF.textContent=T("No connection. Trying again …")}
function start(c){stop();code=c;put(K,c);wait();connect()}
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
 var d=o&&typeof o.d==="string"?o.d:"";if(d===last&&seen!==null)return;last=d;if(!d){seen=seen===null?-1:seen;wait();return}
 var s;try{s=JSON.parse(d)}catch(e){return}
 if(s.l&&s.l!==I18N.lang)I18N.set(s.l);
 try{if(s.m)match(s.m);else if(s.c)cup(s.c);else wait()}catch(e){wait()}
 if(s.ev){if(seen!==null&&s.ev.i!==seen&&s.ev.i>0&&!(s.m&&s.m.win>=0))flash(s.ev);seen=s.ev.i}}
function flash(v){
 var k=v.k,b=k==="score"?String(v.n):k==="bust"?"Bust":k==="leg"?"Leg":k==="set"?"Set":"";if(!b)return;
 FX.innerHTML='<div>'+esc(b)+'</div>'+(v.w?'<small class="e">'+esc(v.w)+'</small>':"");FX.style.fontSize=b.length>3?"34vh":"";FX.className="";void FX.offsetWidth;FX.className="on";clearTimeout(fxT);fxT=setTimeout(function(){FX.className=""},2200)}
/* ---------- vyer ---------- */
function top(l){return '<div class="top"><span class="e">'+l+'</span>'+LOGO+'</div>'}
function wait(){S.innerHTML=top("")+'<div class="mid"><h1>'+T("Waiting for a match")+'</h1><p>'+T("Start a match on your phone.")+' '+T("Code")+' <b class="gold">'+esc(code.slice(0,3)+" "+code.slice(3))+'</b></p><div class="kb" style="width:auto"><button type="button" id="chg" style="width:auto;padding:0 3vw;height:8vh;font-size:4vh">'+T("Change code")+'</button></div></div>'}
function fmt(m){var t=[];if(m.fmt[1]>1)t.push("Set <b>"+(+m.set)+"</b>");if(m.fmt[0]>1||m.fmt[1]>1)t.push("Leg <b>"+(+m.leg)+"</b>",m.fmt[1]>1?T("first to {0} sets",Math.floor(m.fmt[1]/2)+1):T("first to {0} legs",Math.floor(m.fmt[0]/2)+1));return t.join(" · ")}
function legs(m,p){return m.fmt[1]>1?T("{0} sets {1} legs",+p.s,+p.l):m.fmt[0]>1?T("{0} legs",+p.l):""}
function mark(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="'+(n>2?"#2FB36B":"#F2F6F3")+'" stroke-width="2.6" stroke-linecap="round">'+(n>0?'<path d="M6 18L18 6"/>':"")+(n>1?'<path d="M6 6l12 12"/>':"")+(n>2?'<circle cx="12" cy="12" r="10"/>':"")+'</svg>'}
function match(m){
 var n=m.p.length,l=m.win>=0?"":fmt(m),h=top(esc(m.lab)+(l?" · "+l:""));
 if(m.win>=0){var w=m.p[m.win],a=m.fmt[1]>1?"s":m.fmt[0]>1?"l":"";
  S.innerHTML=h+'<div class="mid"><p class="gold">'+T(m.fin?"Wins the tournament":"Wins")+'</p><h1 class="e">'+esc(w.n)+'</h1>'+(a&&n===2?'<h1 class="gold" style="font-size:12vh">'+(+m.p[0][a])+"–"+(+m.p[1][a])+'</h1>':"")+(m.ty==="x01"?'<table class="gt" style="width:80vw;font-size:3.6vh;margin-top:3vh"><tr><th></th><th></th><th>'+T("Average")+'</th><th>'+T("Checkout")+'</th><th>180</th></tr>'+m.p.slice(0,4).map(function(p,i){return '<tr'+(i===m.win?' class="go"':"")+'><td></td><td class="e">'+esc(p.n)+'</td><td>'+dec(p.a)+'</td><td>'+(+p.k||"–")+'</td><td>'+(+p.h)+'</td></tr>'}).join("")+'</table>':"")+'</div>';return}
 if(m.ty==="cricket"){
  S.innerHTML=h+'<table class="cr"><tr><th class="t"></th>'+m.p.map(function(p,i){return '<th class="'+(i===m.cur?"c":"")+'"><div class="e">'+esc(p.n)+'</div><b>'+(+p.r)+'</b>'+legs(m,p)+'</th>'}).join("")+'</tr>'+["20","19","18","17","16","15","Bull"].map(function(t,k){return '<tr><td class="t">'+t+'</td>'+m.p.map(function(p,i){return '<td class="'+(i===m.cur?"c":"")+'">'+mark(+p.m[k])+'</td>'}).join("")+'</tr>'}).join("")+'</table>';return}
 var x=m.ty==="x01",c=n<4?n:n===4?4:n<7?6:8;
 h+='<div class="ps n'+c+'">'+m.p.map(function(p,i){var g=legs(m,p);return '<div class="pc'+(i===m.cur?" cur":"")+'"><div class="in"><div class="nm e">'+esc(p.n)+'</div>'+(g?'<div class="lgs">'+g+'</div>':"")+'<div class="big">'+(x?+p.r:p.r>20?"Bull":+p.r)+'</div>'+(x?'<div class="co">'+(p.c?esc(p.c):"")+'</div><div class="st">'+T("Average")+' <b>'+dec(p.a)+'</b> &nbsp; '+T("Last")+' <b>'+(p.t===null?"–":esc(p.t))+'</b></div>':"")+'</div></div>'}).join("")+'</div>';
 if(x)h+='<div class="ds">'+[0,1,2].map(function(i){return '<i class="'+(m.d[i]?"on":"")+'">'+(m.d[i]?esc(m.d[i]):"·")+'</i>'}).join("")+'</div>';
 S.innerHTML=h}
function table(R,adv,t,f){return '<h2>'+t+'</h2><table class="gt" style="font-size:'+f+'vh"><tr><th></th><th>'+T("Players")+'</th><th>'+T("P")+'</th><th>'+T("W")+'</th><th>+/−</th><th>'+T("Pts")+'</th></tr>'+R.map(function(r,i){var d=+r[3];return '<tr'+(i<(adv||1)&&r[1]?' class="go"':"")+'><td>'+(i+1)+'</td><td class="e">'+esc(r[0])+'</td><td>'+(+r[1])+'</td><td>'+(+r[2])+'</td><td>'+(d>0?"+"+d:d<0?"−"+(-d):0)+'</td><td>'+(+r[4])+'</td></tr>'}).join("")+'</table>'}
function box(a,b,r,bye){var row=function(n,k){return '<div class="'+(r?(r[k]>r[1-k]?"w":"l"):n?"":"l")+'"><span class="e">'+(n?esc(n):bye?T("Bye"):"–")+'</span><b>'+(r?+r[k]:"")+'</b></div>'};return '<div class="bx">'+row(a,0)+row(b,1)+'</div>'}
function cup(c){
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
var h=(/^#(\d{6})$/.exec(location.hash)||[])[1]||get(K);if(/^\d{6}$/.test(h||""))start(h);else pinView();
})();
