/* DartPocket – utgångskalkylator. Vägarna räknas ut av motorn (js/engine.js). */
var CO={v:"",k:3,dbl:true,from:"train"};
function outTxt(l){return l.join(" · ")}
function coBody(v,k,dbl){
 var n=+v,R=n?E.routes(n,k,dbl,4):[],h='<div class="cob">'+DartBoard.aims(R.length?R[0]:[])+'</div><div class="cor"><div class="cot"><b>'+(v||"0")+'</b><span>'+T("left")+'</span></div>';
 if(R.length)h+='<strong>'+outTxt(R[0])+'</strong>'+(R.length>1?'<small>'+T("Other ways")+'</small>'+R.slice(1).map(function(l){return '<span>'+outTxt(l)+'</span>'}).join(""):"");
 else h+='<p class="sub">'+(n?T("No checkout on {0} with this many darts.",n):T("Enter what you have left."))+'</p>';
 return h+'</div>'}
/* under match: samma vägar för poängen och pilarna som är kvar just nu, utan att lämna matchen */
function coWays(){
 if(!G||G.over||G.type!=="x01"||isBot(G.cur))return;
 var k=3-G.tn.length;
 ov.hidden=false;ov.innerHTML='<div class="box cobx" role="dialog" aria-modal="true" aria-label="'+T("Checkout")+'"><div class="co2">'+coBody(String(G.p[G.cur].rem-E.turnSum(G)),k,G.dbl)+'</div><p>'+(k===1?T("1 dart"):T("{0} darts",k))+' · '+T(G.dbl?"double out":"straight out")+'</p><button class="btn sec" data-a="cclose">'+T("Close")+'</button></div>'}
function checkoutView(){
 if(PLAY)leave();nav(CO.from);
 var h=top2(CO.from,T("Checkout calculator"))+'<div class="co2" id="co2" aria-live="polite">'+coBody(CO.v,CO.k,CO.dbl)+'</div>';
 h+=segs("codbl",CO.dbl?"1":"0",[["1",T("Double out")],["0",T("Straight out")]])+segs("cok",String(CO.k),[["3",T("{0} darts",3)],["2",T("{0} darts",2)],["1",T("1 dart")]]);
 h+='<div class="kp">'+[1,2,3,4,5,6,7,8,9].map(function(n){return '<button data-a="con" data-v="'+n+'">'+n+'</button>'}).join("")+'<button class="fn" data-a="coc">'+T("Clear")+'</button><button data-a="con" data-v="0">0</button><button class="fn" data-a="cob" aria-label="'+T("Delete")+'">'+DartBoard.ICON.del+'</button></div>';
 app.innerHTML=h}
Object.assign(PACT,{
 coways:coWays,
 cocalc:function(){CO.from="train";checkoutView();scrollTo(0,0)},
 /* en fjärde siffra, eller ett tal över 180, börjar om med den siffran */
 con:function(v){var n=String(+(CO.v+v));CO.v=+n>180?String(+v||""):n==="0"?"":n;checkoutView()},
 coc:function(){CO.v="";checkoutView()},cob:function(){CO.v=CO.v.slice(0,-1);checkoutView()},
 codbl:function(v){CO.dbl=v==="1";checkoutView()},cok:function(v){CO.k=+v;checkoutView()}});
