/* Dart – kommentatorn. Repliker per språk och val av mansröst bland de röster som finns i enheten.
   Varje replik är en lista av delar: [text, tempo, tonhöjd]. */
(function(root){
"use strict";
var L={
 sv:{lang:"sv-SE",want:/^sv/i,male:/oskar|bengt|mattias|\bmale\b/i,
  test:function(){return [["Välkomna till dartkvällen!",1.02,1.1],["Hundraåttio!",.78,1.25]]},
  t20:[[["Trippel tjugo!",1.08,1.2]],[["Pang! Rakt i trippeln!",1.1,1.2]],[["Där satt den!",1.1,1.1],["Trippel tjugo!",.98,1.25]]],
  t20x2:[[["Två av två!",1.1,1.2],["En till för hundraåttio!",1.05,1.3]],[["En till! Nu är det nära!",1.1,1.3]]],
  bull:[[["Bulls eye!",.9,1.3]],[["Mitt i prick!",1,1.25]],[["Oj oj oj!",1.1,1.1],["Rakt i bullen!",1,1.25]]],
  max:function(){return [["Hundra",.8,1.1],["åttio!",.62,1.35]]},
  hi:[function(n){return [[n+"!",.9,1.2],["Vilken omgång!",1.05,1.1]]},function(n){return [["Strålande!",1.05,1.15],[n+"!",.88,1.25]]},function(n){return [[n+"!",.86,1.25]]}],
  score:function(n){return [[n+".",1,1]]},zero:[[["Ingen poäng.",.95,.85]],[["Oj då. Noll.",.95,.85]]],
  bust:[[["Bust!",.85,.85]],[["För mycket! Det blir bust.",1.02,.9]]],
  left:function(nm,n){return [[nm+", "+n+" kvar.",1.02,1]]},
  leg:function(nm){return [["Där sitter den!",1.1,1.2],["Legget till "+nm+"!",.95,1.2]]},
  set:function(nm){return [["Och där är setet!",1.05,1.2],[nm+"!",.85,1.3]]},
  win:function(nm){return [["Det är över!",1.05,1.2],["Matchen går till",1,1.1],[nm+"!",.75,1.35]]}},
 en:{lang:"en-GB",want:/^en/i,male:/daniel|arthur|george|ryan|thomas|oliver|james|gordon|\bmale\b/i,
  test:function(){return [["Game on!",.95,1.1],["One hundred and eighty!",.72,1.25]]},
  t20:[[["Treble twenty!",1.05,1.2]],[["Bang! Treble twenty!",1.08,1.2]],[["Straight in the treble!",1.05,1.2]]],
  t20x2:[[["And another!",1.05,1.25],["One more for the maximum!",1.08,1.3]]],
  bull:[[["Bullseye!",.85,1.3]],[["Right in the middle!",1,1.2]]],
  max:function(){return [["One hundred",.75,1.1],["and eighty!",.58,1.35]]},
  hi:[function(n){return [["One hundred"+(n>100?" and "+(n-100):"")+"!",.82,1.2]]}],
  score:function(n){return [[n+".",.95,1]]},zero:[[["No score.",.9,.85]]],bust:[[["Bust! No score.",.9,.85]]],
  left:function(nm,n){return [[nm+", you require "+n+".",1,1]]},
  leg:function(nm){return [["Game shot!",.85,1.25],["And the leg, "+nm+"!",.95,1.15]]},
  set:function(nm){return [["Game shot!",.85,1.25],["And the set, "+nm+"!",.95,1.15]]},
  win:function(nm){return [["Game shot!",.8,1.25],["And the match!",.8,1.25],[nm+"!",.75,1.35]]}}};
var OK="speechSynthesis"in root&&"SpeechSynthesisUtterance"in root,last={};
function voices(){try{return root.speechSynthesis.getVoices()||[]}catch(e){return []}}
function pick(l){
 var V=voices().filter(function(v){return l.want.test(v.lang)}),same=V.filter(function(v){return v.lang.replace("_","-").toLowerCase()===l.lang.toLowerCase()});
 var m=same.filter(function(v){return l.male.test(v.name)})[0]||V.filter(function(v){return l.male.test(v.name)})[0];
 return {v:m||same[0]||V[0]||null,male:!!m}}
/* slumpa bland replikerna men aldrig samma två gånger i rad */
function line(lang,key,a,b){
 var x=(L[lang]||L.sv)[key];
 if(Array.isArray(x)){var i=Math.floor(Math.random()*x.length);if(x.length>1&&i===last[key])i=(i+1)%x.length;last[key]=i;x=x[i]}
 return typeof x==="function"?x(a,b):x}
function say(lang,parts){
 if(!OK||!parts)return;var l=L[lang]||L.sv,s=root.speechSynthesis,c=pick(l);
 try{if(s.speaking||s.pending)s.cancel();
  parts.forEach(function(p){var u=new root.SpeechSynthesisUtterance(p[0]);u.lang=l.lang;if(c.v)u.voice=c.v;u.rate=p[1];u.pitch=p[2]*(c.male?.95:.55);u.volume=1;s.speak(u)})}catch(e){}}
if(OK)voices(); /* vissa webbläsare laddar rösterna först när man frågar */
var api={ok:OK,line:line,say:say,hasMale:function(lang){return pick(L[lang]||L.sv).male},loaded:function(){return voices().length>0},LINES:L};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartVoice=api;
})(typeof self!=="undefined"?self:this);
