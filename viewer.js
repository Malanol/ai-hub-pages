(()=>{
'use strict';
const $=q=>document.querySelector(q),form=$('form'),frame=$('iframe'),status=$('[role=status]');
let key='',seen='',busy=false,timer,cache=new Map(),session=0;
const base='https://api.github.com/repos/Malanol/AI-Hub';
function exit(message=''){
 session++;key='';seen='';cache.clear();busy=false;clearInterval(timer);timer=null;
 frame.removeAttribute('srcdoc');$('section').hidden=true;$('main').hidden=false;
 $('input').value='';$('output').textContent=message;document.title='AI Hub · Вход';
 $('form button').disabled=$('#refresh').disabled=false;
}
async function request(path,id,raw=false){
 if(id!==session)throw Error('session');
 const res=await fetch(base+path,{headers:{Authorization:'Bearer '+key,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error(String(res.status));
 return raw?res.blob():res.json();
}
async function snapshot(sha,id){
 const tree=await request('/git/trees/'+sha+'?recursive=1',id);
 if(tree.truncated)throw Error('tree');
 const files=new Map(tree.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha])),fresh=new Map();
 async function get(p,pic=false){
  const hash=files.get(p);
  if(!hash)throw Error('data');
  let value=cache.get(p)?.hash===hash?cache.get(p).value:undefined;
  if(value===undefined){
   const b=await request('/contents/'+p.split('/').map(encodeURIComponent).join('/')+'?ref='+sha,id,true);
   if(pic)value=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(b)});
   else value=await b.text();
  }
  fresh.set(p,{hash,value});
  if(id===session&&!seen)$('output').textContent='Загружаю офис · прочитано файлов: '+fresh.size;return value;
 }
 const json=async p=>JSON.parse(await get(p));
 const staff={},docs={},db={},labels=await json('system/collections.json'),departments=await json('organization/departments.json');
 const registry=await json('agents/registry.json');
 for(const a of registry){
  a.instruction=await get('agents/'+a.id+'/instructions.md');
  a.memory=await json('agents/'+a.id+'/memory.json');
  if(a.portrait)a.photo=await get(a.portrait,true);
  staff[a.id]=a;
 }
 for(const k of Object.keys(labels)){
  db[k]=await json('databases/'+k+'.json');
  for(const record of db[k])if(/\.(md|txt|json|csv)$/i.test(record.path||''))record['материал']=await get(record.path);
 }
 for(const p of files.keys())if(/^(governance|orchestrator)\/[^/]+\.md$/.test(p))docs[p]=await get(p);
 const css=await get('dashboard/portraits.css'),template=await get('bootstrap/ai-hub/scripts/panel.html');
 if(!template.includes('/*DATA*/')||!template.includes('/*PORTRAITS*/'))throw Error('data');
 const payload=JSON.stringify({staff,docs,db,labels,departments,now:new Date().toISOString()}).replace(/</g,'\\u003c');
 const html=template.replace('/*PORTRAITS*/',()=>css).replace('/*DATA*/',()=>payload);
 return {html,fresh};
}
async function sync(){
 if(!key||busy)return;
 const id=session;
 busy=$('form button').disabled=$('#refresh').disabled=true;
 status.textContent=$('output').textContent='Проверяю main…';
 try{
  const {object:{sha}}=await request('/git/ref/heads/main',id);
  if(id!==session)return;
  if(sha!==seen){
   status.textContent=$('output').textContent='Загружаю офис · '+sha.slice(0,7);
   const {html,fresh}=await snapshot(sha,id);
   if(id!==session)return;
   cache=fresh;seen=sha;frame.srcdoc=html;
  }
  $('main').hidden=true;$('section').hidden=false;document.title='AI Hub · Офис';
  status.textContent='main · '+seen.slice(0,7)+' · проверено '+new Date().toLocaleTimeString('ru');
  if(!timer)timer=setInterval(()=>{if(!document.hidden)sync()},60000);
 }catch(e){
  if(id!==session)return;
  const auth=['401','404'].includes(e.message);
  const msg=auth?'Проверьте срок действия токена и доступ к AI-Hub.':e.message==='403'?'GitHub отказал в доступе. Проверьте Contents: Read-only и лимит API.':'Не удалось обновить панель. Проверьте сеть и данные в main.';
  if(!seen||auth||e.message==='403')exit(msg);
  else status.textContent='Старая версия '+seen.slice(0,7)+' · '+msg;
 }finally{if(session===id)busy=$('form button').disabled=$('#refresh').disabled=false}
}
form.onsubmit=e=>{e.preventDefault();key=$('input').value.trim();$('input').value='';if(!key.startsWith('github_pat_'))return exit('Нужен fine-grained токен только для чтения.');sync()};
$('#logout').onclick=()=>exit();$('#refresh').onclick=sync;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('pagehide',()=>exit());
})();