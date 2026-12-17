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
  $('.machine')?.setAttribute('aria-label',enabled?'Switch to classic mode':'Switch to Dón Zone mode');
  $('meta[name=theme-color]').content=enabled?'#000000':'#ffffff';
  links.forEach(a=>{
    const url=new URL(a.href);
    if(enabled)url.searchParams.set('mode','don-zone');else{url.searchParams.delete('mode');if(location.pathname.includes('/blog'))url.searchParams.set('mode','classic')}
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
  if(enabled)url.searchParams.set('mode','don-zone');else{url.searchParams.delete('mode');if(location.pathname.includes('/blog'))url.searchParams.set('mode','classic')}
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

// Draw the motion on the glass. The product photos themselves stay still.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const animatedItems=new Map();
const inFrame='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const entry of entries){
    const item=animatedItems.get(entry.target);
    if(!item)continue;
    if(entry.isIntersecting){
      if(item.fresh&&!motionPreference.matches){item.start();item.fresh=false}
    }else item.stop?.();
  }
},{threshold:.16}) : null;
function onView(el,start,stop){
  animatedItems.set(el,{start,stop,fresh:true});
  if(inFrame)inFrame.observe(el);
  else if(!motionPreference.matches)start();
}
motionPreference.addEventListener('change',()=>{
  animatedItems.forEach(item=>item.stop?.());
});
function playOnce(el,className){
  if(motionPreference.matches)return;
  if(el.classList.contains(className)){
    el.classList.remove(className);
    void el.offsetWidth;
  }
  el.classList.add(className);
}
function installDisplay(container,beach=false){
  const uid=beach?'holiday':container.classList.contains('cover')?'coverDesk':'desk';
  const mount=document.createElement('span');
  mount.className='display-fx '+(beach?'holiday':'desk');
  mount.setAttribute('aria-hidden','true');
  const glass='M125 301 Q128 207 156 132 Q166 106 193 100 Q264 81 368 85 Q424 83 416 131 L392 307 Q388 342 356 342 Q250 348 155 335 Q125 332 125 301Z';
  const dragon=$('.brand .dragon').innerHTML;
  const shades=$('.brand .dragon[data-sprite]')
    ? "<g transform=\"translate(16 26) scale(.57)\"><path fill=\"#171321\" d=\"M-23-19h35v2H5v7H3v2H-5v-2h-2v-5h-4v5h-2v1h-7v-2h-2v-6h-1Z\"/><path fill=\"#fc91ce\" d=\"M-22 -19h31v1h-31z\"/><path fill=\"#a9f9ff\" d=\"M-18 -16h3v1h-3z\"/><path fill=\"#a9f9ff\" d=\"M-19 -15h2v1h-2z\"/><path fill=\"#a9f9ff\" d=\"M-3 -16h4v1h-4z\"/><path fill=\"#a9f9ff\" d=\"M-4 -15h3v1h-3z\"/></g>"
    : '<path fill="#0a1028" d="M4 12h24v2h-1v3h-1v1h-8v-1h-1v-3h-2v3h-1v1H6v-1H5v-3H4Z"/>'+
    '<path fill="currentColor" d="M4 12h24v1H4zm1 2h1v3H5zm21 0h1v3h-1zM6 17h8v1H6zm12 0h8v1h-8z"/>'+
    '<path fill="#fff" d="M9 13h2v1H9zm-1 1h1v1H8zm-1 1h1v1H7zm14-2h2v1h-2zm-1 1h1v1h-1zm-1 1h1v1h-1z"/>';
  const transform=beach?'translate(367 188) scale(.68) translate(-258 -215)':'';
  mount.innerHTML='<svg viewBox="'+(beach?'0 0 768 512':'0 0 627 627')+'" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none">'+
    '<defs><clipPath id="'+uid+'Glass"><path d="'+glass+'"/></clipPath>'+
    '<radialGradient id="'+uid+'Shade"><stop class="glassTone" offset="0%"/><stop class="glassTone" offset="69%"/><stop class="glassTone" offset="100%" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="'+uid+'Beam" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity="0"/><stop offset=".92" stop-color="currentColor" stop-opacity=".14"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>'+
    '<pattern id="'+uid+'Lattice" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1h3" stroke="#000" stroke-opacity=".15" stroke-width=".8"/></pattern></defs>'+
    '<g transform="'+transform+'"><g clip-path="url(#'+uid+'Glass)">'+
    '<ellipse cx="258" cy="216" rx="153" ry="125" fill="url(#'+uid+'Shade)"/>'+
    '<g transform="translate(266 216) skewX(-7) scale(5.25) translate(-16 -14)">'+
    '<g class="crt-dragon">'+dragon+'<g class="dragon-shades">'+shades+'</g></g></g>'+
    '<ellipse cx="258" cy="216" rx="126" ry="108" fill="url(#'+uid+'Lattice)"/>'+
    '<g class="sweep"><rect x="110" y="20" width="320" height="62" fill="url(#'+uid+'Beam)"/><path d="M110 80Q260 74 430 80" stroke="currentColor" stroke-opacity=".3" stroke-width="1.5"/></g>'+
    '</g></g></svg>';
  container.append(mount);
  const trigger=container.closest('a')||container;
  const face=mount.querySelector('.dragon-gaze');
  let idle,raf;
  const stop=()=>{
    clearTimeout(idle);
    cancelAnimationFrame(raf);
    mount.classList.remove('boot','awake','react');
    face.style.removeProperty('transform');
  };
  function greet(linger){
    if(motionPreference.matches)return;
    clearTimeout(idle);
    playOnce(mount,'react');
    mount.classList.add('awake');
    if(!linger)idle=setTimeout(()=>mount.classList.remove('awake'),2100);
  }
  onView(container,()=>{
    playOnce(mount,'boot');
    idle=setTimeout(()=>greet(false),beach?700:1150);
  },stop);
  trigger.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')greet(true)});
  trigger.addEventListener('focus',()=>{if(trigger.matches(':focus-visible'))greet(true)});
  function leave(){
    clearTimeout(idle);
    idle=setTimeout(()=>mount.classList.remove('awake'),250);
    face.style.removeProperty('transform');
  }
  trigger.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')leave()});
  trigger.addEventListener('blur',leave);
  if(!beach){
    trigger.addEventListener('pointermove',event=>{
      if(motionPreference.matches||event.pointerType!=='mouse'||!mount.classList.contains('awake'))return;
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{
        const box=container.getBoundingClientRect();
        const x=((event.clientX-box.left)/box.width-.42)*1.45;
        const y=((event.clientY-box.top)/box.height-.33)*1.1;
        face.style.transform='translate('+x+'px,'+y+'px)';
      });
    });
    trigger.addEventListener('click',()=>greet(trigger.matches(':hover')&&matchMedia('(hover:hover)').matches));
  }
  mode.addEventListener('click',()=>{
    if(container.getBoundingClientRect().bottom>0)greet(false);
  });
}
if($('.machine'))installDisplay($('.machine'));
all('.cover img[src$="neon.jpg"]').forEach(img=>{
  img.parentElement.classList.add('crt-cover');
  installDisplay(img.parentElement);
});
all('.cover img[src$="vacation.jpg"]').forEach(img=>{
  const container=img.parentElement;
  container.classList.add('vacation-photo');
  installDisplay(container,true);
  // Follow the image's object-fit crop at each responsive breakpoint.
  function fit(){
    const w=container.clientWidth,h=container.clientHeight;
    const scale=Math.max(w/768,h/512);
    const layer=container.querySelector('.holiday');
    layer.style.width=(768*scale)+'px';
    layer.style.height=(512*scale)+'px';
    layer.style.left=(w-768*scale)/2+'px';
    layer.style.top=(h-512*scale)*(container.closest('.post')?.32:.5)+'px';
  }
  fit();
  if('ResizeObserver' in window)new ResizeObserver(fit).observe(container);
  else window.addEventListener('resize',fit);
});

// Each illustration plays once on entry. Pointer and keyboard users can replay it.
all('.graphic').forEach(el=>{
  if(el.classList.contains('branching')){
    const lines=Array.from(el.querySelectorAll('path'));
    for(const [i,line] of lines.entries()){
      if(i%3!==1)continue;
      const highlight=line.cloneNode();
      highlight.setAttribute('pathLength','1000');
      highlight.setAttribute('stroke','#fff');
      highlight.setAttribute('stroke-width','3.2');
      highlight.setAttribute('stroke-linecap','round');
      highlight.classList.add('signalTrace');
      highlight.style.setProperty('--delay',Math.abs(14-i)*22+'ms');
      line.parentNode.append(highlight);
    }
  }else{
    el.querySelectorAll('rect[rx]').forEach((bar,i)=>{
      bar.style.setProperty('--delay',i*10+'ms');
    });
  }
  const run=()=>playOnce(el,'draw');
  onView(el,run,()=>el.classList.remove('draw'));
  const target=el.closest('a')||el;
  target.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')run()});
  target.addEventListener('focus',run);
});

