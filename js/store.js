/* Dart – lagring. All läsning och skrivning av sparad data går via Store, så att lagringen
   senare kan kopplas till konto/moln utan att spelet ändras.

   Sedan 2.11:
   - Matcherna ligger i IndexedDB, en post per match. Det finns ingen gräns för antalet.
   - Inställningar och pågående match ligger i localStorage (dart-v2), så att varje kast sparas direkt.
   - En ändring i historiken skrivs först i kön "pend" i dart-v2 och tas bort därifrån när databasen har bekräftat den.
     Inget går förlorat om appen stängs mitt i, och går databasen inte att öppna sparas allt i kön tills det går.
   - Den gamla datan (dart-v1) flyttas med en enda transaktion: allt eller inget. Den ligger sedan kvar orörd som reserv,
     utom när användaren rensar historiken, för då ska allt vara borta. */
(function(root){
"use strict";
var KEY="dart-v1",BACKUP="dart-v1-backup",GKEY="dart-v2",PKEY="dart-players",CKEY="dart-cups",TKEY="dart-train",VER=2,DBN="dartpocket",WAIT=4000;
function byTime(a,b){return a.t-b.t}
/* de allra äldsta matcherna kan sakna id eller dela id: ge dem ett som blir likadant varje gång */
function ids(H){var s={};return H.filter(function(h){return h&&typeof h==="object"&&Array.isArray(h.names)}).map(function(h,i){if(typeof h.id!=="string"||!h.id||h.id==="*"||s[h.id])h.id="l"+(h.t||0)+"-"+i;s[h.id]=1;return h})}
function make(ls,E,idb){
  var db=null,known={},pend={},busy=false,last={setup:null,game:null},moved=false;
  function get(k){try{return ls.getItem(k)}catch(e){return null}}
  function set(k,v){try{ls.setItem(k,v);return true}catch(e){return false}}
  function read(k){var raw=get(k),s=null;if(!raw)return null;try{s=JSON.parse(raw)}catch(e){}
    if(!s||typeof s!=="object"){set(k+"-oläsbar-"+Date.now(),raw);return null}
    if(k===KEY&&!(s.ver>=VER)&&!get(BACKUP))set(BACKUP,raw); /* kopia av datan som den såg ut före uppgraderingen */
    return s}
  /* ---------- databasen ---------- */
  function open(){
    return new Promise(function(ok,no){
      if(!idb){no(new Error("IndexedDB saknas"));return}
      var late=false,tm=setTimeout(function(){late=true;no(new Error("timeout"))},WAIT),r=idb.open(DBN,1); /* Safari kan hänga här */
      r.onupgradeneeded=function(){r.result.createObjectStore("matches",{keyPath:"id"});r.result.createObjectStore("meta")};
      r.onerror=function(){clearTimeout(tm);no(r.error)};
      r.onsuccess=function(){clearTimeout(tm);var d=r.result;if(late){d.close();return}
        db=d;d.onclose=function(){if(db===d)db=null};d.onversionchange=function(){d.close();if(db===d)db=null};ok(d)}})}
  function readAll(){
    return new Promise(function(ok,no){
      var t=db.transaction(["matches","meta"]),a=t.objectStore("matches").getAll(),m=t.objectStore("meta").get("moved");
      t.oncomplete=function(){ok({hist:a.result,moved:m.result||0})};t.onabort=t.onerror=function(){no(t.error)}})}
  /* min = så många matcher måste finnas efteråt, annars avbryts allt.
     ops: {id: match, eller 0 för borttagen}; "*" = töm allt först */
  function write(ops,extra,at,min){
    return new Promise(function(ok,no){
      var t=db.transaction(["matches","meta"],"readwrite"),s=t.objectStore("matches"),n;
      t.onabort=t.onerror=function(){no(t.error)};
      try{
        if("*"in ops)s.clear();
        (extra||[]).forEach(function(h){s.put(h)});
        Object.keys(ops).forEach(function(k){if(k==="*")return;if(ops[k])s.put(ops[k]);else s["delete"](k)});
        if(at)t.objectStore("meta").put(at,"moved");
        n=s.count();n.onsuccess=function(){if(min&&n.result<min)t.abort()}
      }catch(e){no(e);try{t.abort()}catch(x){}return}
      t.oncomplete=function(){ok(n.result)}})}
  function apply(H,ops){var m={};if(!("*"in ops))H.forEach(function(h){m[h.id]=h});
    Object.keys(ops).forEach(function(k){if(k==="*")return;if(ops[k])m[k]=ops[k];else delete m[k]});
    return Object.keys(m).map(function(k){return m[k]}).sort(byTime)}
  /* ---------- localStorage ---------- */
  function put(){
    var g=last.game,sh=g&&g.hist?Object.assign({},g,{hist:g.hist.slice(-20)}):g;
    function w(game,p){return set(GKEY,JSON.stringify({ver:3,setup:last.setup,game:game,pend:p,moved:moved}))}
    if(w(g,pend))return true;
    if(moved){try{ls.removeItem(BACKUP)}catch(e){}if(w(g,pend))return true}
    /* fullt: korta ångrahistoriken hellre än att tappa resultat, och låt kön bara ligga i minnet om databasen är öppen */
    return w(sh,pend)||!!db&&(w(g,{})||w(sh,{}))}
  /* skriv kön till databasen i bakgrunden */
  function flush(){
    var b={},k=Object.keys(pend);if(busy||!k.length)return Promise.resolve();
    busy=true;k.forEach(function(i){b[i]=pend[i]});
    return (db?Promise.resolve():open()).then(function(){return write(b)}).then(function(){
      k.forEach(function(i){if(pend[i]===b[i])delete pend[i]});busy=false;put();return flush()},
      function(){busy=false;db=null})} /* ligger kvar i kön till nästa gång */
  function remember(H){known={};H.forEach(function(h){known[h.id]=JSON.stringify(h)})}
  return {
    /* spelarna (med bilder) ligger för sig, så att de inte skrivs om vid varje kast */
    loadPlayers:function(){try{var r=ls.getItem(PKEY),p=r?JSON.parse(r):null;return p&&Array.isArray(p.list)?p.list.filter(function(x){return x&&x.id&&x.n}):null}catch(e){return null}},
    loadCups:function(){try{var r=ls.getItem(CKEY),p=r?JSON.parse(r):null;return p&&Array.isArray(p.list)?p.list:null}catch(e){return null}},
    /* träningen ligger för sig: {list: avslutade pass, cur: pågående, pid: vem som tränar} */
    loadTrain:function(){var o={list:[],cur:null,pid:null};try{var s=JSON.parse(ls.getItem(TKEY));if(s&&Array.isArray(s.list))o={list:s.list,cur:s.cur||null,pid:s.pid||null}}catch(e){}return o},
    saveTrain:function(o){return set(TKEY,JSON.stringify({ver:1,list:o.list,cur:o.cur,pid:o.pid}))},
    saveCups:function(l){return set(CKEY,JSON.stringify({ver:1,list:l}))},
    savePlayers:function(l){return set(PKEY,JSON.stringify({ver:1,list:l}))},
    /* ger {setup, game, hist, lost}. lost = historiken är flyttad men gick inte att läsa just nu */
    load:function(){
      var a=read(KEY),b=read(GKEY),s=b||a||{},old=ids(a&&Array.isArray(a.hist)?a.hist:[]),o={setup:s.setup||null,game:null,hist:[],lost:false};
      if(s.game&&!s.game.over&&s.game.p){try{o.game=E.upgradeGame(s.game)}catch(e){}}
      pend=b&&b.pend&&typeof b.pend==="object"?b.pend:{};moved=!!(b&&b.moved);last={setup:o.setup,game:o.game};
      return open().then(readAll).then(function(r){
        var have={},now=Date.now(),add;r.hist.forEach(function(h){have[h.id]=1});
        /* matcher som en äldre version av appen har sparat efter flytten tas också med */
        add="*"in pend?[]:old.filter(function(h){return !have[h.id]&&(!r.moved||h.t>r.moved)});
        o.hist=apply(r.hist.concat(add),pend);
        if(r.moved&&!add.length&&!Object.keys(pend).length){moved=true;return}
        return write(pend,add,now,o.hist.length).then(function(){pend={};moved=true;put()})
      }).catch(function(){db=null;o.lost=moved;o.hist=apply(old,pend)}).then(function(){remember(o.hist);return o})},
    save:function(setup,game,hist,light){
      last={setup:setup,game:game};
      if(!light){var n={};hist.forEach(function(h){var j=JSON.stringify(h);n[h.id]=j;if(known[h.id]!==j)pend[h.id]=JSON.parse(j)});
        Object.keys(known).forEach(function(k){if(!(k in n))pend[k]=0});known=n}
      var ok=put();flush();return ok},
    /* användaren rensar historiken: även reserven ska bort */
    clear:function(){var a=null;try{a=JSON.parse(get(KEY))}catch(e){}pend={"*":{}};known={};
      try{ls.removeItem(BACKUP)}catch(e){}if(a)set(KEY,JSON.stringify({ver:VER,setup:a.setup||null,game:null,hist:[]}))},
    flush:flush
  }}
var api={make:make,KEY:KEY,GKEY:GKEY,BACKUP:BACKUP,ids:ids};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartStore=api;
})(typeof self!=="undefined"?self:this);
