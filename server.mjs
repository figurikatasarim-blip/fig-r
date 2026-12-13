import {createServer} from 'node:http';
import {randomUUID, timingSafeEqual} from 'node:crypto';
import {appendFileSync, readFileSync, createReadStream} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const key=process.env.MESHY_API_KEY;
const code=process.env.FIGURIKA_STUDIO_CODE;
const limit=Number(process.env.FIGURIKA_DAILY_LIMIT||5);
const configured=Boolean(key&&code&&code.length>=12&&Number.isSafeInteger(limit)&&limit>0);
const ledger=process.env.FIGURIKA_QUOTA_FILE||join(tmpdir(),'figurika-meshy-quota.log');
const api='https://api.meshy.ai/openapi/v2';
const assets={
  'index.html':'text/html; charset=utf-8','app.js':'text/javascript; charset=utf-8',
  'catalog.js':'text/javascript; charset=utf-8','showcase.js':'text/javascript; charset=utf-8',
  'print-upload.js':'text/javascript; charset=utf-8','content.js':'text/javascript; charset=utf-8','tiles-more.png':'image/png','style.css':'text/css; charset=utf-8',
  'logo.svg':'image/svg+xml','hero.png':'image/png','tiles.png':'image/png'
};
const jobs=new Map();
const maxBody=6*1024*1024;
const expiry=6*60*60*1000;
let starting=false;

function respond(res,status,data){
  res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});
  res.end(JSON.stringify(data));
}
function allowed(value){
  if(typeof value!=='string'||!code)return false;
  const input=Buffer.from(value),expected=Buffer.from(code);
  return input.length===expected.length&&timingSafeEqual(input,expected);
}
async function readBody(req){
  let size=0, chunks=[];
  for await(const chunk of req){
    size+=chunk.length;
    if(size>maxBody)throw new Error('Dosya çok büyük.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function imageOkay(value){
  if(typeof value!=='string')return false;
  const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!match)return false;
  const bytes=Buffer.from(match[2],'base64');
  if(bytes.length<32||bytes.length>4*1024*1024)return false;
  if(match[1]==='png')return bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
  if(match[1]==='jpeg')return bytes.subarray(0,3).toString('hex')==='ffd8ff';
  return bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
}
function reserve(){
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul'}).format(new Date());
  let lines='';
  try{lines=readFileSync(ledger,'utf8');}catch(error){if(error.code!=='ENOENT')throw error;}
  if(lines.split('\n').filter(line=>line===date).length>=limit)return false;
  appendFileSync(ledger,date+'\n',{mode:0o600});
  return true;
}
async function meshy(path,options={}){
  return fetch(api+path,{...options,redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(20000)});
}
function safeLink(value){
  try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
function cleanJobs(){
  const now=Date.now();
  for(const [id,job] of jobs)if(now-job.created>expiry)jobs.delete(id);
}
async function create(req,res){
  if(!configured)return respond(res,503,{error:'Meshy bağlantısı henüz etkinleştirilmedi.'});
  if(!allowed(req.headers['x-figurika-code']))return respond(res,403,{error:'Atölye erişim kodunu kontrol et.'});
  if(!req.headers['content-type']?.startsWith('application/json'))return respond(res,415,{error:'Geçersiz veri biçimi.'});
  let body;
  try{body=await readBody(req);}catch{return respond(res,400,{error:'Yükleme okunamadı. Görsel en fazla 4 MB olabilir.'});}
  const prompt=typeof body?.prompt==='string'?body.prompt.trim():'';
  const isImage=body?.kind==='image';
  if(isImage?!imageOkay(body.image):body?.kind!=='text'||!prompt||prompt.length>800){
    return respond(res,400,{error:'Bir JPG, PNG veya WebP görseli ya da en fazla 800 karakterlik bir tarif gir.'});
  }
  cleanJobs();
  if(starting||[...jobs.values()].filter(job=>!job.done).length>=2)return respond(res,429,{error:'Atölye şu anda model üretiyor. Biraz sonra tekrar dene.'});
  if(!reserve())return respond(res,429,{error:'Bugünkü model üretim kotası doldu.'});
  const payload={ai_model:'meshy-7.5',should_texture:false,target_formats:['glb','stl']};
  if(isImage)payload.image_url=body.image;
  else payload.prompt=prompt;
  starting=true;
  try{
    const response=await meshy(isImage?'/image-to-3d':'/text-to-3d',{method:'POST',body:JSON.stringify(payload)});
    if(!response.ok)return respond(res,502,{error:'Meshy isteği kabul etmedi. Abonelik, kredi veya görseli kontrol et.'});
    const task=await response.json();
    if(typeof task.id!=='string')throw new Error('Invalid task');
    const id=randomUUID();
    jobs.set(id,{taskId:task.id,created:Date.now(),next:0,done:false,state:{status:'PENDING',progress:0}});
    respond(res,202,{id});
  }finally{starting=false;}
}
async function status(id,res){
  cleanJobs();
  const job=jobs.get(id);
  if(!job)return respond(res,404,{error:'Bu model oturumu artık mevcut değil.'});
  if(job.done||Date.now()<job.next)return respond(res,200,job.state);
  job.next=Date.now()+4500;
  const response=await meshy('/tasks/'+encodeURIComponent(job.taskId));
  if(!response.ok)return respond(res,502,{error:'Model durumu alınamadı.'});
  const task=await response.json();
  const urls=task.output?.model_urls;
  job.done=['SUCCEEDED','FAILED','CANCELED','EXPIRED'].includes(task.status);
  job.state={status:task.status,progress:typeof task.progress==='number'?task.progress:0,
    glb:safeLink(urls?.glb),stl:safeLink(urls?.stl)};
  respond(res,200,job.state);
}
createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/api/studio'&&req.method==='POST')return await create(req,res);
    if(path==='/api/studio/config'&&req.method==='GET')return respond(res,200,{enabled:configured});
    const match=/^\/api\/studio\/([a-f0-9-]{36})$/.exec(path);
    if(match&&req.method==='GET')return await status(match[1],res);
    const name=path==='/'?'index.html':path.slice(1);
    if(!Object.hasOwn(assets,name)||req.method!=='GET')return respond(res,404,{error:'Sayfa bulunamadı.'});
    res.writeHead(200,{'content-type':assets[name],'x-content-type-options':'nosniff'});
    createReadStream(new URL(name,import.meta.url)).pipe(res);
  }catch{if(!res.headersSent)respond(res,502,{error:'Atölye şu anda yanıt veremiyor.'});else res.end();}
}).listen(Number(process.env.PORT||4173),process.env.FIGURIKA_HOST||'127.0.0.1',()=>console.log('Figürika sunucusu hazır.'));

