import fs from 'node:fs/promises';
const root = new URL('../../', import.meta.url);
const file = name => new URL(name, root);
const owner = 'klavinws-star';
async function get(path) {
  const res=await fetch('https://api.github.com/repos/'+owner+'/'+path,{headers:{'User-Agent':'panteleev-dev-journal','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
  if(!res.ok) throw Error(path+' HTTP '+res.status);
  return res.json();
}
const rows=[];
for(const [repo,name,filter] of [['AdShh','AdShh',''],['veresnik','Вересник',''],['klavinws-star','Профиль','&path=README.md']]){
  const [c]=await get(repo+'/commits?per_page=1'+filter);
  if(!c||!/^[a-f0-9]{40}$/.test(c.sha))throw Error('Missing commit '+repo);
  rows.push({name,kind:repo==='klavinws-star'?'Презентация':'Обновление',date:c.commit.committer.date.slice(0,10),detail:c.sha.slice(0,7),subject:c.commit.message.split('\n')[0],url:'https://github.com/'+owner+'/'+repo+'/commit/'+c.sha});
}
const [r]=await get('AdShh/releases?per_page=1');
if(r?.published_at&&/^[A-Za-z0-9._-]{1,36}$/.test(r.tag_name))rows.push({name:'AdShh',kind:'Релиз',date:r.published_at.slice(0,10),detail:r.tag_name,subject:r.name||r.tag_name,url:'https://github.com/'+owner+'/AdShh/releases/tag/'+r.tag_name});
rows.sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name)||a.kind.localeCompare(b.kind));
for(const r of rows)if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('Invalid date');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function svg(light){
  const [bg,card,line,fg,muted,accent]=light?['#f3e8df','#fcf5ee','#d8c3b9','#38282d','#765a60','#864854']:['#15181e','#1c2026','#453b38','#f4efeb','#bdc3c4','#d5ad93'];
  const h=94+rows.length*56+18;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="'+h+'" viewBox="0 0 960 '+h+'" role="img"><title>Журнал разработки</title><desc>'+esc(rows.map(r=>r.name+' '+r.kind+' '+r.detail+' '+r.date).join('; '))+'</desc><rect x="1" y="1" width="958" height="'+(h-2)+'" rx="18" fill="'+bg+'" stroke="'+line+'"/><g font-family="Segoe UI, Arial, sans-serif"><text x="32" y="36" fill="'+accent+'" font-size="12" font-weight="600" letter-spacing="3">PANTELEEV. / DEV LOG</text><text x="32" y="71" fill="'+fg+'" font-size="27" font-weight="600">Журнал разработки</text><text x="928" y="70" fill="'+muted+'" text-anchor="end" font-size="15">GitHub · UTC</text>'+rows.map((r,i)=>{
    const y=94+i*56;
    return '<rect x="26" y="'+y+'" width="908" height="46" rx="9" fill="'+card+'"/><circle cx="45" cy="'+(y+23)+'" r="4" fill="'+accent+'"/><text x="61" y="'+(y+29)+'" fill="'+fg+'" font-size="19" font-weight="600">'+esc(r.name)+'</text><text x="294" y="'+(y+29)+'" fill="'+muted+'" font-size="17">'+esc(r.kind)+'</text><text x="615" y="'+(y+29)+'" fill="'+accent+'" font-family="Consolas, monospace" font-size="16">'+esc(r.detail)+'</text><text x="916" y="'+(y+29)+'" fill="'+muted+'" text-anchor="end" font-size="16">'+r.date+'</text>';
  }).join('')+'</g></svg>\n';
}
function mobileSvg(light){
 const [bg,card,line,fg,muted,accent]=light?['#f3e8df','#fcf5ee','#d8c3b9','#38282d','#765a60','#864854']:['#15181e','#1c2026','#453b38','#f4efeb','#bdc3c4','#d5ad93'];
 const h=16+rows.length*116;
 function splitSubject(s){let words=String(s).replace(/\s+/g,' ').split(' '),out=[''];for(let word of words){let i=out.length-1;if((out[i]+' '+word).trim().length>31&&out[i]){if(i===1){out[i]=out[i].replace(/[.…]+$/,'')+'…';break}out.push('')}out[out.length-1]+=(out.at(-1)?' ':'')+word.slice(0,31)}return out}
 return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="'+h+'" viewBox="0 0 480 '+h+'"><title>Последние обновления</title><style>@media(prefers-reduced-motion:reduce){.motion{display:none}}</style><rect x="1" y="1" width="478" height="'+(h-2)+'" rx="14" fill="'+bg+'" stroke="'+line+'"/><path d="M22 30V'+(h-86)+'" stroke="'+line+'" stroke-width="2"/>'+rows.map((r,i)=>{
 const y=8+i*116,sub=splitSubject(r.subject||r.kind);
 return '<circle cx="22" cy="'+(y+22)+'" r="5" fill="'+accent+'"/>'+(i===0?'<circle class="motion" cx="22" cy="'+(y+22)+'" r="6" stroke="'+accent+'" fill="none"><animate attributeName="r" values="6;11;6" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0;.9" dur="3s" repeatCount="indefinite"/></circle>':'')+'<rect x="38" y="'+y+'" width="434" height="108" rx="9" fill="'+card+'"/><g font-family="Segoe UI,Arial,sans-serif"><text x="50" y="'+(y+27)+'" font-size="24" font-weight="600" fill="'+fg+'">'+esc(r.name)+'</text><text x="459" y="'+(y+25)+'" font-size="19" text-anchor="end" fill="'+muted+'">'+r.date+'</text>'+sub.map((x,j)=>'<text x="50" y="'+(y+54+j*22)+'" font-size="20" fill="'+fg+'">'+esc(x)+'</text>').join('')+'<text x="50" y="'+(y+99)+'" font-size="17" fill="'+accent+'">'+esc(r.kind+' · '+r.detail)+'</text></g>';
 }).join('')+'</svg>\n';
}
const start='<!-- DEV-JOURNAL:START -->',end='<!-- DEV-JOURNAL:END -->';
const readme=await fs.readFile(file('README.md'),'utf8');
if(readme.split(start).length!==2||readme.split(end).length!==2||readme.indexOf(start)>readme.indexOf(end))throw Error('Invalid markers');
const labels={'030903b':'Галерея интерфейсов и дизайн-система','157e6dd':'Схемы аудиодвижка и руководство','c6e297b':'Мобильные карточки трёх проектов','0a1f7c9':'Навигация и описания проектов','v2.0.0-rc.1':'Предварительный релиз 2.0 RC 1'};
const safe=s=>String(s).replace(/[\[\]\r\n\\]/g,' ').replace(/</g,'‹').replace(/>/g,'›');
const table=rows.map(r=>'**'+r.name+'** · '+new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'short',timeZone:'UTC'}).format(new Date(r.date+'T00:00:00Z'))+'<br>\n['+safe(labels[r.detail]||r.subject)+']('+r.url+')').join('\n\n');
const next=readme.split(start)[0]+start+'\n\n'+table+'\n\n'+end+readme.split(end)[1];
for(const [name,content] of [['assets/dev-journal-dark.svg',svg(false)],['assets/dev-journal-light.svg',svg(true)],['assets/dev-journal-mobile-dark.svg',mobileSvg(false)],['assets/dev-journal-mobile-light.svg',mobileSvg(true)],['README.md',next]])await fs.writeFile(file(name),content,'utf8');
console.log(JSON.stringify(rows,null,2));
