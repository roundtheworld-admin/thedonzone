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
    const id=t.getAttribute('aria-controls');
    document.getElementById(id).hidden=!active;
    document.getElementById('intro-'+id).setAttribute('aria-hidden',!active);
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
  e.preventDefault();selectPanel($('#tab-renewals'),true);
  $('#tab-renewals').focus({preventScroll:true});$('#system-title').scrollIntoView();
};
function readHash(){
  const route=location.hash.slice(1);
  const panel=({quests:'cases',rounds:'cases',dobot:'renewals',releases:'hot',activation:'cases',mcp:'renewals','hot-accounts':'hot','move-out-of-scaled':'transition'})[route] || route;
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

// All data and actions in these examples stay in this page.
(() => {
  // Browsers may treat adjacent file:// resources as cross-origin downloads.
  if(location.protocol==='file:'){
    $('#cases a[download]').href='data:application/pdf;base64,JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUiAvRjMgNCAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL0Jhc2VGb250IC9IZWx2ZXRpY2EgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YxIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKMyAwIG9iago8PAovQmFzZUZvbnQgL0NvdXJpZXItQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjIgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iago0IDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YzIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNSAwIG9iago8PAovQ29udGVudHMgOSAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDggMCBSIC9SZXNvdXJjZXMgPDwKL0ZvbnQgMSAwIFIgL1Byb2NTZXQgWyAvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJIF0KPj4gL1JvdGF0ZSAwIC9UcmFucyA8PAoKPj4gCiAgL1R5cGUgL1BhZ2UKPj4KZW5kb2JqCjYgMCBvYmoKPDwKL1BhZ2VNb2RlIC9Vc2VOb25lIC9QYWdlcyA4IDAgUiAvVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKNyAwIG9iago8PAovQXV0aG9yIChEXDM2M25hbCBXb29kcykgL0NyZWF0aW9uRGF0ZSAoRDoyMDI2MTIxNjE5MDAxMi0wOCcwMCcpIC9DcmVhdG9yIChhbm9ueW1vdXMpIC9LZXl3b3JkcyAoKSAvTW9kRGF0ZSAoRDoyMDI2MTIxNjE5MDAxMi0wOCcwMCcpIC9Qcm9kdWNlciAoUmVwb3J0TGFiIFBERiBMaWJyYXJ5IC0gXChvcGVuc291cmNlXCkpIAogIC9TdWJqZWN0ICh1bnNwZWNpZmllZCkgL1RpdGxlIChKdW5pcGVyIExhYnMgfCBBY2NvdW50IHJldmlldyB8IDIgRGVjZW1iZXIgMjAyNikgL1RyYXBwZWQgL0ZhbHNlCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9Db3VudCAxIC9LaWRzIFsgNSAwIFIgXSAvVHlwZSAvUGFnZXMKPj4KZW5kb2JqCjkgMCBvYmoKPDwKL0ZpbHRlciBbIC9BU0NJSTg1RGVjb2RlIC9GbGF0ZURlY29kZSBdIC9MZW5ndGggMzg0MQo+PgpzdHJlYW0KR2F0bT8/JCJhWSg0R3FcXnVLPTFYLTM2I1RyM2o9MzhKXTNcPEVrXFFiRmslRC8wTjk/Omg7aElwXnRBPlg9YXFWSiJIJ2tUJCNrbWJ0ajchIVRYMEM9OWo0NUpwWygqdUYzdFwjakRRPjI2KC1jRSgyU1dmK2pMWFFkRFVYZFYrZ2hqQ3NDW0laJEw4U3JDbDJKOCQ3RkptXSY/MFZWRiRFR28+Uj07PEwlQnBhPClOUyY1UUNpXzw3RTRtU1NEQmFsSSE3SmlOVXBKV2ZwaVpIQygzZippajxHPl1LIjAmUU4jVFkoMlFuLE4qPD01NUwqV05eQUA2cTZASEI9Y2IjKjIuZkspREhvLCQ/XFRrNXVVVXUjVWBJSEZ0M3VCLmYvSCphKE4mIU9hWV9Wak4wY0dnJUlYXXFObVlAcFU+XmtPWEYwcitiaio3cjZWcFhAXSVwTzBATjslPGdnWWs/IUwyNDE9PEkhMGBhN1pbbVdPVWFOZWAvQF1uXClMVCsjaUlzNDBJK19mVmtXTU8uNio9PjJHOkdzJE1TLTpyaFwlcyc5RVI7ck1VIkojTEUialpfKVJqdTJKNyk3T0AxMmxQUXRZN3U4bT84KSZqL2k9TjFZMEM7T21wUyo/OSpuQi5GKXRyPzg+VCkkWmVjZ19fSjBMLGBfLjhTQygqM0tbVUUzSE9KbCNZTlImUStbM20zKXA7RV0wKUhoRkE4WGlLKmFMXDtaWlBuSGFOUF1HI1V0cDVUbisvYStKbSIoYWNaajBhPEsyUSJVdFRvcVBARyI2MiUkQyhaP0ZBUDcmTzlEWC0nZWc6NzlZUl0hc1g9ZkFtZCQ3I2YmdVM/Q1wrRzArSUFcTGBpTUNSYScoPFs2cSkyVSNuRSZpQyNzRUplcWsyIWMrM1tUcGtzQygsTDA5LGsnTCRwNWBCQDktbSJXKTZaVlBJNy91MEtSYz5aUGx0LnFCPDBgPVZuSlM8YiU1aTstOGgsWzxwOlIzR2dkQyJnVz1ENlk4M10vbyY7KmBaUy1SWVNubSlgczMhMC9paElQYjV0aFkmUlFGTDtoOyRuTGBbJyZUWU1bSVVUYlhhQ0giLmUyai4rV1xMYGlNPk9kdGk1OEQ4TlhTQlc7JWdpXlgyJSRDKFA0bUpoSFdAXCpzIkxLLm4vM2xyXVcqXlVMdV5fQnBbS3NCTSZNKXUzKkE/IVd0OmlpKyhkQzlHLkozUGVdPj5zSV5YVkcrKExEMjstOGgsWzxwOlIzR2dkQyJnVzxfJiIxdGhdKGdgX0hsakc/T0psI1lOS15kIV1vKDJgVmpfWzArRFdwcS8mUWZjT0VESDJLNCxpOShhTmkxPG9bYFhGS10ucWFmNDYoKDxHNDNwcl1uNyQ9bUZDcipcMV8iVTlmJUwiLy5jXTlSYG44a3B1JFpHPFBJSHRDdSwiX1IvXSNLbzpaME0nXEFYTiZCOVNfVThARXA+V04iZ1c7IV4yaVM8IWExaic1PC9AJkpPLSMiQDVVZzMwKSlCMFMzInIsSlpRTnU/WmtfNSFhL1NQSWQjRGgiVTlmJUwiNDh1ZGhkL1E/ZUNwPzJkKk5dSCInUVZpSF9fPzxiKCZEP0o5WChBKUlzYGldVSo2YHUkKDonTlg4Y1UxbSlQWVZhTllYLSNqIkNzQiVOKDwhUG5rTG9oT0sxKF45QzdIRiNNZUw0QWJMbkQtN0ZPKjxYQDx1RGUlT3BZcllVOFVOUF1GWD84VHBjKGZtckAzSTpxOEJIbjlKQ24xVzFPSElzMS9wVyI2VS4vUUs0dGk/T0RbXC4hMW47NVw9Z1NuTz1naChWL0JDSEovWE8sYytBbm88KVA3Z19qW1FWPzdFYUA3MFQtXFM9Z2goVj1nWEZNRWxlW3QmaUMjc25TLUIvRG1xXW1bcChWZzElNiY2RDdsbCduOyxfTz1jR19BN1VcLzwwOkhKYFFoT1c8WC0jaiJiZVU7TCguPCMsZUpLUUgnTlg1c2Q5XTQ2KDBmJ2pKTG03JSMlZmB1K0RTZnFgWlMtUllTcyxMbUlJRUFsZ2gyVEFpMGNWai8lYDoyJFArYTAidGldKitQKS87LThoKE1eRWRtR3JtRlwpSGVuXlNscSUoTGI3LF1GY0oxSWUwcUU8JCk1K2hRN1RKN11gTT1uUShELTwvO1BuLVojdSddOENUJmhgb2ZlPmlkdFNiTWpndFIrSCYtZStpRGtbTzlITE5eIz4raihhTmkxPGIkVTJxdEJJdF1Walo0QEo9IWxSSylSP1wrQCEoclRTM3FoL0NxdHMwQ0E2KnBwZVkuZWdBR0NcbVx1MmAkaHRSPiVQND5PSnUwXERNMTk/aVF0PkZWSmg4WyNfcVJJSXVXLWA7dC9aYTM+YUM4V2QxbmU/QkAqV1NzSmVrJFFgYDBDIiM9WS9dZSZEPi88Z3FrZDlzS11MZHVHVV8rKnFcaiFBLFdDPzUiSEhgWnJwJy5iRypJaVkkW1l1YiVDQVJkWiRsJydYQUxZaStLU0w0aWdLMUlQXVZFYCwnPzNabTFPdWQsOCNnUz51MWVtL29YU2lTYjs1RVxvNlFVVF1DMmRhXSNYJUI4RiExT04jL2w9bSZaYjMsRyhbVFFSNTNsMklOMzRxM0daSiNPVyhXNWtVdGdhTzN0QERGIkJgM1lJL0p0cFU0cUI2KnEhX0VEOiZUMDI2T3JpMTloN0hIQldVSCpGcCZjXGU/Zl1MTnJlZCJoQyQsJlc8ImFIa3A+ck1TUShebmdfMCtzWFkhXWVnNlFQWzVFdWpgTWxkM0kqWytIOyNMP2pyNVxjcldNIiVFPFc+M2UwWEtha2hRZE0zOXJCRlUhPkBNJGAhRiciVUZca2M0YmYhYCpTTFpyU0w7aiNXZjtBLmciVyRKPllQc2pabzZlWlhuRnQmOWZDWmhlRyFMLHVeUCthLz4zM1VhRjE5TkBSPUhYQVA5OU8xSTZWNkZPLWpeciY4SjonSCtObChRPypQWlZxXW1LOE5CO1BbazRWVWFzLHJPWTJwV2VkYksjZSwzPFchLGY6R1dlIz9WVTQxNnImRy9rUEpnLSxDaW9nKXBgZjcoYEZwJmUwMTpkTTM5ckN1JykmTHVtUiovJzs+V1ZeWTFyNUMjaS1vMjpgbldVSWtsTzJjbF5lJHRoTlNGcTJHPkNPKDpnMktXQmxhUzJlPytaPz5pM2RXLGtRIjUsYlN0QC1iWWpLaDx0REZ0UWMpLWQ0P1VoKWgvWmhxSlNwQEpSWFIyTWVkW3QhPTpRcmg1by9jTThQK2xXMiVcNyI6SyVrI29qSzpgP1c3VzBRWlQ7IlAmPkVJVWclK1VsI2I7NDFJWWNEX3EpVWFtTkdqdEdRO0ZoIiVESjQmXUZILDwmdWtnT0xycWxfcScqPS1eSDpCTWo2SGs1IyJLLkJlWHV0VWNWRkJJJ0wzWVFXMW83XVhWMTwoTywyJ2BTTEIiRU1pbz8jVmIiQ0NMQj9gKVMpbjlxXWM8JksiSllHanFTZFE9QzYwaCIhJChYYExVKkBETXVJc2xUUm0vQ145Tlc5VjRJQjdIIWBJK2BUMDdMaGxWOW1WSDRhZGw0XiY3QFltWkZ1bmpXOTMnLk0raVw0WkZHN0RNKG00T1orVVtcSVJtVFZMO0s6b1gjPDZtcmY2MVVgR1slOTo9bmJLOyFaVVZWWHBGQzViO3VCSlJqIiRWNTRwKj8+MXFrOS51YyhlWCJqKzM6PjBmaWBdc1hTRHFUNnAjWFQiPDFIQzNRJzpgdCsoP1FKMz9DdVRMJHVGPjtpITBXTEshMD0qcEc2WlJxXEhUV1tqJ09qITdrUyprcjJDcjQsZklaOmtaZDg6ImliaiNFSFU9XEs+Zz09VHQxMlopcz4lZF1dUkgnTDo/US4sVCNrcVY9RHBvKmVVa1ZsVEReSG0taztgUHFYK15SUXIwNSMvLnVHLDMjMD9mK0kwW2NhY0dpbSMjUlVNJ2ZOZXQ3YGJXdSIwTkZzRmg6TVJTK1xPMzhRWFRtKmlzbyVTYkAocmg/VT9KUSNFY0lBPzZbOUBJXl50dXFPZ2I4RFMpSzBOV1tEJUZucWYqIzRuSTYjblk/TWFeaC9IOGtyNWM+VUBHJ3NSV0hUJG1BRTZGNFQxI2E5aD1xUEZiMWw7OzVqRllNMUhfXTlFZEtuN2VVQzJhR0plVXRaQkBBYXJyV2UtVF4zImxfTWxadF1eISFFcl5uPVU4J0dRP1JjaG9EcC9vMEcnUmpYZlUlb1FKIyMkWE9qKTBeTlxYJEJYSl44UlRqJk0oaSMzPEgxK05HJTZebU40dWpHRGdMWDMkVC1DR2wiVWtNUC4ycXQ4cyRcaWcjX2osKUAmMWNWIiJLRSheOGckKUZRWTNjbUBbX2ckTTxyTyNwQkojYmJjP241JWJXPD1tUGU6bztqIiNDPFk0JV8zNi9Jc2EvRCUsSFwoXWBlKlZscXFfSG49MUolPCpqMmZYLERrZi1IImg8bl8oYykvK1RvcSghanFXb0o4MiRRNiNRU3JuYkEiV2tjajxjImkmOT5SUmFZQj0qRC9GUzFMR1phQDRha00hSXN1WXVWbVdcUDo3SW0yQmooLCxBSFxjRmErckVdMWpkWCRENFw3NENxK2pZalIxUlxvQ3MtZyQqVFBMPG9bZUlrMVU+WzI4SDEsUS8nPUpuUitlMVA4Y0VNWT90YHU0alNsM0BPQj5ILlpiKlBSYlQ2cClUYmguS1pQcyUqJih1RiRuIWY4NlMjdDNsREtRWl5GcWRAYl0lWFdTXDdXayE4WmxLYS9WPzRKJCoxOWJVXzknazVlaWE6TWAmKlYiPCtUZj8lSERIYWJbLmhaYHI6QUA0XWBwXkFvb1kyTjBAIS40cDxcOWFxJz5iOV9VVCViNVpCYTxSZy4nYVIuM1VkJTQraWJAPUJIP21XKiRbNSlUQDpRTjRDbk9cbGQpYWAyZWJqbjxoSS4qMXA7JTZaXSsxdTMqdSdOZkI0UyFTK01mZFRnIyhKbyc+QkA1MzBHK3BObEF0LlNaVGRzJWJCPWYyYzFqPEdgPUxTYyciWW8jby9+PmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDEwCjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDA2MSAwMDAwMCBuIAowMDAwMDAwMTEyIDAwMDAwIG4gCjAwMDAwMDAyMTkgMDAwMDAgbiAKMDAwMDAwMDMyOSAwMDAwMCBuIAowMDAwMDAwNDQxIDAwMDAwIG4gCjAwMDAwMDA2MzQgMDAwMDAgbiAKMDAwMDAwMDcwMiAwMDAwMCBuIAowMDAwMDAxMDA3IDAwMDAwIG4gCjAwMDAwMDEwNjYgMDAwMDAgbiAKdHJhaWxlcgo8PAovSUQgCls8YzcxZWNjYWVhZDBiZTE3M2U3ZDM4NzRiOTIxMjExZGY+PGM3MWVjY2FlYWQwYmUxNzNlN2QzODc0YjkyMTIxMWRmPl0KJSBSZXBvcnRMYWIgZ2VuZXJhdGVkIFBERiBkb2N1bWVudCAtLSBkaWdlc3QgKG9wZW5zb3VyY2UpCgovSW5mbyA3IDAgUgovUm9vdCA2IDAgUgovU2l6ZSAxMAo+PgpzdGFydHhyZWYKNDk5OAolJUVPRgo=';
  }
  const work = $('#q-work');
  let logStep='empty', boardStep='board';
  const action = (key,text,extra='') => `<button class="tour-btn ${extra}" data-step="${key}">${text}</button>`;
  function quest(step='board', focus=false){
    const board=['board','valid','blocked'].includes(step);
    if(board)boardStep=step;
    else logStep=step;
    $('#q-board').setAttribute('aria-pressed',board);
    $('#q-log').setAttribute('aria-pressed',!board);
    $('#q-board').classList.toggle('current',board);
    $('#q-log').classList.toggle('current',!board);
    if(board){
      work.innerHTML=`
        <div class="board-label"><small>Usage decline</small><span>2 Dec · Weekly activity</span></div>
        <div class="q-row"><i aria-hidden="true">◆</i><div><b>Juniper Labs</b><p>10 → 4 teammates replying</p></div>${action('valid','Validate','check-j')}</div>
        <div class="q-row"><i aria-hidden="true">♜</i><div><b>Linden Works</b><p>8 → 3 teammates replying</p></div>${action('blocked','Validate','check-l')}</div>
        <div class="q-result">${step==='valid' ?
          '<div><b>✓ Juniper Labs qualifies</b><p>Activity fell 60%. No open case found.</p></div>'+action('log','Accept quest','solid') :
          step==='blocked' ? '<div><b>Linden Works already has a case</b><p>Sam owns it. Try Juniper Labs to avoid duplicating outreach.</p></div>' :
          '<p>Validate a signal to see if someone’s already helping.</p>'}</div>`;
      $('.check-j').setAttribute('aria-label','Validate Juniper Labs');
      $('.check-l').setAttribute('aria-label','Validate Linden Works');
      if(logStep!=='empty'){
        $('.check-j').textContent=logStep==='done'?'Done':'In progress';
        $('.check-j').setAttribute('aria-label','View Juniper Labs in the quest log');
        $('.check-j').dataset.step=logStep;
        if(step!=='blocked')$('.q-result').innerHTML='<p>Juniper Labs is in your quest log. Open it to review the case.</p>';
      }
    } else if(step==='empty'){
      work.innerHTML='<div class="board-label"><small>Quest log · 0 cases</small></div><h3>No quests accepted yet</h3><p>Validate Juniper Labs on the board, then accept the quest to start tracking recovery.</p><div class="q-result">'+action('board','Go to board','solid')+'</div>';
    } else {
      const later=step!=='log';
      const done=step==='done';
      work.innerHTML=`
        <div class="board-label"><small>${done?'Done':'Accepted'} · Dónal</small><span>${later?'16 Dec':'2 Dec'} · Quest log</span></div>
        <h3>Juniper Labs</h3>
        <p>${later?'Eight teammates replied this week. The team lead confirmed that four had regained inbox access.':'Six people stopped replying. Open the account review to see what I’d check with the team lead.'}</p>
        <div class="q-track">${[['Before',10],['At pick',4],[later?'Now':'Goal',8]].map(([label,value])=>
        `<div><span>${label} <b>${value}</b></span><i style="--level:${10*value}%"></i></div>`).join('')}</div>
        <div class="q-result">${done?
        '<div><b>✓ Quest complete</b><p>Outcome recorded · Signal fixed</p></div>'+action('board','Back to board'):
        later?'<div><b>✓ Usage recovered to 80%</b><p>Outcome · Signal fixed</p></div>'+action('done','Turn in quest','solid'):
        '<div><b>Done when 8 of 10 are back</b><p>Check again in two weeks.</p></div>'+action('compare','Check 16 Dec','solid')}</div>`;
    }
    if(focus) work.querySelector('.solid, .check-j, button').focus({preventScroll:true});
  }
  work.onclick=e=>{
    const button=e.target.closest('[data-step]');
    if(button)quest(button.dataset.step,true);
  };
  $('#q-board').onclick=()=>quest(boardStep);
  $('#q-log').onclick=()=>quest(logStep);
  $('#q-reset').onclick=()=>{logStep='empty';quest()};
  quest();

  const flags=[
    {name:'Kite Grove',signal:'$18M Series B',src:'Investor update',arr:'$14,400',
      reason:'Kite Grove is opening a Dublin support team after its $18M round.',
      context:'Mae runs support. She asked how to split the queue across time zones.',
      ask:'Offer to map the Dublin handoff with Mae before the first hires start.'},
    {name:'Little Coast',signal:'Ones to watch',src:'Industry shortlist',arr:'$9,600',
      reason:'Little Coast made the industry shortlist just before its first public launch.',
      context:'Jo is still answering launch questions from a shared inbox.',
      ask:'Ask Jo who’s covering launch day and offer to set up a backup queue.'},
    {name:'Field Loom',signal:'$6M seed round',src:'Funding news',arr:'$7,200',
      reason:'Field Loom raised $6M and is hiring its first support lead.',
      context:'Lee, the founder, still handles every escalation.',
      ask:'Offer Lee an onboarding session for the new lead.'}
  ];
  let funded=false, pick=flags[0], current=pick;
  // Each account keeps its own thread and transfer state across tab changes.
  const states=new Map(flags.map(row=>[row,{replies:[],moved:false}]));
  function hot(){
    const rows=flags.filter(row=>!funded || row.signal.startsWith('$'));
    if(!rows.includes(pick))pick=rows[0];
    $('#funded').setAttribute('aria-pressed',funded);
    put('#hot-count',flags.filter(a=>!states.get(a).moved).length+' in flight · limit 5');
    $('#hot-list').innerHTML=rows.map(row=>`
      <button data-row="${flags.indexOf(row)}" aria-pressed="${row===pick}">
        <span><b>${row.name}</b><span>${row.src}</span></span>
        <em>${states.get(row).moved?'With Sam':row.signal}</em>
      </button>`).join('');
    const moved=states.get(pick).moved;
    $('#hot-preview').innerHTML=`
      <small>${moved?'Handed to Sam':'Handoff note'}</small><h3>${pick.name}</h3>
      <p><b>Why now</b> ${pick.reason}</p><p><b>Relationship</b> ${pick.context}</p>
      <p><b>First conversation</b> ${pick.ask}</p>
      <button class="tour-btn solid" id="review-move">${moved?'View completed move':'Review in #scaled-transition'} →</button>`;
    $('#review-move').onclick=()=>{
      current=pick;
      transfer();
      selectPanel($('#tab-transition'),true);
      $('#tab-transition').focus({preventScroll:true});
      $('.tabs').scrollIntoView({block:'start'});
    };
  }
  $('#funded').onclick=()=>{funded=!funded;hot()};
  $('#hot-list').onclick=e=>{
    const button=e.target.closest('[data-row]');
    if(!button)return;
    pick=flags[+button.dataset.row];
    hot();
    $('#hot-list [aria-pressed=true]').focus({preventScroll:true});
  };
  function transfer(){
    const {replies,moved}=states.get(current);
    const last=replies.at(-1);
    const ready=last==='claim';
    put('#transfer-name',current.name);
    const message=(who,text)=>`<div class="sim-chat"><i aria-hidden="true">${who[0]}</i><div><b>${who}</b><p>${text}</p></div></div>`;
    $('#thread').innerHTML=message('Dónal',current.reason+' '+current.context)+
      replies.slice(-2).map(r=>message('Sam',r==='claim'?'Assign to me. I’ll take the first call.':'Skip this one. Let’s keep it in scaled for now.')).join('')+
      (moved?message('Handoff',current.ask):'');
    $('#replies').hidden=moved;
    $('#claim').disabled=ready;
    $('#skip-move').disabled=last==='skip';
    $('#transfer-card').innerHTML=`
      <small>Support platform · ${moved?'Completed':ready?'Approved':last?'Declined':'Pending'}</small>
      <div class="owner-lane ${moved?'moved':''}">
        <div><b>Dónal</b><span>Scaled</span></div><i aria-hidden="true"></i><div><b>Sam</b><span>Dedicated</span></div>
      </div>
      <h3>${moved?'Sam owns this account':ready?'Ready to move':last?'Stays in scaled':'Awaiting approval'}</h3>
      <p>${moved?'Recorded as a move out of scaled. '+current.arr+' in annual revenue stays with the business.':ready?'Sam claimed the account. Dónal stays the owner until you apply the move.':last?'Sam’s latest reply takes precedence. Dónal keeps the account.':'The account is flagged. Try Sam’s reply to see what unlocks the handoff.'}</p>
      ${moved?'<button class="tour-btn" id="more-hot">← Back to hot accounts</button>':
      '<button id="apply-move" class="tour-btn solid" '+(ready?'':'disabled')+'>Apply move →</button>'}`;
    if(moved){
      $('#more-hot').onclick=()=>{
        selectPanel($('#tab-hot'),true);
        $('#tab-hot').focus({preventScroll:true});
        $('.tabs').scrollIntoView({block:'start'});
      };
    }else{
      $('#apply-move').onclick=()=>{
        if(states.get(current).replies.at(-1)!=='claim')return;
        states.get(current).moved=true;
        hot();transfer();
        $('#more-hot').focus({preventScroll:true});
      };
    }
  }
  for(const [button,reply] of [['#claim','claim'],['#skip-move','skip']]){
    $(button).onclick=()=>{
      states.get(current).replies.push(reply);transfer();
      $(reply==='claim'?'#apply-move':'#claim').focus({preventScroll:true});
    };
  }
  $('#transfer-reset').onclick=()=>{
    states.set(current,{replies:[],moved:false});hot();transfer();
  };
  hot(); transfer();
})();

// Stagger four interlocking sets of scales across the original text.
(() => {
  const word = document.querySelector('.scale-word');
  if (!word || !CSS.supports('background-clip','text') && !CSS.supports('-webkit-background-clip','text')) return;
  const label = word.textContent;
  const order = [[0,3,1,2],[2,1,3,0],[1,2,0,3],[3,0,2,1]];
  const path = 'M0 0Q8-4 11-12Q14-4 22 0Q19 8 11 12Q3 8 0 0Z';
  function texture(group,neon) {
    const palette = neon ? ['#52faca','#24dce9','#68cfff','#a299ff'] : ['#08699c','#087e8c','#1259a0','#188582'];
    const edge = neon ? '#093f66' : '#082e52';
    const rim = neon ? '#edffff' : '#76eedc';
    const cells = [];
    // Duplicate the border tiles so the staggered rows wrap seamlessly.
    for (let row=0;row<=4;row++) for (let col=-1;col<4;col++){
      const x=(col+4)%4, y=row%4;
      if(order[y][x]!==group) continue;
      const color=palette[(x+3*y+Math.floor(x/2))%4];
      cells.push(`<g transform="translate(${22*col+11*(y%2)} ${12*row})">
        <path d="${path}" fill="${color}" stroke="${edge}" stroke-width="1.3"/>
        <path d="${path}" fill="url(#light)"/>
        <path d="M3 1Q6 7 11 10" stroke="${rim}" stroke-opacity=".65" stroke-width="1.4" fill="none"/>
      </g>`);
    }
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 48" width="88" height="48"><defs>
      <linearGradient id="light" x2=".25" y2="1">
        <stop stop-color="${edge}" stop-opacity=".8"/><stop offset=".58" stop-color="${edge}" stop-opacity=".05"/>
        <stop offset="1" stop-color="${rim}" stop-opacity=".4"/>
      </linearGradient></defs>${cells.join('')}</svg>`;
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  for(let group=0;group<5;group++){
    const layer=document.createElement('i');
    layer.setAttribute('aria-hidden','true');
    layer.dataset.word=label;
    if(group===4)layer.className='scale-glint';
    else{
      layer.style.setProperty('--scales',texture(group,false));
      layer.style.setProperty('--neon-scales',texture(group,true));
      layer.style.setProperty('--stagger',group*93+'ms');
    }
    word.append(layer);
  }
  let delay;
  function start(wait){
    clearTimeout(delay);
    word.classList.remove('scaled');
    if(!motionPreference.matches)delay=setTimeout(()=>word.classList.add('scaled'),wait);
  }
  const visible=()=>word.getBoundingClientRect().bottom>0 && word.getBoundingClientRect().top<innerHeight;
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && !word.classList.contains('scaled'))start(2400);
      else if(!entry.isIntersecting)clearTimeout(delay);
    },{threshold:.5}).observe(word);
  }else start(2400);
  word.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse' && word.classList.contains('scaled'))start(100);
  });
  word.addEventListener('click',()=>start(100));
  for(const button of [mode,$('.machine')]){
    button.addEventListener('click',()=>{if(visible())start(600)});
  }
  motionPreference.addEventListener('change',()=>start(2400));
})();

// Keep the biography visible while Charles's video is loading or unavailable.
(() => {
  for(const clip of all('#crew video')){
    const playback=()=>{
      if(motionPreference.matches || document.hidden)clip.pause();
      else clip.play().catch(()=>{});
    };
    const show=()=>{clip.hidden=false;playback()};
    clip.addEventListener('loadeddata',show);
    clip.addEventListener('error',()=>{if(!clip.poster)clip.hidden=true});
    motionPreference.addEventListener('change',playback);
    document.addEventListener('visibilitychange',playback);
    if(clip.readyState>=2)show();
    else if(motionPreference.matches)clip.pause();
  }

  const mascot=$('#scales-portrait'), control=$('.spec-control');
  function dress(on){
    mascot.setAttribute('aria-pressed',String(on));
    control.textContent=on?'Take off sunglasses':'Give him sunglasses';
  }
  const sync=()=>dress(document.documentElement.classList.contains('zone'));
  sync();
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  mascot.onclick=control.onclick=()=>dress(mascot.getAttribute('aria-pressed')!=='true');
})();

// Keep the crossing in sync, including when the reader pauses or scrolls away.
(()=>{
  const card=$('#relocation');
  if(!card)return;
  const control=card.querySelector('.flight-control');
  let paused=false;
  let visible=!('IntersectionObserver' in window);
  function syncFlight(){
    const moving=!motionPreference.matches;
    control.hidden=!moving;
    control.setAttribute('aria-label',(paused?'Resume':'Pause')+' Scales and Charles’s crossing');
    card.classList.toggle('flying',moving);
    card.classList.toggle('flight-paused',paused);
    card.classList.toggle('flight-running',moving && visible && !paused);
  }
  if(!visible){
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncFlight();
    });
    observer.observe(card);
  }
  control.addEventListener('click',()=>{
    paused=!paused;
    syncFlight();
  });
  motionPreference.addEventListener('change',syncFlight);
  syncFlight();
})();

// The front desk prepares a mailto link locally. The visitor sends the email.
(()=>{
  const section=document.querySelector('#contact');
  if(!section)return;
  const find=selector=>section.querySelector(selector);
  const desk=find('.contact-desk'), note=find('textarea'), draft=find('.desk-actions a');
  const address=find('.contact-address a'), copyAddress=find('.contact-address button');
  const copyNote=find('.copy-note'), hint=find('#desk-hint');
  const name=find('.desk-reply strong'), prompt=find('.desk-reply p');
  const greeting=prompt.textContent, guidance=hint.textContent;
  const topics=section.querySelectorAll('.desk-topics button');
  let active, starter='', instructions=guidance;
  function refresh(){
    const subject=active?.dataset.subject || 'Hello from the Dón Zone';
    const body=note.value.trim().replace(/\r?\n/g,'\r\n');
    draft.href=address.href+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    copyNote.disabled=!body;
    instructions=draft.href.length>1900?'This note is long. Copy it first in case your email app cuts it short.':guidance;
    clearTimeout(hint.resetTimer);
    if(hint.textContent!==instructions)hint.textContent=instructions;
  }
  topics.forEach(topic=>topic.addEventListener('click',()=>{
    active=active===topic?null:topic;
    topics.forEach(item=>item.setAttribute('aria-pressed',String(item===active)));
    desk.classList.toggle('with-scales',!!active);
    name.textContent=active?'Scales':'Charles';
    prompt.textContent=active?.dataset.prompt || greeting;
    // Only replace our own untouched starter. Keep every edit the visitor made.
    if(!note.value || note.value===starter){
      starter=active?'Hi Dónal,\n\n'+active.dataset.start:'';
      note.value=starter;
      note.setSelectionRange(starter.length,starter.length);
    }
    refresh();
    playOnce(section,'mail-pop');
  }));
  async function copy(source,feedback,success,reset){
    clearTimeout(feedback.resetTimer);
    try{
      await navigator.clipboard.writeText(source.value ?? source.textContent);
      feedback.textContent=success;
    }catch{
      if(source===note){note.focus();note.select()}
      else{const selection=window.getSelection();selection.selectAllChildren(source)}
      feedback.textContent='Selected. Use Copy.';
    }
    feedback.resetTimer=setTimeout(()=>feedback.textContent=reset,2600);
  }
  copyAddress.onclick=()=>copy(address,find('.contact-address span'),'Address copied','');
  copyNote.onclick=()=>copy(note,hint,'Note copied',instructions);
  note.addEventListener('input',refresh);
  copyAddress.hidden=false;
  desk.hidden=false;
  refresh();
})();
(()=>{ // Hero name pronunciation: clicking Dónal's name plays the clip of it said aloud.
  const btn=document.getElementById('name-say');
  const clip=document.getElementById('name-audio');
  if(!btn||!clip)return;
  btn.addEventListener('click',()=>{
    clip.currentTime=0;
    const played=clip.play();
    if(played)played.catch(()=>{});
  });
})();
