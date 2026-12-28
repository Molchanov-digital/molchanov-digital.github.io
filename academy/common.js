window.dataLayer=window.dataLayer||[];
const log=document.getElementById('log'),list=log.querySelector('ol');
function track(event,data){dataLayer.push({event,...data});const li=document.createElement('li');li.innerHTML='<code></code>';li.firstChild.textContent=event+(data?' '+JSON.stringify(data):'');list.append(li);list.scrollTop=9e9}
document.getElementById('showlog').onclick=()=>{log.hidden=!log.hidden};
document.getElementById('hidelog').onclick=()=>{log.hidden=true};
