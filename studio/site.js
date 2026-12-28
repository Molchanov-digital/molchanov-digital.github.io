const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
addEventListener('scroll',()=>$('.top').classList.toggle('s',scrollY>innerHeight*.8),{passive:true});
$('#mb').onclick=()=>{$('#mb').setAttribute('aria-expanded',document.body.classList.toggle('open'))};$('#nav').onclick=()=>{document.body.classList.remove('open');$('#mb').setAttribute('aria-expanded',false)};
// drawing to building
const h=$('#hero'),r=$('#rng');let user=false;const set=v=>h.style.setProperty('--x',v+'%');
r.oninput=()=>{user=true;set(r.value)};
const END=innerWidth<820?46:38,t0=performance.now()+900;
if(matchMedia('(prefers-reduced-motion:reduce)').matches){r.value=END;set(END)}else(function f(n){if(user)return;const k=Math.min(1,Math.max(0,(n-t0)/2600)),e=k<.5?4*k*k*k:1-(2-2*k)**3/2,v=100-(100-END)*e;r.value=v;set(v);if(k<1)requestAnimationFrame(f)})(performance.now());
// plan, 1 m = 20 units
const R=[['Main bedroom',0,0,7,5,'Faces the hill. The first sun reaches the bed at about seven in June.'],['Bathroom and dressing',0,5,7,3,'Between the bedroom and the terrace, with its own door to the garden.'],['Living room',7,0,10,8,'Glass on both long sides, so you see through the house from the pool to the valley.'],['Kitchen and dining',17,0,6,8,'One long table for twelve. The cooking side is hidden from the sofa.'],['Guest bedroom',23,0,7,5,'Can be closed off with one door when nobody is staying.'],['Study',23,5,7,3,'North light and a window at desk height, looking into the olive tree.'],['Pool',7.5,11,9,11,'It cools the air before it reaches the living room. This is where the photograph was taken from.']];
const S=20,p=$('#plan');let s='';
R.forEach((a,i)=>{const[x,y,w,d]=a.slice(1,5).map(v=>v*S);s+=`<rect class="r" tabindex="0" role="button" aria-label="${a[0]}" data-i="${i}" x="${x}" y="${y}" width="${w}" height="${d}"/>`});
s+='<path class="w" d="M0 160V0H140M340 0H600V160H500M0 160H60M110 160H140M140 0V60M140 100V160M0 100H50M80 100H140M460 0V70M460 110V160M460 100H520M560 100H600"/><path class="t" d="M140 0H340M140 5H340M140 160H460M140 155H460M60 160H110M460 160H500M340 0V6M150 220H330V440H150zM156 226H324V434H156zM-20 176H620M-20 212H620"/><path class="t" d="M50 100a30 30 0 0 1 30-28M520 100a40 40 0 0 1 40-38M460 70a40 40 0 0 1 38 40"/><rect class="t" x="370" y="30" width="34" height="100"/><rect class="t" x="180" y="55" width="80" height="30"/><rect class="t" x="25" y="22" width="44" height="50"/><rect class="t" x="530" y="22" width="44" height="50"/>';
for(let i=0;i<14;i++){const a=i/14*6.283,q=34+(i*37%13);s+=`<path class="t" d="M520 300L${520+q*Math.cos(a)} ${300+q*Math.sin(a)}"/>`}
s+='<circle class="t" cx="520" cy="300" r="44"/><path class="t" d="M0 470H200M0 464V476M100 464V476M200 464V476"/><text x="212" y="475">10 m</text>';p.innerHTML=s;
const pick=i=>{$$('.r').forEach((e,j)=>{e.classList.toggle('on',i==j);e.setAttribute('aria-pressed',i==j)});const a=R[i];$('#room').innerHTML=`<b>${a[0]}</b><i>${a[3]*a[4]} m²</i><p>${a[5]}</p>`};
$$('.r').forEach(e=>{e.onclick=()=>pick(e.dataset.i);e.onkeydown=k=>{if(k.key=='Enter'||k.key==' '){k.preventDefault();pick(e.dataset.i)}}});pick(2);
// journal
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x==b));$$('details').forEach(d=>d.hidden=b.dataset.k&&d.dataset.k!=b.dataset.k)});
$('#f').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);$('#ok').textContent=`Thank you, ${d.get('n')}. We would write back about ${d.get('t')}${d.get('w')?' in '+d.get('w'):''}. This is a sample, so nothing was sent.`};
// editing demo
const K='kl-edit',E=$$('[data-e]'),orig=Object.fromEntries(E.map(e=>[e.dataset.e,e.textContent]));let sv={};try{sv=JSON.parse(localStorage[K]||'{}')}catch(e){}E.forEach(e=>{if(sv[e.dataset.e])e.textContent=sv[e.dataset.e]});
const ed=v=>{document.body.classList.toggle('edit',v);$('#bar').hidden=!v;E.forEach(e=>v?e.setAttribute('contenteditable','plaintext-only'):e.removeAttribute('contenteditable'))};
$('#ed').onclick=()=>{ed(true);$('#studio').scrollIntoView()};$('#cl').onclick=()=>ed(false);
$('#sv').onclick=()=>{localStorage[K]=JSON.stringify(Object.fromEntries(E.map(e=>[e.dataset.e,e.textContent])));$('#sv').textContent='Saved';setTimeout(()=>$('#sv').textContent='Save',1500)};
$('#un').onclick=()=>{localStorage.removeItem(K);E.forEach(e=>e.textContent=orig[e.dataset.e])};
