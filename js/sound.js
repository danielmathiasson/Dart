/* Dart – ljudeffekter: pilar i tavlan och fanfar. Allt skapas i stunden med Web Audio, så inga ljudfiler behövs och det fungerar offline. */
(function(root){
"use strict";
var AC=root.AudioContext||root.webkitAudioContext,ctx=null,live=[];
function out(t){var g=ctx.createGain();g.connect(ctx.destination);live.push(g);return g}
function env(g,t,a,peak,len){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len)}
function thud(t,vol){ /* pilen i tavlan */
 var o=ctx.createOscillator(),g=out();o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(48,t+.14);env(g,t,.003,vol,.24);o.connect(g);o.start(t);o.stop(t+.26);
 var n=ctx.createBuffer(1,1200,22050),c=n.getChannelData(0);for(var i=0;i<1200;i++)c[i]=(Math.random()*2-1)*Math.exp(-i/170);
 var s=ctx.createBufferSource(),h=out();s.buffer=n;h.gain.value=vol*.6;s.connect(h);s.start(t)}
function note(t,f,len,vol){[1,1.006,.5].forEach(function(m,i){var o=ctx.createOscillator(),q=ctx.createBiquadFilter(),g=out();o.type="sawtooth";o.frequency.value=f*m;q.type="lowpass";q.frequency.setValueAtTime(700,t);q.frequency.linearRampToValueAtTime(2800,t+.06);env(g,t,.02,vol*(i===2?.7:.5),len);o.connect(q);q.connect(g);o.start(t);o.stop(t+len+.05)})}
function fanfare(t,vol){[[0,392,.16],[.15,523,.16],[.3,659,.16],[.45,784,.3],[.75,659,.16],[.9,784,1.1],[.9,1047,1.1],[.9,523,1.1]].forEach(function(n){note(t+n[0],n[1],n[2]+.12,vol)})}
function stop(){live.forEach(function(g){try{g.disconnect()}catch(e){}});live=[]}
function play(kind){
 if(!AC)return;
 try{
  if(!ctx)ctx=new AC();if(ctx.state!=="running")ctx.resume();
  stop();var t=ctx.currentTime+.02,h=t+.5;
  if(kind==="dart")thud(t,.45);
  else if(kind==="t20"||kind==="bull"){thud(h,.8)}
  else if(kind==="max"){thud(h,.8);thud(h+.3,.85);thud(h+.6,.95)}
  else if(kind==="leg"){thud(h,.8);note(h+.1,523,.2,.09);note(h+.25,784,.5,.09)}
  else if(kind==="win"){thud(h,.9);thud(h+.3,.9);thud(h+.6,1);fanfare(h+.9,.1)}
 }catch(e){}}
/* webbläsaren släpper bara fram ljud efter ett tryck */
function unlock(){if(!AC)return;try{if(!ctx)ctx=new AC();if(ctx.state!=="running")ctx.resume()}catch(e){}}
function running(){return !!ctx&&ctx.state==="running"}
/* inspelade ljud: hämtas i förväg och spelas efter varandra, på en egen kanal som effekterna inte bryter */
var BUF={},vg=null;
function load(id,url){if(!AC||BUF[id])return;BUF[id]=1;var x=new XMLHttpRequest();x.open("GET",url);x.responseType="arraybuffer";
 x.onload=function(){if(x.status!==200){delete BUF[id];return}try{if(!ctx)ctx=new AC();ctx.decodeAudioData(x.response,function(b){BUF[id]=b},function(){delete BUF[id]})}catch(e){delete BUF[id]}};x.onerror=function(){delete BUF[id]};x.send()}
function clips(ids,delay,vol){if(!running())return 0;hush();var t=ctx.currentTime+(delay||0),n=0;vg=ctx.createGain();vg.gain.value=vol||1;vg.connect(ctx.destination);
 ids.forEach(function(id){var b=BUF[id];if(!b||b===1)return;var s=ctx.createBufferSource();s.buffer=b;s.connect(vg);s.start(t);t+=b.duration+.15;n++});return n}
function hush(){if(vg)try{vg.disconnect()}catch(e){}vg=null}
root.DartSound={load:load,clips:clips,hush:hush,ok:!!AC,play:play,stop:stop,unlock:unlock,running:running};
})(typeof self!=="undefined"?self:this);
