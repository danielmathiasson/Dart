/* Dart – arenaljud. Allt skapas i stunden med Web Audio, så inga ljudfiler behövs och det fungerar offline. */
(function(root){
"use strict";
var AC=root.AudioContext||root.webkitAudioContext,ctx=null,crowdBuf=null,live=[];
/* publikjubel: brus formad av talets resonanser, många röster som ropar "åååh", och applåder */
function crowd(sr,sec){
 var n=Math.floor(sr*sec),d=new Float32Array(n),i,k,b=0,lo=0,F=[[620,.9],[1150,.75],[2500,.35]].map(function(f){var w=2*Math.PI*f[0]/sr,r=Math.exp(-Math.PI*260/sr);return {a1:2*r*Math.cos(w),a2:-r*r,g:f[1]*(1-r)*2.2,y1:0,y2:0}});
 for(i=0;i<n;i++){var w=Math.random()*2-1,o=0;for(k=0;k<3;k++){var f=F[k],y=w*f.g+f.a1*f.y1+f.a2*f.y2;f.y2=f.y1;f.y1=y;o+=y}d[i]=o*.5}
 for(k=0;k<26;k++){var f0=150+Math.random()*330,st=Math.random()*.35*sr,len=(.6+Math.random()*(sec-1))*sr,ph=0,vib=4+Math.random()*3,up=1.15+Math.random()*.35;
  for(i=0;i<len&&st+i<n;i++){var u=i/len,p=f0*(1+(up-1)*Math.sin(Math.min(1,u*2.2)*Math.PI/2))*(1+.02*Math.sin(2*Math.PI*vib*i/sr));ph+=p/sr;
   var s=Math.sin(2*Math.PI*ph)+.6*Math.sin(4*Math.PI*ph)+.45*Math.sin(6*Math.PI*ph)+.2*Math.sin(8*Math.PI*ph);d[Math.floor(st)+i]+=s*.022*Math.sin(Math.PI*Math.pow(u,.6))}}
 for(k=0;k<sec*55;k++){var c=Math.floor((.15+Math.random()*(sec-.25))*sr),g=.1+Math.random()*.22,q=0;for(i=0;i<sr*.018&&c+i<n;i++){var z=Math.random()*2-1;q=.45*q+.55*z;d[c+i]+=(z-q)*g*Math.exp(-i/(sr*.0035))}}
 var mx=0;for(i=0;i<n;i++){var t=i/n;d[i]*=Math.min(1,i/(sr*.12))*Math.pow(1-t,1.3)*(1+.15*Math.sin(2*Math.PI*1.7*i/sr));mx=Math.max(mx,Math.abs(d[i]))}
 for(i=0;i<n;i++)d[i]=d[i]/mx;
 return d}
function out(t){var g=ctx.createGain();g.connect(ctx.destination);live.push(g);return g}
function env(g,t,a,peak,len){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len)}
function buf(){if(!crowdBuf){var d=crowd(22050,4);crowdBuf=ctx.createBuffer(1,d.length,22050);crowdBuf.getChannelData(0).set(d)}return crowdBuf}
function cheer(t,sec,vol){
 var s=ctx.createBufferSource(),g=out();s.buffer=buf();s.playbackRate.value=.95+Math.random()*.12;g.gain.setValueAtTime(vol,t);
 if(sec<4){g.gain.setValueAtTime(vol,t+sec*.5);g.gain.linearRampToValueAtTime(.0001,t+sec)}
 s.connect(g);s.start(t);if(sec<4)s.stop(t+sec)}
/* publikljudet tar en stund att räkna fram: gör det vid matchstart, inte mitt i ett firande */
function warm(){if(!AC||crowdBuf)return;try{if(!ctx)ctx=new AC();ctx.resume();setTimeout(buf,500)}catch(e){}}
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
  stop();var t=ctx.currentTime+.02,h=t+.3;
  if(kind==="t20"||kind==="bull"){thud(h,.8);cheer(h,1.6,.4)}
  else if(kind==="max"){thud(h,.8);thud(h+.2,.85);thud(h+.4,.95);cheer(h+.4,3,.7)}
  else if(kind==="hi")cheer(t,1.6,.3);
  else if(kind==="leg"){thud(h,.8);note(h+.1,523,.2,.09);note(h+.25,784,.5,.09);cheer(h,3,.5)}
  else if(kind==="win"){thud(h,.9);thud(h+.2,.9);thud(h+.4,1);fanfare(h+.55,.1);cheer(h+.4,4,.8)}
 }catch(e){}}
root.DartSound={ok:!!AC,play:play,stop:stop,warm:warm,_crowd:crowd};
})(typeof self!=="undefined"?self:this);
