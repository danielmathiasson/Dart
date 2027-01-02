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
  for(const v of["stats","admin","settings","home"]){await act(p,v);await p.waitForTimeout(60);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"för bred: "+v)}});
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
 await step("ny version: ruta på startsidan, inte under match, och matcherna finns kvar",async()=>{
  const q=await open(await ctx());await act(q,"game","clock");await act(q,"delall");await act(q,"start-game");for(let i=0;i<21;i++)await act(q,"hit");await q.evaluate(()=>navigator.serviceWorker.ready);await q.waitForFunction(()=>!!navigator.serviceWorker.controller);await q.reload();await enter(q);
  a.equal(await q.locator('[data-a="update"]').count(),0);await act(q,"start-game");await act(q,"hit");S.ver="9.9.9";await q.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await q.waitForFunction(()=>UPD);
  a.ok(await q.isVisible('[data-a="hit"]'));await act(q,"menu");await q.waitForSelector('[data-a="resume"]');a.equal(await q.locator('[data-a="update"]').count(),0);
  await q.evaluate(()=>{G=null;save();setupView()});await q.waitForSelector('[data-a="update"]');await shot(q,"uppdatera");await act(q,"update");await q.waitForFunction(()=>typeof APPVER!=="undefined"&&APPVER==="9.9.9");await enter(q);a.equal((await hist(q)).length,1);a.equal(await q.locator('[data-a="update"]').count(),0);S.ver=null});
 await step("integritetssidan på rätt språk",async()=>{await act(p,"settings");await shot(p,"installningar");await p.click('a[href="privacy/#sv"]');await p.waitForSelector("[data-l=sv].on");a.ok(!(await p.isVisible("[data-l=en]")));await shot(p,"integritet")});
 a.deepEqual(errs,[]);console.log(n+" steg klara")}
 catch(e){console.error(e);if(errs.length)console.error("Fel på sidan:",errs);process.exitCode=1}
 await B.close();S.close();process.exit()})();
