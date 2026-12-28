const LANGS=['en','de','ru'];let L=new URLSearchParams(location.search).get('l');try{L=L||localStorage.getItem('lang')}catch(e){}if(!LANGS.includes(L))L='en';document.documentElement.lang=L;
const t=(...a)=>a[LANGS.indexOf(L)],onLang=[];
function setLang(l){L=l;document.documentElement.lang=l;try{localStorage.setItem('lang',l)}catch(e){}const i=LANGS.indexOf(l);document.title=document.documentElement.dataset.t.split('|')[i];
for(const a of['alt','aria-label','placeholder','content'])document.querySelectorAll('[data-l-'+a+']').forEach(e=>e.setAttribute(a,e.getAttribute('data-l-'+a).split('|')[i]));
document.querySelectorAll('.lg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==l));onLang.forEach(f=>f())}
addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.lg button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));setLang(L)});
let hourNow=null;try{const s=localStorage.getItem('skure-h');if(s)hourNow=+s}catch(e){}
{const p=new URLSearchParams(location.search).get('h');if(p)hourNow=+p}
if(hourNow===null)try{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zagreb',hour:'numeric',minute:'numeric',hour12:false}).format(new Date).split(':');hourNow=+p[0]+Math.floor(p[1]/15)/4}catch(e){hourNow=10}
if(hourNow<6)hourNow=23;const onNight=[];let isNight=hourNow>=20.4;document.documentElement.classList.toggle('night',isNight);
function setHour(h){hourNow=h;try{localStorage.setItem('skure-h',h)}catch(e){}const n=h>=20.4;if(n!=isNight){isNight=n;document.documentElement.classList.toggle('night',n);onNight.forEach(f=>f())}}
