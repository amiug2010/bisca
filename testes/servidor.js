// Imitação local do Realtime Database (protocolo do SDK) aplicando database.rules.json
const N='/home/claude/tools/node_modules/',{WebSocketServer}=require(N+'ws'),T=require(N+'targaryen'),fs=require('fs');
const regras=JSON.parse(fs.readFileSync(__dirname+'/../database.rules.json'));
let db={};const con=new Set();const seg=p=>p.split('/').filter(Boolean);
const get=(p,o=db)=>{for(const s of seg(p))o=o==null?null:o[s];return o??null};
const poda=o=>{if(o&&typeof o==='object'){for(const k in o){o[k]=poda(o[k]);if(o[k]==null)delete o[k]}return Object.keys(o).length?o:null}return o};
const poe=(base,p,v)=>{const s=seg(p),o={r:structuredClone(base)};let a=o,k='r';for(const x of s){if(a[k]==null||typeof a[k]!=='object')a[k]={};a=a[k];k=x}a[k]=v;return poda(o.r)||{}};
const tdb=(d,uid,pv)=>T.database({rules:regras.rules},d).as(uid?{uid,token:{firebase:{sign_in_provider:pv||'anonymous'}}}:null);exports.poe=(p,v)=>{db=poe(db,p,v)};
exports.neg=[];exports.get=get;
exports.iniciar=porta=>{const w=new WebSocketServer({port:porta});w.on('connection',c=>{c.q=[];c.od=[];con.add(c);
 const env=(b,r)=>c.readyState===1&&c.send(JSON.stringify({t:'d',d:r==null?{a:b.a,b:b.b}:{r,b}}));c.env=env;
 c.send(JSON.stringify({t:'c',d:{t:'h',d:{ts:Date.now(),v:'5',h:'localhost:'+porta,s:'x'+Math.random()}}}));
 let buf=null,falta=0;
 const hora=v=>v&&typeof v==='object'?(v['.sv']==='timestamp'?(exports.dif||0)+Date.now():Object.fromEntries(Object.entries(v).map(([k,x])=>[k,hora(x)]))):v;
 const escreve=(lista,adm)=>{const agora=Date.now(),cru=lista;lista=lista.map(([p,v])=>[p,hora(v)]);let nova=db;for(const[p,v]of lista)nova=poe(nova,p,v);
  if(!adm)for(const[p,v]of lista){const patch={};for(const[q,u]of cru)patch['/'+seg(q).join('/')]=u;let ok;try{const r=lista.length>1?tdb(db,c.uid,c.pv).update('/',patch,agora):tdb(db,c.uid,c.pv).write('/'+seg(p).join('/'),cru.find(x=>x[0]===p)[1],undefined,agora);ok=r.allowed;if(!ok&&process.env.V)console.log(r.info)}catch(e){console.log('regra',e.message);ok=false}
   if(!ok){exports.neg.push(p);return false}break}
  const velho=db;db=nova;for(const k of con)for(const p of k.q){const a=JSON.stringify(get(p,velho)),b=JSON.stringify(get(p));if(a!==b)k.env({a:'d',b:{p,d:get(p)}})}return true};
 c.on('message',m=>{m=m.toString();if(m==='0')return;if(falta){buf+=m;if(--falta)return;m=buf}else if(/^\d+$/.test(m)){falta=+m;buf='';return}
  const j=JSON.parse(m);if(j.t!=='d')return;const{r,a,b={}}=j.d,ok=d=>env({s:'ok',d:d??{}},r),nao=()=>env({s:'permission_denied',d:'Permission denied'},r),p=(b.p||'').replace(/^\//,'');
  const pode=()=>{const ok=tdb(db,c.uid,c.pv).read('/'+p).allowed;if(!ok)exports.neg.push('ler '+p);return ok};
  if(a==='auth'||a==='gauth'){try{const t=JSON.parse(Buffer.from(b.cred.split('.')[1],'base64url'));c.uid=t.user_id;c.pv=t.firebase&&t.firebase.sign_in_provider}catch{c.uid=null}return ok({auth:{}})}
  if(a==='q'){if(!pode())return nao();c.q.push(p);env({a:'d',b:{p,d:get(p)}});return ok()}
  if(a==='g'){if(!pode())return nao();return env({s:'ok',d:get(p)},r)}
  if(a==='n'){const i=c.q.indexOf(p);if(i>=0)c.q.splice(i,1);return ok()}
  if(a==='p')return escreve([[p,b.d]])?ok():nao();
  if(a==='m')return escreve(Object.entries(b.d).map(([k,v])=>[p+'/'+k,v]))?ok():nao();
  if(a==='om'){for(const k in b.d)c.od.push([p+'/'+k,b.d[k]]);return ok()} if(a==='o'){c.od.push([p,b.d]);return ok()} if(a==='oc'){c.od=c.od.filter(x=>!x[0].startsWith(p));return ok()} ok()});
 c.on('close',()=>{con.delete(c);for(const x of c.od)escreve([x],true)})});return w};
