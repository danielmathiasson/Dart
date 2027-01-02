/* DartPocket – delningsbild efter en match. Ritas i telefonen; inget skickas förrän användaren själv delar. Spelarnas bilder är aldrig med. */
var SHB=null;
function shareRows(m){
 var x=m.type==="x01",c=m.type==="cricket";
 return {head:x?[T("Average"),T("First nine"),T("Checkout"),"180"]:c?[T("Marks per turn")]:[T("Hits")],
  rows:m.names.map(function(_,i){var s=m.st[i],f=x?DartTurns.deep([m],ST.key(m,i)).f9:null;
   return {n:hName(m,i),w:i===m.win,v:x?[dec(E.avg(s)),dec(f),s.co||"–",s.n180]:c?[dec(s.d?s.mk/s.d*3:null)]:[clockHits(m,i)]}})}}
function clockHits(m,i){var g=m.log?E.replay(m):null;return g?Math.round(g.p[i].h/Math.max(1,g.st[i].d)*100)+"%":"–"}
function boardImg(){return new Promise(function(ok){var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 200 200">'+DartBoard.face()+'</svg>')})}
function shareDraw(m,im){
 var W=1080,c=document.createElement("canvas"),g=c.getContext("2d"),q=shareRows(m),n=q.rows.length,res=n===2?result(m):"",F='"Barlow Condensed","Arial Narrow",sans-serif',
  k=q.head.length,cw=k>1?150:260,rh=Math.max(64,Math.min(104,Math.floor(440/n))),y=res?890:790,z=Math.min(54,rh*.56),x0=70,xr=W-70,H=Math.max(1080,y+n*rh+140);c.width=W;c.height=H;
 function txt(s,x,y,z,col,al,w,max){g.font=(w||800)+" "+z+"px "+F;while(max&&z>20&&g.measureText(s).width>max){z-=2;g.font=(w||800)+" "+z+"px "+F}g.fillStyle=col;g.textAlign=al||"left";g.fillText(s,x,y)}
 function cut(s,z,max){g.font="800 "+z+"px "+F;if(g.measureText(s).width<=max)return s;while(s.length>1&&g.measureText(s+"…").width>max)s=s.slice(0,-1);return s+"…"}
 var b=g.createRadialGradient(W/2,160,0,W/2,160,1150);b.addColorStop(0,"#1F4A38");b.addColorStop(1,"#0E1512");g.fillStyle=b;g.fillRect(0,0,W,H);
 if(im){g.globalAlpha=.22;g.drawImage(im,W/2-360,-20,720,720);g.globalAlpha=1}
 g.font="800 64px "+F;var L=[["DA","#F2F6F3"],["R","#E5484D"],["T","#F2F6F3"],["POCKET","#F5B83D"]],x=(W-L.reduce(function(a,p){return a+g.measureText(p[0]).width},0))/2;
 L.forEach(function(p){txt(p[0],x,120,64,p[1]);x+=g.measureText(p[0]).width});
 txt(hName(m,m.win).toUpperCase(),W/2,390,170,"#F2F6F3","center",800,W-120);
 txt(T("Wins").toUpperCase(),W/2,475,66,"#E5484D","center");
 if(res)txt(res,W/2,650,170,"#F5B83D","center");
 txt(gLab(m)+" · "+dt(m.t,true),W/2,res?745:590,42,"#93A79C","center",700,W-120);
 q.head.forEach(function(t,j){txt(t,xr-20-cw*(k-1-j)-cw/2+10,y-18,30,"#93A79C","center",700,cw-8)});
 q.rows.forEach(function(r,i){var t=y+i*rh;g.fillStyle=r.w?"#1E3A2E":"#17221D";g.fillRect(x0,t,xr-x0,rh-8);if(r.w){g.fillStyle="#F5B83D";g.fillRect(x0,t,8,rh-8)}
  var by=t+(rh-8)/2+z*.35;txt(cut(r.n,z,xr-x0-cw*k-50),x0+30,by,z,r.w?"#F2F6F3":"#93A79C");
  r.v.forEach(function(v,j){txt(String(v),xr-20-cw*(k-1-j)-cw/2+10,by,z,r.w?"#F2F6F3":"#93A79C","center")})});
 txt("dartpocket.com",W/2,H-54,44,"#2FB36B","center",700);return c}
function shareView(){
 var m=G&&HIST.filter(function(h){return h.id===G.hid})[0];if(!m)return;SHB=null;
 ov.innerHTML='<div class="box shr"><div class="w" style="font-size:28px">'+T("Share result")+'</div><div class="shi"></div><button class="btn" data-a="sharego" disabled>'+T("Share picture")+'</button><button class="btn sec" data-a="shareno">'+T("Back")+'</button></div>';
 var fonts=document.fonts?Promise.all(["700 40px","800 40px"].map(function(f){return document.fonts.load(f+' "Barlow Condensed"')})).catch(function(){}):Promise.resolve();
 /* bilden görs klar i förväg: iPhone kräver att delningen startar direkt vid trycket */
 Promise.all([boardImg(),fonts]).then(function(r){shareDraw(m,r[0]).toBlob(function(b){var s=ov.querySelector(".shi");if(!b||!s)return;SHB=b;var im=new Image();im.alt=T("Picture of the result");im.src=URL.createObjectURL(b);s.appendChild(im);ov.querySelector("[data-a=sharego]").disabled=false},"image/png")})}
function shareGo(){
 if(!SHB)return;var b=SHB,name="dartpocket.png";
 function dl(){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)}
 try{var f=new File([b],name,{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(e){if(e.name!=="AbortError")dl()});return}}catch(e){}
 dl()}
Object.assign(PACT,{share:shareView,sharego:shareGo,shareno:function(){SHB=null;showWin()}});
