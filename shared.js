'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const put = (selector, value) => $(selector).textContent = value;
const icons = {
  layers:'<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  bot:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3H9M1 12v3m21-3v3M9 12v3m6-3v3"/>',
  nodes:'<rect x="9" y="2" width="6" height="6" rx="1.5"/><rect x="2" y="16" width="6" height="6" rx="1.5"/><rect x="16" y="16" width="6" height="6" rx="1.5"/><path d="M12 8v4M5 16v-4h14v4"/>',
  pulse:'<path d="M1 12h5l4-9 4 18 4-9h5"/>',
  palm:'<path d="M3 22h18M8 22c3-3 5-8 5-14M13 8Q9 2 3 6l10 2Q10 8 6 14q4-1 7-6Zm0 0q6-8 10 0h-10q6 0 7 6-6-3-7-6Zm0 0Q10 3 14 1l1 4M2 17h4m10 0h6" />'
};
all('[data-icon]').forEach(el=>{
  const name=el.dataset.icon, size=name==='palm'?45:20;
  el.innerHTML='<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(size>20?1.45:1.8)+'" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
});

const mode=$('#mode');
const mosaic=$('.mosaic');
const colors=['#35ffd2','#ff46ca','#b981ff','#448dff','#26edff','#ff76bd'];
for(let i=0;i<60;i++){
  const cell=document.createElement('b');
  const x=i%15, y=Math.floor(i/15);
  cell.style.setProperty('--tile',colors[(x*3+y*2+Math.floor(x/2)+y*x)%6]);
  const delay = x * 14 + Math.abs(2 - y) * 32;
  cell.style.setProperty('--beat', delay + 'ms');
  cell.style.setProperty('--alpha', (x<2||x>12?0.83:0.39)+(i*17%5)*.04);
  mosaic.append(cell);
}
const links=all('a[href]').filter(a=>!a.getAttribute('href').startsWith('#')&&a.origin===location.origin);
function applyMode(enabled){
  document.documentElement.classList.toggle('zone',enabled);
  mode.setAttribute('aria-checked',enabled);
  $('.machine')?.setAttribute('aria-label',enabled?'Switch to classic mode':'Switch to Don Zone mode');
  $('meta[name=theme-color]').content=enabled?'#000000':'#ffffff';
  links.forEach(a=>{
    const url=new URL(a.href);
    if(enabled)url.searchParams.set('mode','don-zone');else url.searchParams.delete('mode');
    if(location.protocol!=='file:')url.pathname=url.pathname.replace(/index[.]html$/,'');
    a.href=url.href;
  });
}
applyMode(document.documentElement.classList.contains('zone'));
let timer;
function toggleMode(){
  const enabled=!document.documentElement.classList.contains('zone');
  applyMode(enabled);
  mode.classList.add('lit');
  clearTimeout(timer);
  timer=setTimeout(()=>mode.classList.remove('lit'),850);
  const url=new URL(location.href);
  if(enabled)url.searchParams.set('mode','don-zone');else url.searchParams.delete('mode');
  try{history.replaceState(null,'',url)}catch{}
}
mode.onclick=toggleMode;
if($('.machine'))$('.machine').onclick=toggleMode;
window.addEventListener('pageshow',event=>{if(event.persisted)applyMode(new URL(location.href).searchParams.get('mode')==='don-zone')});
// Article cover illustrations
const svg=(defs,body)=>'<svg viewBox="0 0 550 250" preserveAspectRatio="xMidYMid slice"><defs>'+defs+'</defs>'+body+'</svg>';
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
if($('.branching'))$('.branching').innerHTML=svg('<linearGradient id="sky" x1="0" y1="1" x2=".9" y2=".2"><stop stop-color="#042b9c"/><stop offset="1" stop-color="#0a79ff"/></linearGradient>',
  '<rect width="550" height="250" fill="url(#sky)"/>'+series(35,i=>'<path d="M-10 '+(83+i*3.9)+' C 268 '+(83+i*3.9)+' 235 '+(i<14?(-44+i*8):(115+(i-14)*5.8))+' 568 '+(i<14?(-44+i*8):(115+(i-14)*5.8))+'" stroke="'+(i<14?'#84f6ff':'#ccdeff')+'" stroke-width="2.1" fill="none"/>'));
if($('.peaks'))$('.peaks').innerHTML=svg('<linearGradient id="plum" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#160745"/><stop offset="1" stop-color="#7336d8"/></linearGradient><linearGradient id="bars" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffc2ff"/><stop offset="1" stop-color="#9a5dff"/></linearGradient>',
  '<rect width="550" height="250" fill="url(#plum)"/>'+series(64,i=>{
    const h=56+14*Math.sin(i*.42)+19*Math.cos(i*.22)+15*Math.sin(i*2.5)+152*Math.exp(-Math.pow((i-40)/4,2))+48*Math.exp(-Math.pow((i-14)/5,2));
    return '<rect x="'+(i*9-5)+'" y="'+(250-h)+'" width="6.5" height="'+(h+5)+'" rx="3.25" fill="'+(i===40?'white':'url(#bars)')+'"/>';
  }));
