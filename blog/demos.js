const cash=n=>'$'+n.toLocaleString('en-US');
if($('#grad')){
const tiles=$('.squares');
tiles.innerHTML=series(10,()=>'<b></b>');
function graduation(){
  const n=+$('#grad').value;put('#gradnum',n+' of 10');put('#kept',cash((10-n)*5000));put('#moved',cash(n*5000));
  Array.from(tiles.children).forEach((tile,i)=>tile.classList.toggle('moved',i>=10-n));
}
$('#grad').oninput=graduation;graduation();
}
if($('.plot')){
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
}
if($('#roast')){
const roasts=[
 'Donal’s out of office says “limited access to email.” Apparently it said nothing about the support queue.',
 'Somewhere on the Irish coast, a perfectly good pint is waiting for Donal to finish checking a renewal draft.',
 'PostHog just recorded a rare event. Donal visited the inbox from a beach and still hasn’t visited the water.',
 'The handoff doc was excellent, Donal. Now give the rest of us a chance to use it.',
 'Your ticket has been reassigned to someone who isn’t wearing flip-flops. Enjoy the holiday.'
];
let roast=0;put('#roast',roasts[0]);$('#again').onclick=()=>{
  put('#roast',roasts[roast=(roast+1)%roasts.length]);
  playOnce($('#roast'),'roast-in');
};
}
