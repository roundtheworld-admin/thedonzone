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
all('.samples a').forEach(a=>a.addEventListener('click',e=>{
  const tab=tabs.find(t=>t.getAttribute('aria-controls')===a.hash.slice(1));
  if(!tab)return;
  e.preventDefault();selectPanel(tab);
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  tab.focus({preventScroll:true});$('#system').scrollIntoView();
}));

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
  [['Product usage + Snowflake','The account pays for 8 seats. Fourteen people sent more than five replies each in the last 30 days.'],['Don Zone','Subtract paid seats from active repliers. Six people may need seats. Passive viewers don’t count.'],['My decision','Check the contract and ask the champion how the team is staffed before discussing a quote.']],
  [['Typeform + Product usage','A new team selected the Growth track during setup.'],['PostHog + Customer.io','The team enabled the feature, then went quiet for a week. Offer a walkthrough to the practitioner.'],['My decision','Check the open support threads before sending a nudge. A blocker needs a reply first.']],
  [['Product usage','The account renews in 60 days. An unresolved issue includes a cancellation request.'],['Don Zone','The risk check blocks the scheduled year-in-review message.'],['My decision','Talk to the customer about the issue before bringing up renewal.']],
  [['Funding signal + Product usage','A funding announcement matches the customer’s domain. Seat usage has climbed for two months.'],['Slack','Ask the receiving CSM to review the handoff. A funding announcement alone can’t transfer ownership.'],['Don Zone','On approval, record the new owner, transfer date and recurring revenue so the move is visible in reporting.']]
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


$('#print').onclick=()=>window.print();
function signal(){
  const n=+$('#events').value, planned=$('#planned').checked;
  put('#amount',n.toLocaleString('en-US'));
  put('#decision',n>=80000?'No urgent call. Usage is near or above the usual range. Check whether the key events still look right.':planned?'Check the migration window first. Confirm the expected restart time and set a reminder to verify recovery.':n===0?'Reach out now. Check delivery logs and ask the technical owner whether the deployment changed.':'Investigate the drop. Compare event sources before calling so you can tell the customer which integration went quiet.');
}
$('#events').oninput=$('#planned').onchange=signal;signal();
