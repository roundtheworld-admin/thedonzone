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
function applyMode(enabled){
  document.documentElement.classList.toggle('zone',enabled);
  $('#mode').setAttribute('aria-checked',enabled);
  $('.machine').setAttribute('aria-label',enabled?'Switch to classic mode':'Switch to Don Zone mode');
  $('meta[name=theme-color]').content=enabled?'#000000':'#ffffff';
}
applyMode(document.documentElement.classList.contains('zone'));
function toggleMode(){
  const enabled=!document.documentElement.classList.contains('zone');
  applyMode(enabled);
  const url=new URL(location.href);
  if(enabled)url.searchParams.set('mode','don-zone');else url.searchParams.delete('mode');
  try{history.replaceState(null,'',url)}catch{}
}
$('#mode').onclick=$('.machine').onclick=toggleMode;
const menu=$('.menu');
function expandMenu(open){
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>expandMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))expandMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){expandMenu(false);menu.focus()}});
const nav=all('nav a');
function currentSection(){
  const bottom=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3;
  const active=bottom?nav.at(-1):nav.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.35).at(-1)||nav[0];
  nav.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',currentSection,{passive:true});
currentSection();
const tabs=all('[role=tab]');
function selectPanel(tab){
  tabs.forEach(t=>{
    const active=t===tab;
    t.setAttribute('aria-selected',active);t.tabIndex=active?0:-1;
    document.getElementById(t.getAttribute('aria-controls')).hidden=!active;
  });
}
tabs.forEach((t,index)=>{
  t.onclick=()=>selectPanel(t);
  t.onkeydown=e=>{
    const next={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();selectPanel(tabs[next]);tabs[next].focus();
  };
});
$('#try').onclick=e=>{
  e.preventDefault();selectPanel($('#tab-dobot'));
  $('#tab-dobot').focus({preventScroll:true});$('#system').scrollIntoView();
};
function readHash(){
  const tab=tabs.find(t=>t.getAttribute('aria-controls')===location.hash.slice(1));
  if(tab){selectPanel(tab);$('#system').scrollIntoView({behavior:'instant'})}
}
readHash();window.addEventListener('hashchange',readHash);

// The Rounds
function plan(){
  const count=+$('#inbox').value,hours=+$('#meetings').value,total=+$('#budget').value;
  const replies=count*8,calls=hours*60,minutes=total*60;
  const available=Math.max(0,minutes-replies-calls);
  const slots=Math.floor(available/15);
  $('#meetings').setAttribute('aria-valuetext',hours+' hours');
  $('#budget').setAttribute('aria-valuetext',total+' hours');
  put('#replies',count+' · '+replies+' min');put('#booked',hours+' hr');put('#cap',total+' hr');
  all('.meter b').forEach((el,i)=>{
    const n=[replies,calls,available][i];
    el.style.flex=n;el.hidden=!n;
  });
  put('#capacity',available+' min left · '+slots+' follow-up'+(slots===1?'':'s'));
  const next=['Renewal at risk','Onboarding blocker','Silent champion'];
  put('#queue',slots?next.slice(0,slots).join(' · ')+(slots>3?' · +'+(slots-3)+' more':''):calls+replies>minutes?'Over budget by '+(replies+calls-minutes)+' min. Reassign replies or move a meeting.':'No room for a 15-minute follow-up.');
}
all('#rounds input').forEach(input=>input.oninput=plan);
$('#reset').onclick=()=>{all('#rounds input').forEach(input=>input.value=input.defaultValue);plan()};
plan();

// A deterministic walkthrough with no network calls or send action.
const examples=[
  ['“Is the new export available for our team yet?”','The release notes say it shipped. I still need to check whether it’s enabled for this workspace.','Workspace access confirmed','I saw the export shipped. I’m checking whether it’s available in your workspace and I’ll follow up here.','I checked your workspace and the new export is live. Open Reports and choose Export. Let me know how the first one goes.'],
  ['“Can we get another week to finish testing?”','The team’s trial ends Friday. The extension request is still awaiting approval.','Seven-day extension applied','I’ve requested another week so your team can finish testing. I’ll let you know as soon as it’s confirmed.','You’re all set through next Friday. Which workflow are you still testing? I’m happy to help you get it over the line.'],
  ['“Can you confirm we won’t be billed again?”','The team asked to cancel. The conversation shows a promise to process it, but no billing confirmation.','Cancellation and final balance verified','I’m checking the cancellation and final balance with billing. I’ll confirm both here once I’ve heard back.','I’ve confirmed the cancellation with billing. There’s no remaining balance, and you won’t be charged again.']
];
function draft(){
  const x=examples[$('#ticket').selectedIndex],checked=$('#verified').checked;
  put('#question',x[0]);put('#evidence',x[1]);put('#confirm',x[2]);$('#reply').value=x[checked?4:3];
  put('#review',checked?'Ready for human review':'Holding reply · check pending');
}
$('#ticket').onchange=()=>{$('#verified').checked=false;draft()};
$('#verified').onchange=$('#restore').onclick=draft;
$('#reply').oninput=()=>put('#review',$('#verified').checked?'Edited · review before sending':'Edited · check pending');
draft();
const flows=[
  [['Pylon + Snowflake','The account pays for 8 seats. Fourteen people sent more than five replies each in the last 30 days.'],['Don Zone','Subtract paid seats from active repliers. Six people may need seats. Passive viewers don’t count.'],['My decision','Check the contract and ask the champion how the team is staffed before discussing a quote.']],
  [['Typeform + Pylon','A new team selected the Growth track during setup.'],['PostHog + Customer.io','The team enabled the feature, then went quiet for a week. Offer a walkthrough to the practitioner.'],['My decision','Check the open support threads before sending a nudge. A blocker needs a reply first.']],
  [['Pylon','The account renews in 60 days. An unresolved issue includes a cancellation request.'],['Don Zone','The risk check blocks the scheduled year-in-review message.'],['My decision','Talk to the customer about the issue before bringing up renewal.']],
  [['Funding signal + Pylon','A funding announcement matches the customer’s domain. Seat usage has climbed for two months.'],['Slack','Ask the receiving CSM to review the handoff. A funding announcement alone can’t transfer ownership.'],['Don Zone','On approval, record the new owner, transfer date and recurring revenue so the move is visible in reporting.']]
];
function workflow(){
  $('#steps').innerHTML=flows[$('#flow').selectedIndex].map(([name,body])=>'<li><strong>'+name+'</strong><span>'+body+'</span></li>').join('');
}
$('#flow').onchange=workflow;workflow();
const payload={
  "campaign_id": "demo_payload",
  "delivery_mode": "draft_for_csm_approval",
  "recipient": "champion@acme-ai.example",
  "event": "agentic_beta_recap",
  "data": {
    "account_name": "Acme AI",
    "window_comparison": "3w_post_vs_3w_pre_business_hours_only",
    "agent_actions": {
      "tickets_investigated_pre_open": 756,
      "assist_conversations": 309,
      "suggested_actions_accepted": 46
    },
    "metrics": {
      "median_first_response_pre_min": 15.2,
      "median_first_response_post_min": 10.6,
      "first_response_improvement_pct": 30,
      "median_second_response_pre_min": 17.3,
      "median_second_response_post_min": 13.1,
      "weekly_volume_pre": 186,
      "weekly_volume_post": 220,
      "active_repliers_held_constant": 15
    }
  }
};
put('#json',JSON.stringify(payload,null,2));
$('#payload').onclick=()=>{const preview=$('#email').hidden;$('#email').hidden=!preview;$('#json').hidden=preview;put('#payload',preview?'View JSON':'View email')};

// Article cover illustrations
const svg=(defs,body)=>'<svg viewBox="0 0 550 250" preserveAspectRatio="xMidYMid slice"><defs>'+defs+'</defs>'+body+'</svg>';
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
$('.branching').innerHTML=svg('<linearGradient id="sky" x1="0" y1="1" x2=".9" y2=".2"><stop stop-color="#042b9c"/><stop offset="1" stop-color="#0a79ff"/></linearGradient>',
  '<rect width="550" height="250" fill="url(#sky)"/>'+series(35,i=>'<path d="M-10 '+(83+i*3.9)+' C 268 '+(83+i*3.9)+' 235 '+(i<14?(-44+i*8):(115+(i-14)*5.8))+' 568 '+(i<14?(-44+i*8):(115+(i-14)*5.8))+'" stroke="'+(i<14?'#84f6ff':'#ccdeff')+'" stroke-width="2.1" fill="none"/>'));
$('.peaks').innerHTML=svg('<linearGradient id="plum" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#160745"/><stop offset="1" stop-color="#7336d8"/></linearGradient><linearGradient id="bars" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffc2ff"/><stop offset="1" stop-color="#9a5dff"/></linearGradient>',
  '<rect width="550" height="250" fill="url(#plum)"/>'+series(64,i=>{
    const h=56+14*Math.sin(i*.42)+19*Math.cos(i*.22)+15*Math.sin(i*2.5)+152*Math.exp(-Math.pow((i-40)/4,2))+48*Math.exp(-Math.pow((i-14)/5,2));
    return '<rect x="'+(i*9-5)+'" y="'+(250-h)+'" width="6.5" height="'+(h+5)+'" rx="3.25" fill="'+(i===40?'white':'url(#bars)')+'"/>';
  }));
all('[data-open]').forEach(btn=>btn.onclick=()=>{
  const d=document.getElementById(btn.dataset.open);d.showModal();d.scrollTop=0;
});
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  };
});
const cash=n=>'$'+n.toLocaleString('en-US');
function graduation(){
  const n=+$('#grad').value;put('#gradnum',n+' of 10');put('#kept',cash((10-n)*5000));put('#moved',cash(n*5000));
  $('.squares').innerHTML=series(10,i=>'<b class="'+(i>=10-n?'moved':'')+'"></b>');
}
$('#grad').oninput=graduation;graduation();
$('.plot').innerHTML=ANN_YEAR.map(n=>'<b style="height:'+n/ANN_MAX_DAY*100+'%"></b>').join('');
const bars=all('.plot b');
function annual(){
  const start=+$('#week').value,stats=annWindowStats(start);
  $('#week').setAttribute('aria-valuetext','Days '+(start+1)+' to '+(start+7));
  const tag=annWindowTag(start).toLowerCase().replace('product launch spike','launch week');
  put('#weekname',tag[0].toUpperCase()+tag.slice(1));put('#days','Days '+(start+1)+'–'+(start+7));
  put('#claim',cash(stats.annualized));put('#actual',cash(ANN_TRUE_ARR));
  put('#diff',(Math.round(stats.pct)>0?'+':'')+Math.round(stats.pct)+'%');
  bars.forEach((el,i)=>el.classList.toggle('selected',i>=start&&i<start+7));
  all('[data-day]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.day===start));
}
$('#week').oninput=annual;annual();
all('[data-day]').forEach(el=>el.onclick=()=>{$('#week').value=el.dataset.day;annual()});
const plot=$('.plot');
function pick(e){
  const box=plot.getBoundingClientRect();
  $('#week').value=Math.round(364*(e.clientX-box.left)/box.width-3.5);annual();
}
plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);pick(e)};
plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))pick(e)};
const roasts=[
 'Donal’s out of office says “limited access to email.” Apparently it said nothing about the support queue.',
 'Somewhere on the Irish coast, a perfectly good pint is waiting for Donal to finish checking a renewal draft.',
 'PostHog just recorded a rare event. Donal visited the inbox from a beach and still hasn’t visited the water.',
 'The handoff doc was excellent, Donal. Now give the rest of us a chance to use it.',
 'Your ticket has been reassigned to someone who isn’t wearing flip-flops. Enjoy the holiday.'
];
let roast=0;put('#roast',roasts[0]);$('#again').onclick=()=>put('#roast',roasts[roast=(roast+1)%roasts.length]);
