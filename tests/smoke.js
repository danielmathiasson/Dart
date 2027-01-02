// Röktest: spelar igenom appen i en riktig webbläsare. Kör: npm ci && npx playwright install chromium && npm run smoke
// Med BILDER=mapp sparas skärmbilder.
const a=require("node:assert/strict"),path=require("path"),{chromium}=require("playwright"),server=require("./server.js"),E=require("../js/engine.js");
(async()=>{
 const S=await server(path.join(__dirname,"..")),B=await chromium.launch({args:["--no-sandbox"],executablePath:process.env.CHROME||undefined}),errs=[];let n=0;
 const shot=(p,f)=>process.env.BILDER?p.waitForTimeout(900).then(()=>p.screenshot({path:path.join(process.env.BILDER,f+".png")})):0;
 async function ctx(seed){const c=await B.newContext({viewport:{width:390,height:844},locale:"sv-SE",hasTouch:true});if(seed)await c.addInitScript(d=>{if(location.pathname==="/"&&!localStorage.getItem("seed")){localStorage.setItem("seed","1");for(const k in d)localStorage.setItem(k,d[k])}},seed);return c}
 async function open(c,u){const p=await c.newPage();p.on("pageerror",e=>errs.push(String(e)));await p.goto(S.url+(u||"/"));if(!u)await enter(p);return p}
 async function enter(p){await p.click("#splash");await p.waitForSelector("#splash",{state:"detached"});await p.waitForSelector("#nav button")}
 const act=(p,k,v)=>p.click(`[data-a="${k}"]`+(v===undefined?"":`[data-v="${v}"]`));
 const total=async(p,t)=>{await p.evaluate(()=>{const f=document.getElementById("fx");if(f)f.remove()});for(const d of String(t))await act(p,"k",d);await act(p,"x01ok")};
 const hist=p=>p.evaluate(()=>HIST),step=async(t,f)=>{await f();n++;console.log("ok – "+t)};
 try{
 const c=await ctx(),p=await open(c);
 await step("501 med hel omgång, ångra efter vinst och ny vinst",async()=>{
  await act(p,"sheet");await act(p,"start",501);await act(p,"sclose");await act(p,"start-game");
  for(const t of[180,0,180,45])await total(p,t);await shot(p,"match");await total(p,141);await p.waitForTimeout(100);
  a.equal((await hist(p)).length,1);await act(p,"skipwin");await p.click('#ov [data-a="undo"]');a.equal((await hist(p)).length,0);
  await total(p,141);const H=await hist(p);a.equal(H.length,1);a.equal(H[0].log,"180 0 180 45 141");a.ok(E.replay(H[0]))});
 await step("matchen finns kvar efter omladdning, i databasen och inte i kön",async()=>{await p.waitForFunction(()=>Object.keys(JSON.parse(localStorage.getItem("dart-v2")).pend).length===0);await p.reload();await enter(p);a.equal((await hist(p)).length,1)});
 await step("301 pil för pil med omladdning mitt i",async()=>{
  await act(p,"sheet");await act(p,"start",301);await act(p,"sclose");await act(p,"start-game");await act(p,"entry","dart");
  await act(p,"mult",3);await act(p,"dt",20);await p.reload();await enter(p);await act(p,"resume");
  for(let i=0;i<2;i++){await act(p,"mult",3);await act(p,"dt",20)}for(let i=0;i<3;i++)await act(p,"dt",0);
  await act(p,"mult",3);await act(p,"dt",20);await act(p,"mult",3);await act(p,"dt",20);await act(p,"dt",1);
  const H=await hist(p);a.equal(H.length,2);a.equal(H[1].log,"T20 T20 T20 M M M T20 T20 S1");a.ok(E.replay(H[1]))});
 await step("Cricket och Around the Clock",async()=>{
  await p.reload();await enter(p);await act(p,"game","cricket");await act(p,"delall");await act(p,"start-game");
  for(const x of[20,19,18,17,16,15]){await act(p,"mult",3);await act(p,"ct",x)}for(let i=0;i<3;i++)await act(p,"ct",25);
  a.equal((await hist(p)).length,3);await p.reload();await enter(p);await act(p,"game","clock");await act(p,"start-game");for(let i=0;i<21;i++)await act(p,"hit");
  const H=await hist(p);a.equal(H.length,4);a.ok(H.every(h=>E.replay(h)))});
 await step("datorn spelar och dess kast sparas",async()=>{
  await p.reload();await enter(p);await act(p,"game","x01");await p.evaluate(()=>{SETUP.bot=5;SETUP.names=[""];save();setupView()});await act(p,"start-game");
  await p.evaluate(()=>{while(!G.over){const h=DartBot.toss(G,G.bot[1]);DartBot.apply(G,h)}record();save()});const h=(await hist(p)).pop();a.ok(E.replay(h));await p.evaluate(()=>{G=null;save()})});
 await step("turnering, statistik, spelare och inställningar går att öppna",async()=>{
  await p.reload();await enter(p);await act(p,"cup");await act(p,"cnew");for(const x of["Ada","Bo","Cia","Dan"]){await p.fill("#cp",x);await p.press("#cp","Enter")}await act(p,"cstart");await p.waitForSelector(".mr");
  for(const v of["home","train","cup","home","stats","admin","settings","home"]){await act(p,v);await p.waitForTimeout(60);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"för bred: "+v)}});
 await step("offline: startar, spelar, sparar",async()=>{
  await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(async()=>(await caches.keys()).length>0);await p.reload();await c.setOffline(true);await p.reload();await enter(p);
  const k=(await hist(p)).length;await act(p,"game","clock");await act(p,"delall");await act(p,"start-game");for(let i=0;i<21;i++)await act(p,"hit");await p.waitForTimeout(150);await p.reload();await enter(p);a.equal((await hist(p)).length,k+1);await c.setOffline(false)});
 await step("rensa historiken",async()=>{await act(p,"settings");await act(p,"clearhist");await act(p,"clearyes");await p.waitForTimeout(150);await p.reload();await enter(p);a.equal((await hist(p)).length,0)});
 await step("uppgradering från 2.10 med 3 000 matcher och pågående match",async()=>{
  const g=E.create({type:"x01",start:501,names:["Ada","Bo"]});delete g.log;E.submitTotal(g,60);const H=Array.from({length:3000},(_,i)=>({id:"h"+i,t:1e12+i,type:"x01",start:501,dbl:true,names:["Ada","Bo"],win:i%2}));
  const q=await open(await ctx({"dart-v1":JSON.stringify({ver:2,setup:{game:"x01",start:501,names:["Ada","Bo"]},game:g,hist:H})}));
  a.equal((await hist(q)).length,3000);await act(q,"resume");await total(q,100);await q.reload();await enter(q);a.equal(await q.evaluate(()=>G.p[1].rem),401);a.equal((await hist(q)).length,3000);a.equal(await q.evaluate(()=>JSON.parse(localStorage.getItem("dart-v1")).hist.length),3000)});
 await step("utan IndexedDB fungerar allt som förut",async()=>{const d=await ctx();await d.addInitScript(()=>Object.defineProperty(window,"indexedDB",{get(){return null}}));const q=await open(d);await act(q,"game","clock");await act(q,"start-game");for(let i=0;i<39;i++){if(i%6<3)await act(q,"hit");else await act(q,"miss")}await q.reload();await enter(q);a.equal((await hist(q)).length,1)});
 await step("TV: kod, ställning, omladdning, utgången kod, ny anslutning",async()=>{
  const m=await open(await ctx());await act(m,"settings");await m.click('[data-a="tvon"]');await m.waitForFunction(()=>/^\d{3} \d{3}$/.test(document.getElementById("tvc").textContent));await shot(m,"tv-kod");
  const k=(await m.textContent("#tvc")).replace(" ",""),t=await B.newContext({viewport:{width:1920,height:1080},locale:"sv-SE"}),v=await open(t,"/tv/");
  const pin=async x=>{for(const d of x)await v.keyboard.press(d)};
  await pin(k==="111111"?"222222":"111111");await v.waitForSelector('[role="alert"]');await shot(v,"tv-fel-kod");a.equal(await v.evaluate(()=>document.querySelectorAll("#pin u").length),6);
  await pin(k);await v.waitForSelector("h1");await act(m,"home");await act(m,"game","x01");await act(m,"start-game");await total(m,60);await v.waitForFunction(()=>/241/.test(document.getElementById("s").textContent));await shot(v,"tv-match");
  a.deepEqual(Object.keys(S.db.rooms).map(x=>x.length),[24]);S.skew=11*6e4;await v.reload();await v.waitForFunction(()=>/241/.test(document.getElementById("s").textContent));
  const w=await open(t,"/tv/#"+k);await w.waitForSelector('[role="alert"]');S.skew=0;
  await act(m,"menu");await act(m,"settings");await act(m,"tvnew");await m.waitForFunction(o=>{const x=document.getElementById("tvc").textContent.replace(" ","");return /^\d{6}$/.test(x)&&x!==o},k);a.ok(!S.db.codes[k]);await v.waitForFunction(()=>!/241/.test(document.getElementById("s").textContent));
  await m.click('[data-a="tvon"]');await m.waitForTimeout(400);a.deepEqual(S.db.rooms,{});a.deepEqual(S.db.codes,{})});
 await step("spelarstatistik: perioder, omgångar och utgångar",async()=>{
  const DAY=864e5,now=Date.now();let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647,B=require("../js/bot.js"),H=[],P=[{id:"pada",n:"Ada",t:1},{id:"pbo",n:"Bo",t:1}];
  for(let i=0;i<26;i++){const G=E.create({type:"x01",start:501,dbl:i%4>0,names:["Ada","Bo"],legs:3,first:i%2}),b=[B.make(3),B.make(2)];while(!G.over)B.apply(G,B.toss(G,b[G.cur],R));H.push({id:"d"+i,t:now-(26-i)*2.3*DAY,type:"x01",start:501,dbl:G.dbl,names:G.names,pid:["pada","pbo"],win:G.win,fmt:G.fmt,legs:G.legs,sets:G.sets,st:G.st,first:G.first,log:G.log.join(" ")})}
  H.unshift({id:"gammal",t:now-300*DAY,type:"x01",start:501,dbl:true,names:["Ada","Bo"],pid:["pada","pbo"],win:0});
  const q=await open(await ctx({"dart-v1":JSON.stringify({ver:2,setup:{},hist:H}),"dart-players":JSON.stringify({ver:1,list:P})}));await act(q,"stats");await act(q,"player","pada");
  const first=()=>q.textContent(".tiles div b");a.equal(await first(),"27");await shot(q,"spelare-allt");await act(q,"pp","m");a.equal(await first(),"13");await act(q,"pp","w");a.equal(await first(),"3");await act(q,"gm","f");await shot(q,"spelare-vecka");a.equal(await q.locator(".dst div").count(),6);
  if(process.env.BILDER)await q.screenshot({path:path.join(process.env.BILDER,"spelare-hela.png"),fullPage:true});
  for(const v of["pp","gm"])for(const b of await q.locator('[data-a="'+v+'"]').all())await b.click();a.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await act(q,"vs","pbo");a.ok(/Första nio/.test(await q.textContent(".cmp")))});
 await step("utgångskalkylatorn",async()=>{
  const q=await open(await ctx());a.equal(await q.locator("[data-a=cocalc]").count(),0);await act(q,"train");await act(q,"cocalc");for(const d of"121")await act(q,"con",d);await q.waitForSelector(".cor strong");await shot(q,"kalkylator");a.equal(await q.locator(".cob svg svg").count(),3);
  await act(q,"coc");for(const d of"169")await act(q,"con",d);a.equal(await q.locator(".cor strong").count(),0);await act(q,"con","4");a.equal(await q.textContent(".cot b"),"4");await act(q,"cok","1");a.equal(await q.textContent(".cor strong"),"D2");await act(q,"codbl","0");a.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await act(q,"home");await shot(q,"start")});
 await step("andra vägar ut under match",async()=>{
  const q=await open(await ctx());await act(q,"sheet");await act(q,"start",301);await act(q,"sclose");await q.evaluate(()=>{SETUP.names=["Ada"];save()});await act(q,"start-game");a.equal(await q.locator(".cow").count(),0);
  await total(q,180);await shot(q,"match-utgang");await act(q,"coways");a.equal(await q.textContent(".cobx .cot b"),"121");a.ok(await q.locator(".cobx .cor>span").count()>0);await shot(q,"match-vagar");await act(q,"cclose");
  await act(q,"entry","dart");await act(q,"mult",3);await act(q,"dt",20);await act(q,"coways");a.equal(await q.textContent(".cobx .cot b"),"61");a.match(await q.textContent(".cobx p"),/^2 pilar/);await act(q,"cclose");
  a.equal(await q.evaluate(()=>G.tn.length),1);a.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await q.evaluate(()=>{G=null;save()})});
 await step("delningsbild",async()=>{
  const q=await open(await ctx());await act(q,"sheet");await act(q,"start",501);await act(q,"sclose");await act(q,"start-game");await q.evaluate(()=>{SETUP.names=["Ada","Bo"];SETUP.legs=3;save();newGame()});for(const t of[180,45,180,60,141,60,180,26,141,41,180])await total(q,t);await act(q,"skipwin");await shot(q,"vinst");await act(q,"share");await q.waitForSelector(".shi img");await shot(q,"dela");
  if(process.env.BILDER)require("fs").writeFileSync(path.join(process.env.BILDER,"delningsbild.png"),Buffer.from(await q.evaluate(()=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(",")[1]);f.readAsDataURL(SHB)})),"base64"));
  const[d]=await Promise.all([q.waitForEvent("download"),q.evaluate(()=>{navigator.canShare=undefined;document.querySelector("[data-a=sharego]").click()})]);a.equal(d.suggestedFilename(),"dartpocket.png");await act(q,"shareno");await q.click('#ov [data-a="rematch"]')});
 await step("TV: anslut med QR-koden",async()=>{
  const t=await B.newContext({viewport:{width:1920,height:1080},locale:"sv-SE"}),v=await open(t,"/tv/");await v.waitForSelector(".qr svg");await shot(v,"tv-start");a.ok(await v.evaluate(()=>document.querySelector(".mid").scrollHeight<=innerHeight));
  const c=await ctx(),jsQR=require("jsqr"),px=await v.evaluate(async()=>{const i=new Image();i.src="data:image/svg+xml,"+encodeURIComponent(document.querySelector(".qr svg").outerHTML.replace("<svg","<svg xmlns='http://www.w3.org/2000/svg' width='390' height='390'"));await i.decode();const k=document.createElement("canvas");k.width=k.height=390;const g=k.getContext("2d");g.drawImage(i,0,0);return[...g.getImageData(0,0,390,390).data]}),u=jsQR(new Uint8ClampedArray(px),390,390).data;
  a.match(u,/\/\?tv=[A-Za-z0-9]{24}$/);const m=await open(c,u.slice(S.url.length));await m.click("#splash");await m.waitForSelector("#splash",{state:"detached"});await shot(m,"tv-fraga");a.deepEqual(Object.keys(S.db.rooms||{}).length,0);a.ok(!m.url().includes("tv="));
  await act(m,"tvgo");await v.waitForSelector("h1");await act(m,"start-game");await total(m,60);await v.waitForFunction(()=>/241/.test(document.getElementById("s").textContent));
  await m.reload();await enter(m);await act(m,"settings");await m.click('[data-a="tvon"]');await m.waitForTimeout(400);a.deepEqual(S.db.rooms,{})});
 await step("TV: fastnar inte på gammal ställning",async()=>{
  const c=await ctx(),t=await B.newContext({viewport:{width:1920,height:1080},locale:"sv-SE"}),score=async(v,s)=>v.waitForFunction(s=>document.getElementById("s").innerText.includes(s),String(s),{timeout:8000});
  const play=(p,n)=>p.evaluate(n=>{SETUP.names=["Ada","Bo"];newGame();after(E.submitTotal(G,n))},n);
  const x=await open(c);await act(x,"settings");await x.click('[data-a="tvon"]');await x.waitForFunction(()=>/^\d{3} \d{3}$/.test(document.getElementById("tvc").textContent));const v=await open(t,"/tv/#"+(await x.textContent("#tvc")).replace(" ",""));await v.waitForSelector("h1");await play(x,60);await score(v,241);
  await v.mouse.move(50,50);await v.mouse.move(90,90);await v.click("#byt");await v.waitForSelector(".qr svg");await v.waitForTimeout(300);
  const id=S.subs.map(s=>s.k.split("/")[2]).filter(r=>!S.db.rooms[r]).pop(),y=await open(c,"/?tv="+id);await y.click("#splash");await y.waitForSelector("#splash",{state:"detached"});await act(y,"tvgo");await play(y,100);await score(v,201);
  await play(x,26);await score(v,275);a.deepEqual(Object.keys(S.db.rooms),[id]);
  await play(y,45);await score(v,256);await x.evaluate(()=>dispatchEvent(new Event("focus")));await score(v,275);
  await x.evaluate(()=>{SETUP.names=["Ada"];SETUP.game="clock";newGame();for(let i=0;i<21;i++)after(E.clockHit(G,true))});await score(v,"Ada");await v.waitForTimeout(300);await v.reload();await score(v,"Ada");a.equal(await v.locator("#chg").count(),0);
  S.db.rooms[id].t=Date.now()-11*6e4;await v.reload();await v.waitForSelector("#chg");
  await x.evaluate(()=>{SETUP.game="x01";SETUP.names=["Ada","Bo"];newGame();after(E.submitTotal(G,81))});await score(v,220);S.db.rooms[id].t=Date.now()-60*6e4;await v.reload();await score(v,220);S.db.rooms[id].t=Date.now()-130*6e4;await v.reload();await v.waitForSelector("#chg");
  await x.evaluate(()=>{TV.on=false;tvStore();tvClear(TV.room)});await x.waitForTimeout(400)});
 await step("träning: alla sju övningar, ångra, omladdning mitt i, rekord och säkerhetskopia",async()=>{
  const q=await open(await ctx()),inp=async L=>{for(const k of L)await act(q,"drin",k)},res=()=>q.textContent(".dne b"),wide=async()=>a.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await act(q,"train");await act(q,"drwho");await q.fill("#tn","Ada");await q.press("#tn","Enter");await shot(q,"traning-tom");await wide();
  await act(q,"drill","bob");await shot(q,"bob-start");await act(q,"drgo");await inp("12");await shot(q,"bob");await wide();a.ok(/37/.test(await q.textContent(".sv")));await act(q,"drundo");a.ok(/29/.test(await q.textContent(".sv")));
  await q.reload();await enter(q);await act(q,"train");await act(q,"drresume");a.ok(/29/.test(await q.textContent(".sv")));await inp("00000");a.ok(await q.isVisible(".dne"));a.equal(await res(),"0");
  await act(q,"drback");await inp("3".repeat(16));a.ok(await q.isVisible(".dne"));a.ok(+(await res())>100);
  for(const[d,L,v]of[["c121","1023010111","124"],["c170","34506","5,6"],["dbl","1".repeat(21),"33%"],["tre","210".repeat(6),"33%"],["d100","TSMD".repeat(25),"3000"],["bull","DSM".repeat(10),"750"]]){await act(q,"drill2");await act(q,"train");await act(q,"drill",d);await act(q,"drgo");await wide();await inp(L.slice(0,2));await shot(q,"pass-"+d);await inp(L.slice(2));a.equal(await res(),v,d);await wide()}
  await act(q,"drgo");await inp("D".repeat(30));a.ok(/rekord/.test(await q.textContent(".dne")));await shot(q,"rekord");await act(q,"drill2");await wide();await shot(q,"ovning");
  await act(q,"train");await act(q,"drill","dbl");for(let i=0;i<2;i++){await act(q,"drgo");await inp(i?"021302113021103120121":"120100311201020310213");await act(q,"drill2")}if(process.env.BILDER)await q.screenshot({path:path.join(process.env.BILDER,"dubblar.png"),fullPage:true});
  await q.reload();await enter(q);a.equal(await q.evaluate(()=>TRN.length),10);a.equal((await hist(q)).length,0);
  const file=await q.evaluate(()=>JSON.stringify({app:"dart",ver:2,t:1,hist:HIST,players:PLAYERS,cups:CUPS,train:TRN.concat({id:"skräp",d:"bob",L:"<b>",t:1})})),z=await open(await ctx());
  for(let i=0;i<2;i++){await z.evaluate(t=>importFile(new File([t],"x.json")),file);await z.waitForTimeout(150)}a.equal(await z.evaluate(()=>TRN.length),10);a.ok(await z.evaluate(()=>TRN.every(x=>x.pid===PLAYERS[0].id)));
  await act(z,"clearhist");await act(z,"clearyes");a.equal(await z.evaluate(()=>JSON.parse(localStorage.getItem("dart-train")).list.length),0)});
 await step("Ghost Mode: spöket följer det gamla legget, ångra, revansch, räknas inte i ranking",async()=>{
  const q=await open(await ctx());await q.evaluate(()=>{SETUP.names=["Ada","Bo"];SETUP.start=501;save();newGame()});for(const t of[100,45,180,60,121,45,60,81])await total(q,t);await total(q,40);await act(q,"outn",2);await q.waitForTimeout(100);await act(q,"skipwin");await q.click('#ov [data-a="menu"]');
  await act(q,"train");await act(q,"drghost");await shot(q,"ghost");await q.locator('[data-a="ghgo"]').first().click();a.deepEqual(await q.evaluate(()=>G.names),["Ada","Spöket"]);
  await total(q,60);await q.waitForSelector(".gho");if(process.env.BILDER)await q.screenshot({path:path.join(process.env.BILDER,"ghost-kastar.png")});await q.waitForFunction(()=>G.cur===0&&G.p[1].rem===401);await act(q,"undo");a.deepEqual(await q.evaluate(()=>[G.p[0].rem,G.p[1].rem,G.cur]),[501,501,0]);
  await total(q,60);await q.waitForFunction(()=>G.p[1].rem===401&&G.cur===0);await q.reload();await enter(q);await act(q,"resume");
  for(const r of[221,100,40]){await total(q,26);await q.waitForFunction(r=>G.p[1].rem===r&&G.cur===0,r,{timeout:6000})}await total(q,26);await q.waitForFunction(()=>G.over&&G.win===1,null,{timeout:6000});
  const H=await hist(q);a.equal(H.length,2);a.ok(E.replay(H[1]));a.deepEqual(H[1].pid[1],"bot:g");await act(q,"skipwin");await q.click('#ov [data-a="rematch"]');a.deepEqual(await q.evaluate(()=>[G.names[1],G.p[1].rem,G.cur]),["Spöket",501,0]);
  await act(q,"menu");await act(q,"stats");await act(q,"player",await q.evaluate(()=>PLAYERS[0].id));a.ok(/Spöket/.test(await q.textContent("#app")));a.equal(await q.evaluate(()=>{const s=ST.compute(HIST,PLAYERS)[PLAYERS[0].id];return s.p+"/"+s.all}),"1/2")});
 await step("ny version: ruta på startsidan, inte under match, och matcherna finns kvar",async()=>{
  const q=await open(await ctx());await act(q,"game","clock");await act(q,"delall");await act(q,"start-game");for(let i=0;i<21;i++)await act(q,"hit");await q.evaluate(()=>navigator.serviceWorker.ready);await q.waitForFunction(()=>!!navigator.serviceWorker.controller);await q.reload();await enter(q);
  a.equal(await q.locator('[data-a="update"]').count(),0);await act(q,"start-game");await act(q,"hit");S.ver="9.9.9";await q.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await q.waitForFunction(()=>UPD);
  a.ok(await q.isVisible('[data-a="hit"]'));await act(q,"menu");await q.waitForSelector('[data-a="resume"]');a.equal(await q.locator('[data-a="update"]').count(),0);
  await q.evaluate(()=>{G=null;save();setupView()});await q.waitForSelector('[data-a="update"]');await shot(q,"uppdatera");await act(q,"update");await q.waitForFunction(()=>typeof APPVER!=="undefined"&&APPVER==="9.9.9");await enter(q);a.equal((await hist(q)).length,1);a.equal(await q.locator('[data-a="update"]').count(),0);S.ver=null});
 await step("integritetssidan på rätt språk",async()=>{await act(p,"settings");await shot(p,"installningar");await p.click('a[href="privacy/#sv"]');await p.waitForSelector("[data-l=sv].on");a.ok(!(await p.isVisible("[data-l=en]")));await shot(p,"integritet")});
 a.deepEqual(errs,[]);console.log(n+" steg klara")}
 catch(e){console.error(e);if(errs.length)console.error("Fel på sidan:",errs);process.exitCode=1}
 await B.close();S.close();process.exit()})();
