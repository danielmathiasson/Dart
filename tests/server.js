// Testserver: sajten plus en låtsasversion av Firebase som följer de riktiga reglerna i database.rules.json.
const http=require("http"),fs=require("fs"),path=require("path"),T=require("targaryen");
const MIME={html:"text/html; charset=utf-8",js:"text/javascript",json:"application/json",webmanifest:"application/manifest+json",png:"image/png",woff2:"font/woff2",mp3:"audio/mpeg"};
module.exports=function(root){
 const S={root,db:{},subs:[],skew:0,cfg:true},rules=JSON.parse(fs.readFileSync(path.join(__dirname,"../database.rules.json"),"utf8"));let uid=0;
 const at=p=>p.split("/").filter(Boolean).reduce((o,k)=>o&&o[k]!==undefined?o[k]:null,S.db);
 const srv=http.createServer((q,r)=>{
  const u=new URL(q.url,"http://x"),p=decodeURIComponent(u.pathname),json=(c,o)=>{r.writeHead(c,{"Content-Type":"application/json","Cache-Control":"no-store"});r.end(JSON.stringify(o))};
  if(p.startsWith("/id/")){const n="u"+ ++uid;return json(200,{idToken:n,localId:n,refreshToken:n,expiresIn:"3600"})}
  if(p==="/tok/token"){let b="";q.on("data",x=>b+=x).on("end",()=>{const n=new URLSearchParams(b).get("refresh_token");json(200,{id_token:n,user_id:n,refresh_token:n,expires_in:"3600"})});return}
  if(p.startsWith("/db/")){
   const k=p.slice(3).replace(/\.json$/,""),now=Date.now()+S.skew,a=u.searchParams.get("auth"),D=T.database(rules,S.db,now).as(a?{uid:a}:null),no=()=>json(401,{error:"Permission denied"});
   if(q.method==="GET"){if(!D.read(k,{now}).allowed)return no();if(!/event-stream/.test(q.headers.accept||""))return json(200,at(k));
    r.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-store"});const s={k,r};S.subs.push(s);q.on("close",()=>S.subs=S.subs.filter(x=>x!==s));r.write("event: put\ndata: "+JSON.stringify({path:"/",data:at(k)})+"\n\n");return}
   let b="";q.on("data",x=>b+=x).on("end",()=>{const v=q.method==="DELETE"?null:JSON.parse(b);if(v&&v.t)v.t=now;if(!D.write(k,v,{now}).allowed)return no();
    const[x,y]=k.split("/").filter(Boolean);S.db[x]=S.db[x]||{};if(v===null)delete S.db[x][y];else S.db[x][y]=v;S.subs.filter(s=>s.k===k).forEach(s=>s.r.write("event: put\ndata: "+JSON.stringify({path:"/",data:v})+"\n\n"));json(200,v)});return}
  let f=path.join(S.root,p);if(!f.startsWith(S.root))return json(403,{});if(p.endsWith("/"))f+="index.html";else if(fs.existsSync(f)&&fs.statSync(f).isDirectory()){r.writeHead(301,{Location:p+"/"});return r.end()}
  if(!fs.existsSync(f))return json(404,{});
  if(S.ver&&(p==="/sw.js"||p==="/js/app.js")){r.writeHead(200,{"Content-Type":"text/javascript","Cache-Control":"no-cache"});return r.end(fs.readFileSync(f,"utf8").replace(/(VER(?:SION)?=")[\d.]+"/,"$1"+S.ver+'"'))}
  r.writeHead(200,{"Content-Type":MIME[f.split(".").pop()]||"application/octet-stream","Cache-Control":"no-cache"});
  if(p==="/js/tvcfg.js"&&S.cfg){const o="http://localhost:"+srv.address().port;return r.end('window.DartTVCfg='+JSON.stringify({url:o+"/db",auth:o+"/id",tok:o+"/tok",key:"k",live:true}))}
  fs.createReadStream(f).pipe(r)});
 return new Promise(ok=>srv.listen(0,()=>ok(Object.assign(S,{url:"http://localhost:"+srv.address().port,close:()=>srv.close()}))))};
