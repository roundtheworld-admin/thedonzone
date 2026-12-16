const tabs=all('[role=tab]');
function selectPanel(tab, updateLink=false){
  if(updateLink){
    const link = new URL(location.href);
    link.hash = tab.getAttribute('aria-controls');
    try { history.replaceState(null,'',link); } catch {}
  }
  tabs.forEach(t=>{
    const active=t===tab;
    t.setAttribute('aria-selected',active);t.tabIndex=active?0:-1;
    document.getElementById(t.getAttribute('aria-controls')).hidden=!active;
  });
}
tabs.forEach((t,index)=>{
  t.onclick=()=>selectPanel(t,true);
  t.onkeydown=e=>{
    const next={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();selectPanel(tabs[next],true);tabs[next].focus();
  };
});
$('#try').onclick=e=>{
  e.preventDefault();selectPanel($('#tab-dobot'),true);
  $('#tab-dobot').focus({preventScroll:true});$('#system-title').scrollIntoView();
};
function readHash(){
  const route=location.hash.slice(1);
  const panel=['activation','mcp'].includes(route)?'releases':route;
  const tab=tabs.find(t=>t.getAttribute('aria-controls')===panel);
  if(tab){selectPanel(tab);$('#system-title').scrollIntoView({behavior:'instant'})}
}
// Let the browser finish its initial anchor jump before positioning the section.
if(document.readyState==='complete')readHash();
else window.addEventListener('load',()=>requestAnimationFrame(readHash),{once:true});
window.addEventListener('hashchange',readHash);
all('.samples a').forEach(a=>a.addEventListener('click',e=>{
  const tab=tabs.find(t=>t.getAttribute('aria-controls')===a.hash.slice(1));
  if(!tab)return;
  e.preventDefault();selectPanel(tab);
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  tab.focus({preventScroll:true});$('#system-title').scrollIntoView();
}));

// Fictional fixtures only. Nothing in these walkthroughs calls a customer system.
const rounds = [
  ['Answer a teammate', 'Urgent Slack request about a handoff', 8],
  ['Offer Harbor an onboarding call', 'Day 26 · 5 issues in 10 days', 20],
  ['Write a personal note to Kite', 'Day 42 · 16 days quiet after a nudge · no open issues', 2],
  ['Prepare for Ferry’s renewal call', '24 days left · cancellation request', 30]
];
let waiting = 12;
function plan() {
  const free = $('#meeting').checked ? 120 : 180;
  const limit = Math.min(150, free);
  const replies = waiting * 8;
  const remaining = Math.max(0, limit - replies);
  let left = remaining, selected = 0;
  put('#reply-count', waiting + (waiting === 1 ? ' reply' : ' replies') + ' waiting');
  put('#reply-cost',free+' min free on calendar · 150 min cap');
  put('#limit-line',limit+' min available − '+replies+' min for replies');
  $('#less').disabled = waiting === 0;
  $('#more').disabled = waiting === 30;
  const items = rounds.map(([action,reason,cost]) => {
    const fits = cost <= left;
    if (fits) { left -= cost; selected++; }
    const li = document.createElement('li');
    li.className = fits ? 'included' : 'deferred';
    li.innerHTML = '<div><b>'+action+'</b><span>'+reason+'</span></div><div class="dz-time"><b>'+cost+' min</b><span>'+(fits?'Today':'Deferred')+'</span></div>';
    return li;
  });
  $('#hand').replaceChildren(...items);
  const used = Math.min(replies,limit);
  all('.dz-budget i').forEach((bar,i) => bar.style.width = 100 * [used,remaining-left,left][i] / limit + '%');
  const result = replies > limit ? (replies-limit)+' min over budget on replies alone' :
    remaining+' min for rounds · '+selected+' of '+rounds.length+' fit';
  put('#plan-status',result);
  put('#hand-count',String(selected).padStart(2,'0')+' / 04');
}
$('#less').onclick = () => { waiting--; plan(); };
$('#more').onclick = () => { waiting++; plan(); };
$('#meeting').onchange = plan;
$('#reset').onclick = () => { waiting = 12; $('#meeting').checked = false; plan(); };
plan();

// Suggestions are requested explicitly. Keep a separate editable draft per thread.
const threads = [
  {
    question:'“Any word on the renewal figure? I need it for our budget.”',
    context:'Waiting on me · I promised an update on Friday. It’s Monday, they’ve followed up and I still need to verify the price.',
    suggestion:'I said I’d have this for you on Friday and I missed that. Sorry. I’m checking the discount on your agreement before I give you a figure for the budget.'
  },
  {
    question:'“We’ve got three inboxes and everything’s landing in the same one. Could you help us untangle it?”',
    context:'New · Fifth setup issue in ten days. The other four were also about routing. I’d offer a call.',
    suggestion:'Could we take 20 minutes and walk through one of those messages together? If you send me an example and the inbox it should have landed in, I’ll trace it before we meet.'
  },
  {
    question:'“I’ve just sent this in chat too. All three inboxes are going to the same place.”',
    context:'New · Likely duplicate of Harbor’s chat. I’d check the original thread before replying. It stays in the queue until the status changes.',
    suggestion:'I saw your message in chat too. I’ll keep the examples and next steps together over there so you only have to follow one thread.'
  }
];
let threadIndex=0;
const thread = () => threads[threadIndex];
function showMail() {
  const t = thread(), editing = t.draft !== undefined;
  put('#question', t.question);
  put('#evidence', t.context);
  $('#editor').hidden = !editing;
  $('#dobot .dz-actions').hidden = editing;
  $('#reply').value = t.draft ?? '';
  put('#review',t.status || '');
}
function startReply(suggest) {
  thread().draft = suggest ? thread().suggestion : '';
  thread().status = suggest ? 'Sample draft · edit before sending' : 'Local draft only';
  showMail();
  $('#reply').focus({preventScroll:true});
}
const letters=all('#ticket button');
letters.forEach((button,i)=>button.onclick=()=>{
  threadIndex=i;
  letters.forEach((letter,j)=>letter.setAttribute('aria-pressed',i===j));
  put('#mail-topic',button.querySelector('strong').textContent);
  put('#mail-author',button.querySelector('b').textContent);
  showMail();
});
$('#suggest').onclick = () => startReply(true);
$('#write').onclick = () => startReply(false);
$('#reply').oninput = e => {
  thread().draft = e.target.value;
  thread().status = 'Edited here · nothing sent';
  put('#review',thread().status);
};
$('#discard').onclick = () => {
  delete thread().draft;
  delete thread().status;
  showMail();
  $('#suggest').focus({preventScroll:true});
};
showMail();

const launches = [
  [
    ['Birch','A weekly CSV for the finance team','unseen'],
    ['Kite','A Monday report without a manual download','active'],
    ['Vale','A scheduled export for each inbox','unknown']
  ],
  [
    ['Harbor','One shared view for the weekend shift','active'],
    ['Vale','A saved queue for new starters','unseen'],
    ['Alder','A team view of overdue replies','active']
  ]
];
function showLaunch(checked) {
  put('#launch-name',$('#launch').selectedOptions[0].textContent);
  const requests = launches[$('#launch').selectedIndex];
  const labels = {unseen:'No use seen', active:'Already using', unknown:'Unknown'};
  put('#matches-label',requests.length+' matching support requests');
  $('#matches').replaceChildren(...requests.map(([name,reason,state]) => {
    const li=document.createElement('li');
    li.innerHTML='<div><b>'+name+'</b><span>'+reason+'</span></div>';
    if (checked) {
      const tag = document.createElement('strong');
      tag.className = 'dz-tag '+state;
      tag.textContent = labels[state];
      li.append(tag);
    }
    return li;
  }));
  $('#usage').setAttribute('aria-expanded',String(checked));
  put('#usage',checked ? 'Hide usage' : 'Check usage');
  const name = requests.find(r=>r[2]==='unseen')[0];
  const followUp = $('#launch').selectedIndex===0 ?
    'I’d show '+name+' how to schedule the finance export. I’d check Vale’s data before assuming they haven’t tried it.' :
    'I’d send '+name+' the setup steps for new starters and ask the two teams already using views for feedback.';
  put('#outreach',checked?followUp:'');
}
$('#launch').onchange = () => showLaunch(false);
$('#usage').onclick = () => showLaunch($('#usage').getAttribute('aria-expanded') !== 'true');
$('#reset-release').onclick = () => showLaunch(false);
showLaunch(false);

// A fictional snapshot on 16 December 2026. No requests leave the page.
const renewals = [
  {name:'Alder',days:12,date:'Dec 28, 2026',health:8,seats:10,discount:10,draft:true,volumes:[190,230,235,310,291,370,340,375,432,417,490,520],before:45,after:32},
  {name:'Ferry',days:24,date:'Jan 9, 2027',health:7,cancel:true},
  {name:'Birch',days:38,date:'Jan 23, 2027',health:6,seats:8,discount:15,volumes:[124,161,138,166,214,229,235,244,246,265,284,310],before:52,after:28},
  {name:'Orbit',days:51,date:'Feb 5, 2027',health:2},
  {name:'Vale',days:76,date:'Mar 2, 2027',health:9,seats:6,discount:5,draft:true,volumes:[84,91,118,130,152,114,122,142,155,166,172,201],before:38,after:23}
];
const integer=n=>n.toLocaleString('en-US');
const money=n=>'$'+integer(n);
const listPrice=a=>a.seats*600;
const annual=a=>listPrice(a)*(100-a.discount)/100;
let horizon=60, account=renewals[0];
const fileCode=n=>String(n).padStart(3,'0');
const folderIcon='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 6h7l2 3h9v10H3ZM3 12h18"/></svg>';

function displayFiles() {
  const due=renewals.filter(a=>a.days<=horizon);
  if(!due.includes(account)) account=due[0];
  const ready=due.filter(a=>a.draft).length;
  put('#due',due.length+' due within '+horizon+' days');
  put('#coverage',ready+' / '+due.length);
  $('#segments').innerHTML=due.map(a=>'<i class="'+(a.draft?'has-draft':'')+'"></i>').join('');
  const files=due.map((a,i)=>{
    const label=a.cancel?'Cancellation':a.health<3?'Low health':a.draft?'Draft ready':'Check pricing';
    const chosen=a===account;
    const file=document.createElement('button');
    file.setAttribute('aria-pressed',String(chosen));
    file.className='rn-file'+(a.cancel||a.health<3?' flagged':'');
    const code='<small>'+folderIcon+' File '+fileCode(i+1)+'</small>';
    const days='<span class="rn-days">'+a.days+(chosen?'<small>days to<br>renewal</small>':'d')+'</span>';
    file.innerHTML=chosen ?
      '<span class="rn-code">'+code+'<span class="rn-badge">'+label+'</span><i aria-hidden="true"></i></span>'+
      '<span class="rn-name"><strong>'+a.name+'</strong>'+days+'</span>'+
      '<span class="rn-metrics"><span><small>Owner</small>Dónal</span><span><small>Renewal date</small>'+a.date+'</span><span><small>Health</small>'+a.health+' / 10</span></span>' :
      code+'<b>'+a.name+'</b><span class="rn-badge">'+label+'</span>'+days;
    file.setAttribute('aria-label',a.name+', '+label+', '+a.days+' days to renewal, health '+a.health+' of 10');
    const mobile=document.createElement('span');
    mobile.className='file-short';
    mobile.innerHTML='<b>'+a.name+'</b><span>'+a.days+'d</span>';
    file.append(mobile);
    file.onclick=()=>{
      if(account===a)return;
      account=a;displayFiles();
      $('#directory [aria-pressed=true]').focus({preventScroll:true});
    };
    return file;
  });
  $('#directory').replaceChildren(...files);
  showRenewal();
}
all('#windows button').forEach(btn=>btn.onclick=()=>{
  horizon=Number(btn.value);
  all('#windows button').forEach(item=>item.setAttribute('aria-pressed',String(btn===item)));
  displayFiles();
});

function showRenewal(){
  const a=account, blocked=a.cancel||a.health<3;
  $('#recap-mini').hidden=!a.draft;
  $('#expand').hidden=!a.draft;
  $('#review-box').hidden=!!a.draft;
  $('#pricing').hidden=!!blocked;
  $('#contract').hidden=true;
  $('#inspect').setAttribute('aria-expanded','false');
  put('#inspect','Check pricing');
  $('#confirmed').checked=false;
  $('#prepare').disabled=true;
  put('#file-detail',a.name+' · Health '+a.health+'/10 · '+a.date);
  put('#view-title',a.draft?'Customer.io · Draft':'Renewal review');
  $('#recap-mini').innerHTML=a.draft?recap(a,true):'';
  if(a.draft)return;
  put('#review-title',blocked?'Recap on hold':'Contract review');
  put('#gate-title',a.cancel?'A cancellation came in.':blocked?'Health needs attention.':'Check the discount first.');
  put('#gate',a.cancel?'Ferry asked to cancel. A health score of 7 looks fine on paper, but I’d call them about the request and leave the recap on hold.':
    blocked?'Orbit’s health is below 3. I’d review the open issues and talk to the customer before bringing up renewal.':
    'Birch is waiting for a figure. I check the agreement in Salesbricks before passing a price to Claude for the draft.');
  put('#amount-line',blocked?'':a.seats+' seats × $600 a year, less '+a.discount+'% = '+money(annual(a))+' a year.');
}
$('#inspect').onclick=()=>{
  const show=$('#contract').hidden;
  $('#contract').hidden=!show;
  $('#inspect').setAttribute('aria-expanded',String(show));
  put('#inspect',show?'Hide pricing':'Check pricing');
};
$('#confirmed').onchange=()=>$('#prepare').disabled=!$('#confirmed').checked;
$('#prepare').onclick=()=>{
  if(account.seats && $('#confirmed').checked){
    account.draft=true;
    displayFiles();
    $('#expand').focus({preventScroll:true});
  }
};

// The same figures drive the email thumbnail, larger draft and renewal total.
function recap(a,mini){
  const total=a.volumes.reduce((x,y)=>x+y,0), peak=Math.max(...a.volumes);
  const months='Dec Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov'.split(' ');
  const bars=a.volumes.map((n,i)=>'<div title="'+months[i]+' · '+integer(n)+'"><i style="height:'+100*n/peak+'%" class="'+(n===peak?'peak':'')+'"></i><span>'+months[i]+'</span></div>').join('');
  const stat=(value,label)=>'<div><b>'+value+'</b><span>'+label+'</span></div>';
  const row=(key,val)=>'<div><span>'+key+'</span><b>'+val+'</b></div>';
  const top='<div class="recap'+(mini?' compact':'')+'">'+
    '<div class="recap-logo"><i aria-hidden="true"></i>Support platform</div>'+
    '<div class="eyebrow">'+a.name+' · Your year in review</div>'+
    '<div class="hero-total">'+integer(total)+'</div><div class="hero-unit">conversations handled by your team</div>'+
    '<div class="date-tag">Renews '+a.date+'</div>'+
    '<div class="stats">'+stat(a.seats,'Team seats')+stat(a.after+' min','First reply¹')+stat(Math.round((a.before-a.after)/a.before*100)+'%','Less time waiting')+'</div>';
  const activity='<div class="mail-chart"><b>Monthly conversations</b><div class="columns" role="img" aria-label="Monthly conversations from December to November. Peak in November, '+peak+' conversations.">'+bars+'</div></div>';
  if(mini) return top.replace('First reply¹','First reply')+activity+'</div>';
  return top+'<p>Hi '+a.name+' team,</p><p>November was your busiest month, with '+peak+' conversations. Even as volume grew, you brought your median first reply down from '+a.before+' minutes in December to '+a.after+' minutes in November.</p>'+
    activity+'<div class="mail-footnote">¹ Median first reply in November, compared with the previous December.</div>'+
    '<div class="eyebrow">Channel mix</div><h3>Where your customers reached you</h3><div class="mix"><i></i><i></i><i></i></div><div class="legend"><span>Email 52%</span><span>Slack 31%</span><span>Chat 17%</span></div>'+
    '<div class="eyebrow">Highlights</div><h3>Two moments worth keeping</h3><div class="mail-lines">'+row('March','You connected Slack to the help desk.')+row('September','You published your 50th help article.')+'</div>'+
    '<div class="mail-question"><b>What would you like to improve next year?</b><p>If you reply with the question you answer most often, I’ll help you turn it into a self-service article.</p></div>'+
    '<div class="eyebrow">Your renewal · '+a.date+'</div><h3>Another year on your current plan</h3><div class="mail-lines cost">'+
    row(a.seats+' seats × $600 per year',money(listPrice(a)))+row('Discount ('+a.discount+'%)','−'+money(listPrice(a)-annual(a)))+row('Estimated annual total',money(annual(a)))+'</div>'+
    '<p>If your team size is changing, let me know before '+a.date+' and we can go over the numbers together.</p><p>Thanks,<br>Dónal</p><div class="mail-signature">✦ &nbsp; Support platform</div></div>';
}
const viewer=$('#recap-modal');
$('#expand').onclick=()=>{
  if(!account.draft)return;
  put('#email-title',account.name+' · Sample Customer.io draft');
  $('#recap-full').innerHTML=recap(account,false);
  viewer.showModal();
  viewer.scrollTop=0;
};
$('#close-email').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{
  const b=viewer.getBoundingClientRect();
  if(e.target===viewer&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))viewer.close();
});
displayFiles();

$('#print').onclick=()=>window.print();
function signal(){
  const n=+$('#events').value, planned=$('#planned').checked;
  put('#amount',n.toLocaleString('en-US'));
  put('#decision',n>=80000?'No urgent call. Usage is near or above the usual range. Check whether the key events still look right.':planned?'Check the migration window first. Confirm the expected restart time and set a reminder to verify recovery.':n===0?'Reach out now. Check delivery logs and ask the technical owner whether the deployment changed.':'Investigate the drop. Compare event sources before calling so you can tell the customer which integration went quiet.');
}
$('#events').oninput=$('#planned').onchange=signal;signal();
