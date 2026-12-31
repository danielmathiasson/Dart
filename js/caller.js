/* DartPocket – utroparen: 16 färdiga rop på engelska (tv/rost/1–16.mp3) för de stora ögonblicken. Delas av mobilen och TV-sidan. */
(function(root){
"use strict";
var last={},on=false,S=root.DartSound;
/* r = adressen till mappen med ropen */
function load(r){if(on)return;on=true;for(var i=1;i<=16;i++)S.load("r"+i,r+i+".mp3?v=2")}
function one(k,L){var i=Math.floor(Math.random()*L.length);if(L.length>1&&L[i]===last[k])i=(i+1)%L.length;last[k]=L[i];return [L[i]]}
/* vilka rop, och hur länge de väntar så att pilen hinner slå in först */
function pick(k,n,fin){
 var C={test:[[1],0],max:[[1],1.15],t20:[one("t20",[2,3]),.75],t20x2:[[4],.75],bull:[one("bull",[5,6]),.75],bust:[[11],.5],zero:[[12],.1],leg:[[13],.8],set:[[14],.8],win:[fin?[15,16]:[15],1.3],hi:[n===100?[7]:n===140?[8]:one("hi",[9,10]),.5]};
 return C.hasOwnProperty(k)?C[k]:null}
function call(k,n,fin){var c=pick(k,n,fin);if(!c)return 0;return S.clips(c[0].map(function(i){return "r"+i}),c[1],1)}
/* provlyssning: ropet kan behöva hämtas först */
function test(){var n=0;(function go(){if(!call("test")&&n++<20)setTimeout(go,200)})()}
root.DartCaller={load:load,call:call,test:test};
})(self);
