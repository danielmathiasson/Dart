/* DartPocket – TV-läge, mobilens del. Skickar ställningen till en databas som TV-sidan (tv/) lyssnar på.
   Ställningen ligger i ett rum med ett långt, slumpat id. Den sexsiffriga koden är bara en hänvisning dit: den gäller i tio minuter,
   och TV:n minns sedan rummet själv. Därför går det inte att gissa sig till andras matcher på sikt.
   Bara den som slagit på TV-läget skickar något: spelarnamn och ställning, aldrig bilder eller historik.
   Allt sköts i bakgrunden: utan nät spelar man som vanligt och TV:n hinner i kapp när nätet är tillbaka. */
var TVC=window.DartTVCfg||{},TVK="dart-tv",TV={on:false,room:"",rt:"",snd:true,vo:true},TVC6="",TVCT=0,TVPT=null,TVPB=false,TVCL=9*60000,TVSP=null,TVS="",TVT=null,TVBUSY=false,TVSENT,TVTOK=null,TVEV={i:0,k:"",n:0},TVFAIL=0;
var TVOK=(function(){if(!TVC.url||!TVC.key||!window.fetch)return false;if(/[?&]tvtest\b/.test(location.search))try{localStorage.setItem("dart-tvtest","1")}catch(e){}
 var f=null;try{f=localStorage.getItem("dart-tvtest")}catch(e){}return !!TVC.live||f==="1"})();
function tvStore(){try{localStorage.setItem(TVK,JSON.stringify({on:TV.on,room:TV.room,rt:TV.rt,snd:TV.snd,vc:TV.vo}))}catch(e){}}
function tvCode(){var a=new Uint32Array(1);crypto.getRandomValues(a);return ("00000"+a[0]%1000000).slice(-6)}
function tvRoom(){var a=new Uint8Array(24),c="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789",s="";crypto.getRandomValues(a);for(var i=0;i<24;i++)s+=c.charAt(a[i]%c.length);return s}
/* Appen kan vara öppen i flera flikar, t.ex. efter att QR-koden lästs av. Alla ska skicka till det rum som valdes sist, annars fastnar TV:n. */
function tvSync(){
 var s=null;try{s=JSON.parse(localStorage.getItem(TVK))}catch(e){}if(!s||!/^[A-Za-z0-9]{24}$/.test(s.room))return;
 if(s.rt&&s.rt!==TV.rt){TV.rt=String(s.rt);TVTOK=null}
 if(s.room===TV.room&&!!s.on===TV.on)return;
 TV.room=s.room;TV.on=!!s.on;TVSENT=undefined;TVS="";TVC6="";if(document.getElementById("tvc")||app.querySelector("[data-a=tvon]"))settingsView()}
function tvLoad(){if(!TVOK)return;try{var s=JSON.parse(localStorage.getItem(TVK));if(s)TV={on:!!s.on,room:/^[A-Za-z0-9]{24}$/.test(s.room)?s.room:tvRoom(),rt:String(s.rt||""),snd:s.snd!==false,vo:s.vc!==undefined?!!s.vc:true}}catch(e){}if(TV.on)tvPush()}
/* ---------- det som visas ---------- */
function tvCup(t){
 var s=CU.status(t),nm=function(i){return i===null||i===undefined?"":pn(t,i)},m=s.next[0],o={n:t.name,done:s.done,tot:s.total,adv:t.adv,win:s.over?(s.win!==null?[nm(s.win)]:t.gs.map(function(_,g){return nm(CU.table(t,g)[0].i)})):null,next:m?[nm(m.a),nm(m.b),matchLab(t,m)]:null};
 o.gs=t.gs.map(function(_,g){return CU.table(t,g).map(function(r){return [nm(r.i),r.p,r.w,r.d,r.pts]})});
 if(CU.hasKO(t)){o.ko=[];for(var r=0;r<t.rounds;r++){var M=t.m.filter(function(x){return x.k===r&&!x.br}).sort(function(a,b){return a.s-b.s});o.ko.push([stageName(t,M[0]),M.map(function(x){return [nm(x.a),nm(x.b),x.res?x.res.l:null,x.bye?1:0]})])}
  var b=CU.byId(t,"br");if(b)o.br=[nm(b.a),nm(b.b),b.res?b.res.l:null]}
 return o}
function tvState(){var s=tvView();if(TVSP&&TV.vo){if(s)s.sp={i:TVSP.i,k:TVSP.k,n:TVSP.n};else if(Date.now()-TVSP.t<6000){s={v:1,l:I18N.lang,q:TV.snd?1:0,sp:{i:TVSP.i,k:TVSP.k,n:TVSP.n}};setTimeout(tvPush,6500)}}return s}
function tvView(){
 if(G){
  var x=G.type==="x01",sum=x?E.turnSum(G):0,t=cupNow(),f=G.fmt;
  return {v:1,l:I18N.lang,q:TV.snd?1:0,ev:TVEV,m:{ty:G.type,lab:(t?t.name+" · "+cupLab()+" · ":"")+(x?G.start+(G.dbl?" "+T("double out"):""):G.type==="cricket"?"Cricket":"Around the Clock"),fin:cupFinal()?1:0,fmt:[f.legs,f.sets],leg:G.legIdx+1,set:G.setIdx+1,cur:G.cur,win:G.over?G.win:-1,
   p:G.p.map(function(p,i){var c=i===G.cur&&!G.over,o={n:G.names[i],b:isBot(i)?1:0,l:G.legs[i],s:G.sets[i]};
    if(x){o.r=c?p.rem-sum:p.rem;o.a=E.avg(G.st[i]);o.t=p.last;o.c=c?E.checkout(o.r,3-G.tn.length,G.dbl):null;o.h=G.st[i].n180;o.k=G.st[i].co}
    else if(G.type==="cricket"){o.r=p.pts;o.m=E.CN.map(function(n){return Math.min(3,p.m[n])})}
    else{o.r=Math.min(21,p.t)}
    return o}),
   d:x?G.tn.map(E.dartLab):G.darts}}}
 var c=CT&&cupById(CT);return c?{v:1,l:I18N.lang,q:TV.snd?1:0,ev:TVEV,c:tvCup(c)}:null}
/* samma firande som på mobilen: slag, text, namnrad och träffat fält. Bara ren text skickas. */
function tvEvent(k,b,s,h){if(!TV.on)return;TVEV={i:TVEV.i+1,k:k,b:String(b||"").replace(/<[^>]*>/g,""),s:String(s||""),h:h?{n:h.n,m:h.m}:0};tvPush()}
/* Kommentatorn på TV:n: inspelade rop (tv/rost). Mobilen skickar bara vilket rop det gäller och är själv tyst då.
   Sådant som inte är inspelat, som vanliga poäng, läses av mobilens röst om den är på. */
var TVCALL={test:1,t20:1,t20x2:1,bull:1,max:1,hi:1,bust:1,zero:1,leg:1,set:1,win:1};
function tvCall(k,n){if(!TVOK||!TV.on||!TV.vo||!TVCALL[k])return false;TVSP={i:(TVSP?TVSP.i:Date.now()%1e6)+1,k:k,n:+n||0,t:Date.now()};tvPush();return true}
/* ---------- sändning ---------- */
function tvPush(){if(!TVOK||!TV.on)return;clearTimeout(TVT);TVT=setTimeout(tvSend,120)}
function tvJson(r){return r.json().then(function(j){if(!r.ok)throw {st:r.status,j:j};return j})}
function tvToken(){
 if(TVTOK&&TVTOK.x>Date.now())return Promise.resolve(TVTOK);
 var keep=function(id,uid,rt,sec){TVTOK={id:id,u:uid,x:Date.now()+(+sec-120)*1000};TV.rt=rt;tvStore();return TVTOK},
  fresh=function(){return fetch((TVC.auth||"https://identitytoolkit.googleapis.com/v1")+"/accounts:signUp?key="+TVC.key,{method:"POST",headers:{"Content-Type":"application/json"},body:'{"returnSecureToken":true}'}).then(tvJson).then(function(j){return keep(j.idToken,j.localId,j.refreshToken,j.expiresIn)})};
 if(!TV.rt)return fresh();
 return fetch((TVC.tok||"https://securetoken.googleapis.com/v1")+"/token?key="+TVC.key,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=refresh_token&refresh_token="+encodeURIComponent(TV.rt)}).then(tvJson).then(function(j){return keep(j.id_token,j.user_id,j.refresh_token,j.expires_in)},function(e){if(e&&e.st===400){TV.rt="";return fresh()}throw e})}
function tvPut(path,o){return tvToken().then(function(k){return fetch(TVC.url+"/"+path+".json?auth="+encodeURIComponent(k.id),o===null?{method:"DELETE"}:{method:"PUT",body:JSON.stringify(Object.assign({u:k.u,t:{".sv":"timestamp"}},o))})}).then(function(r){if(!r.ok)throw {st:r.status}})}
function tvWrite(room,d){return tvPut("rooms/"+room,d===null?null:{d:d})}
/* Koden visas först när databasen har tagit emot den, och byts ut av sig själv så länge inställningarna är öppna. */
function tvCodeText(){return TVC6&&Date.now()-TVCT<TVCL?TVC6.slice(0,3)+" "+TVC6.slice(3):"··· ···"}
function tvShow(){var o=document.getElementById("tvc");if(o)o.textContent=tvCodeText()}
function tvPair(n){
 clearTimeout(TVPT);if(!TV.on||!document.getElementById("tvc"))return;
 var left=TVC6?TVCL-(Date.now()-TVCT):0;tvShow();if(left>0){TVPT=setTimeout(tvPair,left+50);return}if(TVPB)return;
 var c=tvCode(),r=TV.room,at=Date.now();TVPB=true;n=+n||0;
 tvPut("codes/"+c,{r:r}).then(function(){TVPB=false;if(r!==TV.room){tvPair();return}TVC6=c;TVCT=at;tvPair()},
  function(e){TVPB=false;if(e&&e.st===401)TVTOK=null;TVPT=setTimeout(function(){tvPair(n+1)},e&&e.st===401&&n<3?100:Math.min(30000,2000*Math.pow(2,Math.min(n,4))))})}
function tvUnpair(){var c=TVC6;TVC6="";if(c)tvPut("codes/"+c,null).catch(function(){})}
function tvSend(){
 if(document.hidden)return;tvSync();if(!TV.on||TVBUSY)return; /* en dold flik skickar inget: den som syns bestämmer vad TV:n visar */
 var d=JSON.stringify(tvState()||{v:1,l:I18N.lang,q:TV.snd?1:0,ev:TVEV});if(d===TVSENT)return; /* utan match: ett tomt läge, så att TV:n ser att mobilen är ansluten */
 var code=TV.room;TVBUSY=true;
 tvWrite(code,d).then(function(){TVFAIL=0;TVBUSY=false;if(code===TV.room)TVSENT=d;tvStat("ok");tvSend()},function(e){
  TVBUSY=false;TVFAIL++;
  if(e&&e.st===401){TVTOK=null;if(TVFAIL===2&&TVSENT===undefined){TV.room=tvRoom();tvStore();tvUnpair();tvPair()}} /* rummet tillhör en äldre inloggning: ta ett nytt */
  tvStat("err");clearTimeout(TVT);TVT=setTimeout(tvSend,Math.min(30000,1000*Math.pow(2,Math.min(TVFAIL,5))))})}
function tvStat(s){TVS=s;var o=document.getElementById("tvs");if(o){o.textContent=tvStatText();o.className="tvs "+s}}
function tvStatText(){return TVS==="ok"?T("Connected"):TVS==="err"?T("No connection. Trying again …"):T("Connecting …")}
function tvClear(code){clearTimeout(TVT);TVSENT=undefined;TVS="";tvWrite(code,null).catch(function(){})}
addEventListener("online",tvPush);
/* tillbaka i appen: skicka alltid om, en annan flik kan ha skrivit under tiden */
function tvBack(){if(!TVOK||document.hidden)return;tvSync();TVSENT=undefined;tvPush()}
document.addEventListener("visibilitychange",tvBack);addEventListener("pageshow",tvBack);addEventListener("focus",tvBack);addEventListener("storage",function(e){if(e.key===TVK&&TVOK)tvSync()});
/* QR-koden på TV:n öppnar appen med ?tv=<rum>. Frågar alltid först: en länk från någon annan ska inte kunna få ställningen skickad till sig. */
var TVNEW="";
function tvLink(){
 var m=/[?&]tv=([A-Za-z0-9]{24})(?:&|$)/.exec(location.search);if(!m||!TVOK)return;TVNEW=m[1];try{history.replaceState(null,"",location.pathname)}catch(e){}
 if(TV.on&&TV.room===TVNEW){tvPush();return}
 var own=/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone&&!HIST.length;
 ov.hidden=false;ov.innerHTML='<div class="box"><div class="w" style="font-size:30px">'+T("Show the score on this TV?")+'</div><p>'+T("Player names and scores are sent through Google Firebase while this is on.")+'</p>'+(own?'<p>'+T("Do you use DartPocket from the home screen? Open it there and enter the code instead.")+'</p>':"")+'<button class="btn" data-a="tvgo">'+T("Connect")+'</button><button class="btn sec" data-a="cclose">'+T("Cancel")+'</button></div>'}
document.addEventListener("click",function(e){if(!TVNEW||!e.target.closest("[data-a=tvgo]"))return;var o=TV.on?TV.room:"";TV.room=TVNEW;TVNEW="";TV.on=true;tvStore();tvUnpair();if(o)tvClear(o);TVSENT=undefined;TVS="";ov.hidden=true;tvPush();toast(T("Connected to the TV"))});
/* ---------- inställningar ---------- */
function tvCard(){
 if(!TVOK)return "";if(TV.on)setTimeout(tvPair,0);
 return '<section class="card"><h2>'+T("TV")+'</h2>'+tgl("tvon",TV.on,T("Show the score on a TV"),T("Player names and scores are sent through Google Firebase while this is on."))+(TV.on?'<div class="tvb"><p>'+T("Open {0} in the TV's web browser and enter the code:",'<b>dartpocket.com/tv</b>')+'</p><strong id="tvc">'+tvCodeText()+'</strong><p>'+T("You can also scan the QR code on the TV.")+' '+T("The code works for ten minutes. The TV then stays connected by itself.")+'</p><span id="tvs" class="tvs '+TVS+'" role="status">'+tvStatText()+'</span></div>'+tgl("tvsnd",TV.snd,T("Sound on the TV"),T("Darts and fanfare from the TV speakers."))+tgl("tvvo",TV.vo,T("Commentator on the TV"),T("Calls the big moments in English from the TV speakers."))+'<button class="btn sec" style="margin-top:8px" data-a="tvnew">'+T("New code")+'</button>':"")+'</section>'}
document.addEventListener("change",function(e){if(e.target.dataset&&e.target.dataset.a==="tvsnd"){TV.snd=e.target.checked;tvStore();tvPush();return}if(e.target.dataset&&e.target.dataset.a==="tvvo"){TV.vo=e.target.checked;tvStore();if(TV.vo)say("test");else tvPush();return}if(!e.target.dataset||e.target.dataset.a!=="tvon")return;TV.on=e.target.checked;if(!TV.room)TV.room=tvRoom();tvStore();if(TV.on){TVSENT=undefined;TVS="";tvPush()}else{tvClear(TV.room);tvUnpair()}settingsView()});
document.addEventListener("click",function(e){var b=e.target.closest("[data-a=tvnew]");if(!b)return;var o=TV.room;TV.room=tvRoom();tvStore();tvUnpair();tvClear(o);tvPush();settingsView()});
