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
for(const [repo,name,filter] of [['AdShh','AdShh',''],['veresnik','Вересник',''],['klavinws-star','PANTELEEV.','&path=docs%2Fpanteleev']]){
  const [c]=await get(repo+'/commits?per_page=1'+filter);
  if(!c||!/^[a-f0-9]{40}$/.test(c.sha))throw Error('Missing commit '+repo);
  rows.push({name,kind:'Обновление кода',date:c.commit.committer.date.slice(0,10),detail:c.sha.slice(0,7),url:'https://github.com/'+owner+'/'+repo+'/commit/'+c.sha});
}
const [r]=await get('AdShh/releases?per_page=1');
if(r?.published_at&&/^[A-Za-z0-9._-]{1,36}$/.test(r.tag_name))rows.push({name:'AdShh',kind:'Релиз',date:r.published_at.slice(0,10),detail:r.tag_name,url:'https://github.com/'+owner+'/AdShh/releases/tag/'+r.tag_name});
rows.sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name)||a.kind.localeCompare(b.kind));
for(const r of rows)if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('Invalid date');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function svg(light){
  const [bg,card,line,fg,muted,accent]=light?['#f3e8df','#fcf5ee','#d8c3b9','#38282d','#765a60','#864854']:['#251d25','#2e252d','#59444e','#f3e4d7','#c0a3a6','#e3b3a5'];
  const h=94+rows.length*56+18;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="'+h+'" viewBox="0 0 960 '+h+'" role="img"><title>Журнал разработки</title><desc>'+esc(rows.map(r=>r.name+' '+r.kind+' '+r.detail+' '+r.date).join('; '))+'</desc><rect x="1" y="1" width="958" height="'+(h-2)+'" rx="18" fill="'+bg+'" stroke="'+line+'"/><g font-family="Segoe UI, Arial, sans-serif"><text x="32" y="36" fill="'+accent+'" font-size="12" font-weight="600" letter-spacing="3">PANTELEEV. / DEV LOG</text><text x="32" y="71" fill="'+fg+'" font-size="27" font-weight="600">Журнал разработки</text><text x="928" y="70" fill="'+muted+'" text-anchor="end" font-size="15">GitHub · UTC</text>'+rows.map((r,i)=>{
    const y=94+i*56;
    return '<rect x="26" y="'+y+'" width="908" height="46" rx="9" fill="'+card+'"/><circle cx="45" cy="'+(y+23)+'" r="4" fill="'+accent+'"/><text x="61" y="'+(y+29)+'" fill="'+fg+'" font-size="19" font-weight="600">'+esc(r.name)+'</text><text x="294" y="'+(y+29)+'" fill="'+muted+'" font-size="17">'+esc(r.kind)+'</text><text x="615" y="'+(y+29)+'" fill="'+accent+'" font-family="Consolas, monospace" font-size="16">'+esc(r.detail)+'</text><text x="916" y="'+(y+29)+'" fill="'+muted+'" text-anchor="end" font-size="16">'+r.date+'</text>';
  }).join('')+'</g></svg>\n';
}
function workspaceSvg(mobile){
 const w=mobile?320:840, step=mobile?56:47, top=mobile?48:55, h=top+rows.length*step+9, x=mobile?27:47, end=w-15;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img"><title>Dev Journal</title><rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" rx="9" fill="#261f26" stroke="#75515c"/><path d="M10 1h'+(w-20)+'q9 0 9 9v'+(mobile?27:32)+'H1V10q0-9 9-9" fill="#50303a"/><g fill="#dca6a3"><circle cx="16" cy="21" r="3"/><circle cx="27" cy="21" r="3" opacity=".6"/><circle cx="38" cy="21" r="3" opacity=".3"/></g><text x="54" y="28" fill="#f1ded0" font-family="Georgia,serif" font-size="'+(mobile?16:22)+'" font-style="italic">Dev Journal</text><path d="M15 '+(top+11)+'v'+((rows.length-1)*step)+'" stroke="#89575e"/>'+rows.map((r,i)=>{const y=top+i*step;return '<circle cx="15" cy="'+(y+11)+'" r="3.5" fill="#b78583"/><g font-family="Arial,sans-serif"><text x="'+x+'" y="'+(y+12)+'" fill="#ecd7c9" font-size="'+(mobile?14:17)+'" font-weight="600">'+esc(r.name)+'</text><text x="'+end+'" y="'+(y+12)+'" fill="#c6a9a8" font-size="'+(mobile?11:14)+'" text-anchor="end">'+r.date+'</text><text x="'+x+'" y="'+(y+32)+'" fill="#bea6a6" font-size="'+(mobile?12:14)+'">'+esc(r.kind+' · '+r.detail)+'</text></g>'}).join('')+'</svg>\n';
}
const start='<!-- DEV-JOURNAL:START -->',end='<!-- DEV-JOURNAL:END -->';
const readme=await fs.readFile(file('README.md'),'utf8');
if(readme.split(start).length!==2||readme.split(end).length!==2||readme.indexOf(start)>readme.indexOf(end))throw Error('Invalid markers');
const table=['| Дата (UTC) | Проект | Событие |','|:--|:--|:--|',...rows.map(r=>'| '+r.date+' | '+r.name+' | ['+r.kind+' · '+r.detail+']('+r.url+') |')].join('\n');
const next=readme.split(start)[0]+start+'\n\n'+table+'\n\n'+end+readme.split(end)[1];
for(const [name,content] of [['assets/dev-journal-dark.svg',svg(false)],['assets/dev-journal-light.svg',svg(true)],['assets/workspace-v7/journal.svg',workspaceSvg(false)],['assets/workspace-v7/journal-mobile.svg',workspaceSvg(true)],['README.md',next]])await fs.writeFile(file(name),content,'utf8');
console.log(JSON.stringify(rows,null,2));
