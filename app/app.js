const $=id=>document.getElementById(id),v=$('v');
const load=(k,d)=>{try{return JSON.parse(localStorage[k])}catch{return d}},save=(k,x)=>localStorage[k]=JSON.stringify(x);
let songs=load('songs',[]),favs=load('favs',[]),lists=load('lists',{}),theme=load('theme',0),page=0,open='',queue=songs,now=null,shuffle=false,repeat=false;
const pages=[['⌂','الرئيسية'],['♫','المكتبة'],['☰','قوائم التشغيل'],['♥','المفضلة'],['⚙','الإعدادات'],['ⓘ','حول البرنامج']];
const themes=['البنفسجي العصري','الأزرق الكلاسيكي','الأبيض اللطيف','الذهبي الفاخر','الأخضر الهادئ','الأحمر الحماسي'],colors=['#c23cf5','#1683ff','#ff3d8b','#f2b640','#35c94a','#ee1c25'];
function el(tag,cls,text,fn){const e=document.createElement(tag);e.className=cls;e.textContent=text;if(fn)e.onclick=x=>{x.stopPropagation();fn()};return e}
function setTheme(t){theme=t;save('theme',t);document.body.dataset.t=t;$('art').src=`art/h${t}.png`;$('foot').src=`art/f${t}.png`}
function play(s,q){if(!s)return;now=s;if(q)queue=q;v.src=s.url;v.play().catch(()=>{});$('title').textContent=s.title;$('by').textContent=s.by;
  document.querySelector('header').classList.toggle('vid',/\.(mp4|webm|m4v|mov|mkv)$/i.test(s.url));updateMediaSession();render()}
function step(d){if(!queue.length)return;let i=queue.findIndex(s=>s.url==now?.url);
  i=shuffle?Math.floor(Math.random()*queue.length):(i+d+queue.length)%queue.length;play(queue[i])}

// Bluetooth/headphone media controls (Media Session API)
function setupHeadphoneControls(){
  if(!('mediaSession' in navigator)) return;
  const ms=navigator.mediaSession;
  const actions={
    play:()=>v.play().catch(()=>{}),
    pause:()=>v.pause(),
    nexttrack:()=>step(1),
    previoustrack:()=>step(-1),
    stop:()=>v.pause()
  };
  for(const [name,handler] of Object.entries(actions)){
    try{ms.setActionHandler(name,handler)}catch{}
  }
  try{ms.setPositionState({duration:Number.isFinite(v.duration)?v.duration:0,playbackRate:1,position:0})}catch{}
}
function updateMediaSession(){
  if(!('mediaSession' in navigator)) return;
  try{
    if(now) navigator.mediaSession.metadata=new MediaMetadata({
      title:now.title||'MIDO',
      artist:now.by||'',
      album:'MIDO',
      artwork:[]
    });
    navigator.mediaSession.playbackState=v.paused?'paused':'playing';
    if(Number.isFinite(v.duration)&&v.duration>0){
      navigator.mediaSession.setPositionState({
        duration:v.duration,
        playbackRate:v.playbackRate||1,
        position:Math.min(v.currentTime,v.duration)
      });
    }
  }catch{}
}
setupHeadphoneControls();
// Receive Bluetooth headphone controls from Windows
api.onMediaKey(action=>{
  if(action==='next'){
    step(1);
  }
  else if(action==='previous'){
    step(-1);
  }
  else if(action==='pause'){
    v.pause();
  }
  else if(action==='play-pause'){
    if(v.paused){
      v.play().catch(()=>{});
    }else{
      v.pause();
    }
  }
});
async function add(){for(const s of await api.pick())if(!songs.some(x=>x.url==s.url))songs.push(s);save('songs',songs);queue=songs;render()}
function rows(list){const b=$('body');if(!list.length)b.append(el('p','','لا توجد أغانٍ هنا بعد'));
  for(const s of list){const r=el('div','it'+(s.url==now?.url?' on':''),'',()=>play(s,list));
    r.append(el('span','','♫'),el('em','',s.title),el('button','',favs.includes(s.url)?'♥':'♡',()=>{favs=favs.includes(s.url)?favs.filter(u=>u!=s.url):[...favs,s.url];save('favs',favs);render()}));
    if(page==1)r.append(el('button','','✕',()=>{songs=songs.filter(x=>x!=s);queue=songs;save('songs',songs);render()}));
    if(page==2)r.append(el('button','','－',()=>{lists[open]=lists[open].filter(u=>u!=s.url);save('lists',lists);render()}));
    else if(open&&lists[open])r.append(el('button','','＋',()=>{if(!lists[open].includes(s.url))lists[open].push(s.url);save('lists',lists)}));
    b.append(r)}}
async function render(){
  [...$('nav').children].forEach((n,i)=>n.classList.toggle('on',i==page));
  const b=$('body');b.textContent='';$('head').textContent=page?pages[page][1]:'قائمة التشغيل';
  if(page==0)rows(songs);
  if(page==1){b.append(el('button','btn','＋ إضافة أغاني أو فيديوهات',add));rows(songs)}
  if(page==2){const n=el('input','','');n.placeholder='اسم قائمة جديدة';
    b.append(n,el('button','btn','إنشاء',()=>{const k=n.value.trim();if(k){lists[k]??=[];open=k;save('lists',lists);render()}}));
    for(const k in lists)b.append(el('button','btn',(k==open?'✓ ':'')+k,()=>{open=k;render()}));
    if(lists[open]){b.append(el('p','','للإضافة: افتح المكتبة واضغط ＋ بجانب الأغنية'),el('button','btn','حذف القائمة',()=>{delete lists[open];open='';save('lists',lists);render()}));rows(songs.filter(s=>lists[open].includes(s.url)))}}
  if(page==3)rows(songs.filter(s=>favs.includes(s.url)));
  if(page==4)themes.forEach((t,i)=>{const x=el('button','sw',(i==theme?'✓ ':'')+'الثيم '+t,()=>{setTheme(i);render()});x.style.borderColor=colors[i];b.append(x)});
  if(page==5){const ver=await api.version();if(page!=5)return;b.textContent='';b.append(el('p','','MIDO — الإصدار '+ver),el('button','btn','البحث عن تحديث',api.check),el('p','',status))}}
let status='';
api.onUpdate((t,ver)=>{status={loading:'جاري تنزيل الإصدار '+ver,ready:'التحديث جاهز',none:'أنت على أحدث إصدار',error:'تعذر البحث عن تحديث، تأكد من الإنترنت'}[t];
  if(t=='ready'){$('upd').hidden=false;$('upd').firstChild.textContent='تحديث جديد '+ver+' جاهز'}if(page==5)render()});
pages.forEach(([i,t],n)=>{const x=el('button','','',()=>{page=n;render()});x.dir='ltr';x.append(el('i','',i),el('span','',t));$('nav').append(x)});
document.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>api.win(x.dataset.w));
$('play').onclick=()=>!now?(songs.length?play(songs[0],songs):add()):v.paused?v.play():v.pause();
v.onplay=()=>{$('play').textContent='⏸︎';updateMediaSession()};v.onpause=()=>{$('play').textContent='▶︎';updateMediaSession()};v.ondblclick=()=>v.requestFullscreen();v.onclick=()=>$('play').click();
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);v.onended=()=>repeat?v.play():step(1);
document.querySelectorAll('.shuf').forEach(x=>x.onclick=()=>{shuffle=!shuffle;document.querySelectorAll('.shuf').forEach(y=>y.classList.toggle('on',shuffle))});
$('rep').onclick=()=>$('rep').classList.toggle('on',repeat=!repeat);
const time=s=>[s/60,s%60].map(n=>String(Math.floor(n||0)).padStart(2,'0')).join(':');
v.ontimeupdate=()=>{$('cur').textContent=time(v.currentTime);$('dur').textContent=time(v.duration);$('seek').value=v.currentTime/v.duration*1000||0;updateMediaSession()};
$('seek').oninput=e=>{if(v.duration)v.currentTime=e.target.value/1000*v.duration};
$('vol').value=v.volume*100;$('vol').oninput=e=>v.volume=e.target.value/100;
setTheme(theme);render();
