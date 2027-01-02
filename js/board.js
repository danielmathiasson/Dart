/* Dart – tavlan, pilen och ikonerna. En enda ritning som startbilden, firandena och datorns kast delar.
   Koordinater: mitten i 100,100 och dubbelringens ytterkant på radien 92. Bullen är ritad större än på en riktig tavla. */
(function(root){
"use strict";
var N=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],R={bull:8,ring:18,t0:52,t1:58,d0:86,d1:92},FL=[["#F5B83D","#a86a06"],["#3fa0f0","#14508f"],["#ff5a60","#9c1d23"]],uid=0;uid=0;
function pt(r,a){a*=Math.PI/180;return (100+r*Math.sin(a)).toFixed(2)+","+(100-r*Math.cos(a)).toFixed(2)}
function wedge(r1,r2,a,c,k){return '<path'+(k?' class="'+k+'"':"")+' d="M'+pt(r2,a-9)+" A"+r2+","+r2+" 0 0 1 "+pt(r2,a+9)+" L"+pt(r1,a+9)+" A"+r1+","+r1+" 0 0 0 "+pt(r1,a-9)+'Z" fill="'+c+'"/>'}
/* hit={n,m} tänder fältet, num=true skriver ut siffrorna i ytterkanten */
function face(hit,num){
 var b=hit&&hit.n===25,rim=num?113:99,o='<circle cx="100" cy="100" r="'+rim+'" fill="#0b0f0d" stroke="#2a3b33"/>';
 N.forEach(function(n,i){var a=i*18,k=i%2===0,s=k?"#151a17":"#eadfc2",r=k?"#d83a3f":"#2fa56a",q=pt(102.5,a).split(",");
  o+=wedge(R.t1,R.d0,a,s)+wedge(R.d0,R.d1,a,r)+wedge(R.t0,R.t1,a,r)+wedge(R.ring,R.t0,a,s)+(num?'<text x="'+q[0]+'" y="'+(+q[1]+4)+'" text-anchor="middle">'+n+'</text>':"")});
 o+='<circle cx="100" cy="100" r="'+R.ring+'" fill="#2fa56a"'+(b&&hit.m<2?' class="hot"':"")+'/><circle cx="100" cy="100" r="'+R.bull+'" fill="#d83a3f"'+(b&&hit.m>1?' class="hot"':"")+'/>';
 if(hit&&!b&&hit.n)o+=wedge(hit.m===3?R.t0:hit.m===2?R.d0:R.t1,hit.m===3?R.t1:hit.m===2?R.d1:R.d0,N.indexOf(hit.n)*18,"#d83a3f","hot");
 return o}
/* Pilen i perspektiv, spetsen i 0,0. phi = riktning, tilt = hur mycket från sidan den syns. */
function dart(i,phi,tilt,scale){
 var c1=FL[i%3][0],c2=FL[i%3][1],al=tilt*Math.PI/180,ca=Math.cos(al),sa=Math.sin(al),ph=phi*Math.PI/180,cp=Math.cos(ph),sq=Math.sin(ph),D=320,u="d"+(++uid);
 function P(x,y,z){var y1=y*ca-z*sa,z1=y*sa+z*ca,x2=x*cp-y1*sq,y2=x*sq+y1*cp,s=1/(1-z1/D);return [x2*s,y2*s,z1,s]}
 var psi=Math.atan2(-cp,sq)*180/Math.PI;
 function E(z,r,f,st,sw){var p=P(0,0,z),q=r*p[3];return '<ellipse transform="translate('+p[0].toFixed(2)+','+p[1].toFixed(2)+') rotate('+psi.toFixed(1)+')" rx="'+(q*ca).toFixed(2)+'" ry="'+q.toFixed(2)+'" fill="'+f+'"'+(st?' stroke="'+st+'" stroke-width="'+sw+'"':"")+'/>'}
 function prof(z0,z1,rm,pw,rt,n){var o=[],k,v;for(k=0;k<=n;k++){v=k/n;o.push([rt+(rm-rt)*Math.pow(Math.sin(Math.PI*Math.pow(v,pw)),.85),z0+(z1-z0)*v])}o.push([rt,z1-1],[rt,z0+2]);return o}
 function poly(p3,f,x){return '<path d="'+p3.map(function(q,k){return (k?"L":"M")+q[0].toFixed(2)+","+q[1].toFixed(2)}).join("")+'Z" fill="'+f+'"'+(x||"")+'/>'}
 function fin(t,p){return p.map(function(q){return P(q[0]*Math.cos(t),q[0]*Math.sin(t),q[1])})}
 var FIN=prof(33,57,11,.72,.9,14),INN=prof(36,51,5,.78,1.3,10),ba="",sh="",z,r,fh="",fs="";
 for(z=0;z<=29;z+=.8){r=z<7?.25+z/7*2:2.2-(z-7)*.01;ba+=E(z,r,"url(#"+u+"m)",z>8&&Math.round(z/.8)%2?"#0b0f10":null,.4);sh+=E(z,r,"#000")}
 ba+=E(29.4,2.3,"url(#"+u+"m)","#0b0f10",.5);for(z=30;z<=37;z+=.9)ba+=E(z,1.05,"url(#"+u+"s)");ba+=E(36.4,1.5,"#14181a");
 [45,135,225,315].map(function(d){var t=d*Math.PI/180,q=fin(t,FIN),nx=-Math.sin(t),ny=Math.cos(t),y1=ny*ca;return {t:t,q:q,zm:q.reduce(function(a,p){return a+p[2]},0)/q.length,l:Math.abs((nx*cp-y1*sq)*-.5+(nx*sq+y1*cp)*-.6+ny*sa*.62)}}).sort(function(a,b){return a.zm-b.zm}).forEach(function(f){
  fh+=poly(f.q,c1,' stroke="#000" stroke-opacity=".55" stroke-width=".45" stroke-linejoin="round"')+poly(f.q,"#000",' opacity="'+Math.max(0,.36-f.l*.5).toFixed(2)+'"')+poly(fin(f.t,INN),"#fff",' opacity=".75"');fs+=poly(f.q,"#000")});
 return '<defs><radialGradient id="'+u+'m" cx=".33" cy=".3" r=".85"><stop offset="0" stop-color="#f3f7f7"/><stop offset=".45" stop-color="#8c989b"/><stop offset="1" stop-color="#1f2527"/></radialGradient><radialGradient id="'+u+'s" cx=".33" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></radialGradient></defs><g transform="scale('+scale+')"><g transform="translate(2.4,3.2)" opacity=".3">'+sh+fs+'</g>'+ba+fh+'</g>'}
/* en pil på plats (x,y); dl = fördröjning i sekunder. still = redan i tavlan, ingen inflygning */
function put(x,y,i,o){o=o||{};return '<svg x="'+x+'" y="'+y+'" width="1" height="1" overflow="visible" style="--dl:'+(o.dl||0)+'s">'+(o.still?"":'<circle class="imp" r="3" fill="none" stroke="'+(o.last?"#F5B83D":"#fff")+'"/>')+'<g class="'+(o.still?"":"drt")+'">'+dart(i,o.phi===undefined?[138,205,95][i%3]:o.phi,o.tilt||9,o.s||1.5)+'</g></svg>'}
function wrap(vb,inner,label){return '<svg class="tv" viewBox="'+vb+'"'+(label?' role="img" aria-label="'+label+'"':' aria-hidden="true"')+'>'+inner+'</svg>'}
/* var på tavlan ett fält sitter */
function spot(h){if(h.n===25)return h.m>1?[100,100]:[100,87];var r=h.m===3?55:h.m===2?89:70,a=N.indexOf(h.n)*18*Math.PI/180;return [100+r*Math.sin(a),100-r*Math.cos(a)]}
/* hela tavlan där pilarna slår in: i fältet som träffades, eller utspridda om det inte är känt. Kameran går mot träffen. */
function scene(h,darts){
 var z=h&&h.n,c=z?spot(h):[100,100],P=!z?[[82,70],[128,92],[96,130]]:darts===3?[[c[0]-4.5,c[1]],[c[0]+5,c[1]+.6],[c[0]+.4,c[1]-1]]:[c],k=!z&&darts===1?[P[0]]:P;
 return '<div class="cam" style="transform-origin:'+((c[0]-0)/2).toFixed(1)+'% '+((c[1]-0)/2).toFixed(1)+'%"><svg class="tv" viewBox="0 0 200 200" aria-hidden="true"><g class="jolt">'+face(z?h:null)+'</g>'+k.map(function(p,i){return put(p[0].toFixed(1),p[1].toFixed(1),i,{dl:.1+i*.3,s:z&&darts===3?1.05:1.35,last:i===k.length-1})}).join("")+'</svg></div>'}
/* datorns kast i mm från mitten; radien räknas om så att pilen hamnar i rätt fält på den ritade tavlan */
var MM=[0,6.35,15.9,99,107,162,170,205],DR=[0,8,18,52,58,86,92,111];
function rad(r){for(var i=1;i<MM.length;i++)if(r<=MM[i])return DR[i-1]+(DR[i]-DR[i-1])*(r-MM[i-1])/(MM[i]-MM[i-1]);return 111}
function throwsAt(P,flying){return wrap("-14 -14 228 228",face(null,true)+P.map(function(p,i){var r=Math.sqrt(p.x*p.x+p.y*p.y)||1,k=rad(r)/r;return put((100+p.x*k).toFixed(1),(100+p.y*k).toFixed(1),i,{s:.95,still:!(flying&&i===P.length-1)})}).join(""),T("Board with {0} darts",P.length))}
/* tavlan med en pil i vart och ett av fälten, t.ex. ["T20","S19","D12"] */
function aims(L){var n={};return wrap("-14 -14 228 228",face(null,true)+L.map(function(l,i){var m=/^([SDT])(\d+)$/.exec(l),p=spot(m?{n:+m[2],m:"_SDT".indexOf(m[1])}:{n:25,m:l==="Bull"?2:1}),k=n[l]=(n[l]||0)+1;return put((p[0]+(k-1)*5).toFixed(1),(p[1]+(k-1)*1.5).toFixed(1),i,{s:1.7,still:true})}).join(""))}
var S='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">',ICON={
 back:S+'<path d="M15 5l-7 7 7 7"/></svg>',undo:S+'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',x:S+'<path d="M6 6l12 12M18 6L6 18"/></svg>',
 del:S+'<path d="M8 5h12v14H8l-6-7z"/><path d="M11 9.5l5 5M16 9.5l-5 5"/></svg>',calc:S+'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/></svg>',
 cam:S+'<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',cup:S+'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.2 5 3.5 5M17 6h3c0 3-1.2 5-3.5 5M12 14v4M8.5 20h7"/></svg>',next:S+'<path d="M9 5l7 7-7 7"/></svg>'};
/* cricketmarkeringar: 0–3 träffar */
function mark(m){return m?'<svg class="mk" viewBox="0 0 24 24" aria-label="'+(m>2?T("Closed"):T("{0} of 3",m))+'"><path d="M6.5 17.5l11-11'+(m>1?"M6.5 6.5l11 11":"")+'"/>'+(m>2?'<circle cx="12" cy="12" r="10"/>':"")+'</svg>':'<span class="mk0" aria-label="'+T("No hits")+'"></span>'}
var CUP='<svg viewBox="0 0 120 130"><defs><linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#b87408"/><stop offset=".3" stop-color="#ffe59a"/><stop offset=".6" stop-color="#F5B83D"/><stop offset="1" stop-color="#9a5d04"/></linearGradient></defs><path d="M30 20H12c-3 26 8 40 26 42M90 20h18c3 26-8 40-26 42" fill="none" stroke="url(#cg)" stroke-width="8" stroke-linecap="round"/><path d="M26 8h68c0 42-9 68-34 72C35 76 26 50 26 8Z" fill="url(#cg)" stroke="#5e3a02" stroke-width="2"/><path d="M54 78h12l3 20H51Z" fill="url(#cg)"/><rect x="36" y="98" width="48" height="10" rx="3" fill="url(#cg)"/><rect x="30" y="107" width="60" height="18" rx="4" fill="#17221D" stroke="#F5B83D" stroke-width="2"/><circle cx="60" cy="38" r="17" fill="#E5484D"/><circle cx="60" cy="38" r="12" fill="#F2F6F3"/><circle cx="60" cy="38" r="7" fill="#2FB36B"/><circle cx="60" cy="38" r="3" fill="#E5484D"/></svg>';
root.DartBoard={CUP:CUP,face:face,dart:dart,put:put,scene:scene,throwsAt:throwsAt,aims:aims,ICON:ICON,mark:mark};
})(self);
