(()=>{const media=document.getElementById('v');
const db=new Promise(r=>{const q=indexedDB.open('mido',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result)});
const store=async(mode,fn)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>ok(q.result);t.onabort=()=>no(t.error)})};
let last,apk,cb=()=>{};
Object.defineProperty(media,'src',{set(u){last=u;store('readonly',s=>s.get(u)).then(b=>{if(!b||last!=u)return;URL.revokeObjectURL(media.getAttribute('src'));media.setAttribute('src',URL.createObjectURL(b));media.play()})}});
const saved=()=>JSON.parse(localStorage.songs||'[]');
store('readonly',s=>s.getAllKeys()).then(keys=>{const used=saved().map(s=>s.url);keys.filter(k=>!used.includes(k)).forEach(k=>store('readwrite',s=>s.delete(k)))});
const pick=()=>new Promise(done=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='audio/*,video/*';
  i.onchange=async()=>{const out=[];for(const f of i.files){const title=f.name.replace(/\.[^.]+$/,'');if(saved().some(s=>s.title==title))continue;
    const url='db:'+Date.now()+Math.random()+(f.type.startsWith('video')?'.mp4':'.mp3');
    try{await store('readwrite',s=>s.put(f,url));out.push({url,title,by:'MIDO'})}catch{alert('مساحة التخزين لا تكفي: '+title)}}done(out)};i.click()});
const num=v=>v.replace('v','').split('.').reduce((a,n)=>a*100+ +n,0);
async function check(){try{const r=await(await fetch('https://api.github.com/repos/mohamedtdm5-sketch/MEDOO/releases/latest')).json();
  const a=r.assets.find(x=>x.name.endsWith('.apk'));
  if(a&&num(r.tag_name)>num(MIDO_VERSION)){apk=a.browser_download_url;cb('ready',r.tag_name.slice(1))}else cb('none')}catch{cb('error')}}
window.api={win(){},pick,check,version:async()=>MIDO_VERSION,install:()=>location.href=apk,onUpdate:f=>{cb=f;setTimeout(check,2000)}};
})();
