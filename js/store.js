/* Dart – lagring. All läsning och skrivning av sparad data går via Store, så att lagringen
   senare kan bytas mot konto/moln utan att spelet ändras.
   Regler: samma nyckel som första versionen, fält läggs till men tas aldrig bort,
   och det som inte går att läsa kopieras undan i stället för att skrivas över. */
(function(root){
"use strict";
var KEY="dart-v1",BACKUP="dart-v1-backup",PKEY="dart-players",CKEY="dart-cups",VER=2,MAXH=5000;
function make(ls,E){
  function set(k,v){try{ls.setItem(k,v);return true}catch(e){return false}}
  return {
    /* spelarna (med bilder) ligger för sig, så att de inte skrivs om vid varje kast */
    loadPlayers:function(){try{var r=ls.getItem(PKEY),p=r?JSON.parse(r):null;return p&&Array.isArray(p.list)?p.list.filter(function(x){return x&&x.id&&x.n}):null}catch(e){return null}},
    loadCups:function(){try{var r=ls.getItem(CKEY),p=r?JSON.parse(r):null;return p&&Array.isArray(p.list)?p.list:null}catch(e){return null}},
    saveCups:function(l){return set(CKEY,JSON.stringify({ver:1,list:l}))},
    savePlayers:function(l){return set(PKEY,JSON.stringify({ver:1,list:l}))},
    load:function(){
      var raw=null,s=null;
      try{raw=ls.getItem(KEY)}catch(e){return {}}
      if(!raw)return {};
      try{s=JSON.parse(raw)}catch(e){}
      if(!s||typeof s!=="object"){set(KEY+"-oläsbar-"+Date.now(),raw);return {}}
      if(!(s.ver>=VER)&&!ls.getItem(BACKUP))set(BACKUP,raw); /* kopia av datan som den såg ut före uppgraderingen */
      var o={setup:s.setup||null,hist:Array.isArray(s.hist)?s.hist:[],game:null};
      if(s.game&&!s.game.over&&s.game.p){try{o.game=E.upgradeGame(s.game)}catch(e){}}
      return o},
    save:function(setup,game,hist){
      if(hist.length>MAXH)hist.splice(0,hist.length-MAXH);
      function str(g){return JSON.stringify({ver:VER,setup:setup,game:g,hist:hist})}
      if(set(KEY,str(game)))return true;
      /* fullt: korta ångrahistoriken hellre än att tappa resultat */
      if(game){var g=Object.assign({},game,{hist:game.hist.slice(-20)});if(set(KEY,str(g)))return true}
      return false}
  }}
var api={make:make,KEY:KEY,BACKUP:BACKUP};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartStore=api;
})(typeof self!=="undefined"?self:this);
