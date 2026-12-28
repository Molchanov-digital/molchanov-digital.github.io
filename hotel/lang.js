const LANGS=['en','de','ru'];let L=new URLSearchParams(location.search).get('l');try{L=L||localStorage.getItem('lang')}catch(e){}if(!LANGS.includes(L))L='en';document.documentElement.lang=L;
const t=(...a)=>a[LANGS.indexOf(L)],onLang=[];
function setLang(l){L=l;document.documentElement.lang=l;try{localStorage.setItem('lang',l)}catch(e){}const i=LANGS.indexOf(l);document.title=document.documentElement.dataset.t.split('|')[i];
for(const a of['alt','aria-label','placeholder','content'])document.querySelectorAll('[data-l-'+a+']').forEach(e=>e.setAttribute(a,e.getAttribute('data-l-'+a).split('|')[i]));
document.querySelectorAll('.lg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==l));onLang.forEach(f=>f())}
addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.lg button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));setLang(L)});
