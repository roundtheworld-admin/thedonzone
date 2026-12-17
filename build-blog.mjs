// Run with Node.js from anywhere. Only HTML in blog/ is generated.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=f=>readFileSync(f,'utf8');
const home=read('index.html');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const entries=readdirSync('posts').filter(n=>/^[a-z0-9-]+\.md$/.test(n)).map(file=>{
  const raw=read('posts/'+file).trim().replaceAll('\r','');
  const [meta,...blocks]=raw.split(/\n\s*\n/);
  const chunks=blocks.join('\n\n').split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/gm)
    .flatMap(b=>b.startsWith('```')?[b]:b.split(/\n\s*\n/)).map(b=>b.trim()).filter(Boolean);
  const m=Object.fromEntries(meta.split('\n').map(line=>{
    const i=line.indexOf(':');
    if(i<=0)throw Error('Check metadata in '+file);
    return [line.slice(0,i).toLowerCase(),line.slice(i+1).trim()];
  }));
  if(m.draft==='true')return {draft:'true'};
  for(const key of ['title','category','summary'])if(!m[key])throw Error('Missing '+key+' in '+file);
  if(m.date&&!/^\d{4}-\d{2}-\d{2}$/.test(m.date))throw Error('Use YYYY-MM-DD in '+file);
  if(m.cover&&!['peaks','branching'].includes(m.cover)&&!existsSync('blog/'+m.cover))throw Error('Missing cover for '+file);
  const minutes=Math.max(1,Math.ceil(chunks.join(' ').split(/\s+/).length/220));
  return {...m,slug:file.slice(0,-3),chunks,minutes};
}).filter(p=>p.draft!=='true').sort((a,b)=>(b.date||'').localeCompare(a.date||'')||Number(b.order||0)-Number(a.order||0));
const page=(prefix,title,desc,body,post=false)=>{
  const head=home.split('<main>')[0].replace(/<link rel="canonical"[^>]*>\n?/g,'').replace(/<meta (?:property="og:|name="twitter:)[^>]*>\n?/g,'')
   .replace(/<title>.*<\/title>/,'<title>'+esc(title==='The Dón Zone'?title:title+' · The Dón Zone')+'</title>')
   .replace(/<meta name="description".*>/,'<meta name="description" content="'+esc(desc)+'">')
   .replace('href="mark.svg"','href="'+prefix+'mark.svg"')
   .replace('href="style.css','href="'+prefix+'style.css')
   .replace('href="#overview">Skip','href="#content">Skip')
   .replace('href="#overview" class="brand"','href="'+prefix+'index.html" class="brand"')
   .replace('href="#overview" aria-current="page"','href="'+prefix+'index.html"')
   .replace('href="blog/index.html"','href="'+prefix+'blog/index.html" aria-current="page"')
   .replace('aria-label="Dónal Woods, résumé"','aria-label="The Dón Zone"')
   .replace('</svg>Dónal Woods</a>','</svg>The Dón Zone</a>')
   .replace("get('mode')==='don-zone'","get('mode')!=='classic'");
  const item=post?entries.find(p=>p.title===title):entries[0];
  const url='https://thedonzone.com/blog/'+(post?item.slug+'/':'');
  const image=item.cover&&!['branching','peaks'].includes(item.cover)?new URL(item.cover,'https://thedonzone.com/blog/').href:'https://thedonzone.com/cobalt.jpg';
  const shareImage=image.endsWith('.svg') && existsSync('blog/'+item.cover.replace(/\.svg$/,'.png'))?image.replace(/\.svg$/,'.png'):image;
  const social='<link rel="canonical" href="'+url+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:type" content="'+(post?'article':'website')+'"><meta property="og:image" content="'+esc(shareImage)+'"><meta name="twitter:card" content="summary_large_image">';
  return head.replace('</head>',social+'\n</head>')+'<main id="content">'+body+'</main>\n<footer><div class="wrap"><a href="'+prefix+'index.html">Dónal Woods</a><a href="'+(post?'../index.html':'#content')+'">'+(post?'All posts':'Back to top')+'</a></div></footer>\n<script src="'+prefix+'shared.js?v=duo1"></script>\n'+(post?'<script src="../../year.js"></script><script src="../demos.js?v=scales1"></script>':'')+'</body></html>\n';
};
const mascot=home.match(/<svg [^>]*class="dragon".*?<\/svg>/)?.[0] || '<img alt="" src="../mark.svg">';
function cover(p,dir=''){
  if(['branching','peaks'].includes(p.cover))return '<span class="graphic '+p.cover+'" aria-hidden="true"></span>';
  if(!p.cover)return '<span class="placeholder-art" aria-hidden="true">'+mascot+'</span>';
  const art=/^images\/(newsroom|studio|beach)\.svg$/.test(p.cover);
  return '<img '+(art?'class="cast-art" ':'')+'src="'+dir+esc(p.cover)+'" alt="'+esc(p.alt||'')+'">';
}
const meta=p=>'<span class="byline"><b>'+esc(p.category)+'</b>'+(p.date?' · <time datetime="'+p.date+'">'+new Date(p.date+'T12:00:00Z').toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})+'</time>':'')+' · '+p.minutes+' min read</span>';
const link=p=>p.slug+'/index.html';
if(!entries.length)throw Error('Keep at least one public article.');
const [featured,...rest]=entries;
const intro='AI experiments, side projects and notes on what I’m building.';
const content='<div class="wrap journal"><h1>The Dón Zone<span class="period">.</span></h1><p class="lead">'+intro+'</p>'+
  '<a class="featured" href="'+link(featured)+'"><div class="cover">'+cover(featured)+'</div><div class="featureCopy">'+meta(featured)+'<h2>'+esc(featured.title)+'</h2><p>'+esc(featured.summary)+'</p><span class="read">Read post</span></div></a>'+
  '<h2 class="more">More posts</h2><div class="postlist">'+rest.map(p=>'<a class="postrow" href="'+link(p)+'"><div class="cover">'+cover(p)+'</div><div>'+meta(p)+'<h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p></div></a>').join('')+'</div></div>';
writeFileSync('blog/index.html',page('../','The Dón Zone',intro,content));
function inline(s){
  return esc(s).replace(/\[([^\]]+)\]\(((?:https?:\/\/|\.\.?\/|\/|#)[^)\s]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
function render(chunk){
  if(chunk.startsWith('```'))return '<pre><code>'+esc(chunk.split('\n').slice(1,-1).join('\n'))+'</code></pre>';
  const img=chunk.match(/^!\[([^\]]+)\]\(([^)]+)\)(?:\n(.+))?$/);
  if(img){
    if(!/^[a-zA-Z0-9_./-]+$/.test(img[2])||img[2].includes('..')||!existsSync('blog/'+img[2]))throw Error('Check image path '+img[2]);
    return '<figure><img alt="'+esc(img[1])+'" src="../'+esc(img[2])+'" loading="lazy">'+(img[3]?'<figcaption>'+inline(img[3])+'</figcaption>':'')+'</figure>';
  }
  const tag=chunk.match(/^\[demo:(graduation|annualization|roast)\]$/);
  if(tag)return read('posts/'+tag[1]+'.html');
  if(chunk.startsWith('## '))return '<h2>'+inline(chunk.slice(3))+'</h2>';
  if(chunk.startsWith('> '))return '<blockquote>'+inline(chunk.slice(2))+'</blockquote>';
  if(chunk.startsWith('- '))return '<ul>'+chunk.split(/\n- /).map((v,i)=>'<li>'+inline(i?v:v.slice(2))+'</li>').join('')+'</ul>';
  return '<p>'+inline(chunk)+'</p>';
}
entries.forEach((p,i)=>{
  const next=entries[(i+1)%entries.length];
  const content='<article class="post"><a class="breadcrumb" href="../index.html">All posts</a><div class="postHead">'+meta(p)+'<h1>'+esc(p.title)+'</h1><p>By Dónal Woods</p></div>'+
    (p.cover?'<div class="cover">'+cover(p,'../')+'</div>':'')+p.chunks.map(render).join('\n')+
    '<a class="next" href="../'+link(next)+'"><span>Read next</span><strong>'+esc(next.title)+'</strong></a></article>';
  mkdirSync('blog/'+p.slug,{recursive:true});
  writeFileSync('blog/'+link(p),page('../../',p.title,p.summary,content,true));
});
console.log('Built '+entries.length+' posts and blog/index.html');

