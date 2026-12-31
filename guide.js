(function(){
  const d=window.ReadThread, covers=window.ReadThreadCovers||{}, retail=window.ReadThreadRetail, progressKey='rt-tro-progress-v2', routeKey='rt-tro-route', viewKey='rt-tro-view';
  const $=id=>document.getElementById(id);
  const create=(tag,cls,text)=>{ const node=document.createElement(tag); if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node; };
  const read=new Set();
  const known=new Set(d.allItems.map(i=>i.id));
  let route='maximum', storage=true, openIds=new Set(), query='', unread=false, filterActive=false, view='timeline', region='in';
  // Old site stored one boolean per grouped row. Migrate by the original row order.
  const oldGroups=[
    ['f4','570-588'],['ff','1-11'],
    ['na','1-3'],['av','1-4'],['na','4'],['av','5'],['na','5-6'],['av','6-13'],['na','7'],['av','14-17'],['na','8'],['inf','1'],['av','18'],['na','9'],['inf','2'],['av','19'],['na','10'],['inf','3'],['av','20'],['inf','4'],['av','21'],['na','11'],['inf','5'],['av','22-23'],['inf','6'],['na','12-15'],['av','24-28'],['na','16-17'],['av','29-34'],['na','18-23'],
    ['av','35'],['na','24'],['av','36'],['na','25'],['av','37'],['na','26'],['av','38'],['na','27'],['av','39'],['na','28'],['av','40'],['na','29'],['av','41'],['na','30'],['av','42'],['na','31'],['na','32'],['av','43'],['na','33'],['av','44'],
    ...Array.from({length:9},(_,i)=>['sw',String(i+1)])
  ];
  try {
    const s=localStorage.getItem(progressKey);
    if(s){const parsed=JSON.parse(s); if(Array.isArray(parsed))parsed.filter(id=>known.has(id)).forEach(id=>read.add(id));}
    else {
      const old=JSON.parse(localStorage.getItem('rt-hickman')||'[]');
      if(Array.isArray(old))oldGroups.forEach(([k,n],i)=>{if(old[i]===true)d.issues(k,n).forEach(item=>read.add(item.id));});
      localStorage.setItem(progressKey, JSON.stringify([...read]));
    }
    const r=localStorage.getItem(routeKey); if(Object.hasOwn(d.routes,r))route=r;
    if(localStorage.getItem(viewKey)==='covers')view='covers';
    const savedRegion=localStorage.getItem('rt-amazon-market');if(retail&&Object.hasOwn(retail.markets,savedRegion))region=savedRegion;
  } catch {storage=false;}
  function save(){try{localStorage.setItem(progressKey,JSON.stringify([...read]));localStorage.setItem(routeKey,route);localStorage.setItem(viewKey,view);}catch{storage=false;} $('storage-note').textContent=storage?'Saved on this device.':'Progress cannot be saved in this browser.';}
  const count=(items)=>items.reduce((n,i)=>n+Number(read.has(i.id)),0);
  const active=()=>d.routePhases(route);
  const getIssue=(p)=>p.items.find(i=>!read.has(i.id));
  function renderRoutes(){
    $('route-options').replaceChildren();
    for(const [key,r] of Object.entries(d.routes)){
      const b=create('button','route-choice panel');b.type='button';b.dataset.route=key;b.setAttribute('aria-pressed',String(key===route));
      const head=create('div','route-heading');head.append(create('strong','',r.name),create('span','route-dot',key===route?'✓':''));b.append(head,create('span','route-count mono',d.routeItems(key).length+' issues'),create('span','route-description',r.description));
      b.addEventListener('click',()=>{ if(key===route)return; route=key;openIds.clear();openFirst();save();render();document.querySelector('[data-route="'+key+'"]')?.focus(); });$('route-options').append(b);
    }
  }
  function openFirst(){active().forEach(p=>openIds.add(p.id));}
  function renderNav(){
    $('phase-nav').replaceChildren();
    const select=$('phase-select');select.replaceChildren(new Option('Jump to a chapter',''));
    active().forEach((p,index)=>{
      select.add(new Option(String(index+1).padStart(2,'0')+' · '+p.title,p.id));
      const a=create('a','phase-link');a.href='#phase-'+p.id;const label=create('span','phase-link-title');label.append(create('span','mono index',String(index+1).padStart(2,'0')),create('span','',p.title));a.append(label,create('span','mono nav-count',count(p.items)+'/'+p.items.length));a.addEventListener('click',e=>{e.preventDefault();jumpTo(p.id);});$('phase-nav').append(a);
    });
  }
  function matches(item){const haystack=[item.title,item.year,'#'+item.displayNumber,item.note,covers[item.id]?.published||''].join(' ').toLowerCase();return (!unread||!read.has(item.id))&&(!query||query.split(/\s+/).every(token=>haystack.includes(token)));}
  function applyRetailLink(a,spec){
    a.href=retail.link(spec,region);a.title=spec.label+' · Amazon '+retail.market(region).name+(spec.asin?' · availability varies':' · opens search results');
    a.setAttribute('aria-label',spec.label+' for '+spec.query+' on Amazon '+retail.market(region).name);
  }
  function makeRetailGroup(specs,cls='retail-links'){
    const group=create('div',cls);
    for(const spec of specs){
      const a=create('a','retail-link',spec.label+' ↗');a.target='_blank';a.rel='noopener';a.dataset.retail=JSON.stringify(spec);
      applyRetailLink(a,spec);group.append(a);
    }
    return group;
  }
  function refreshRetail(){
    document.querySelectorAll('[data-retail]').forEach(a=>applyRetailLink(a,JSON.parse(a.dataset.retail)));
  }
  function initRetail(){
    if(!retail)return;
    const select=$('amazon-market');
    for(const [id,m] of Object.entries(retail.markets))select.add(new Option('Amazon '+m.name,id));
    select.value=region;
    select.addEventListener('change',()=>{region=select.value;try{localStorage.setItem('rt-amazon-market',region);}catch{}refreshRetail();});
    document.querySelectorAll('[data-retail-collection]').forEach(el=>el.append(makeRetailGroup(retail.collectionSpecs(el.dataset.retailCollection),'collection-retail')));
  }
  function makeRow(item,seq,group){
    const li=create('li','issue-row'+(read.has(item.id)?' is-read':''));li.dataset.issue=item.id;li.id='issue-'+item.id;
    const meta=covers[item.id]||{};
    const displayTitle=item.title+(item.key==='triumph'?' (graphic novel)':' #'+item.displayNumber);
    const label=create('label','issue-label');const check=create('input','issue-check');check.type='checkbox';check.checked=read.has(item.id);check.setAttribute('aria-label','Mark '+displayTitle+' ('+item.year+' series) as read');
    const idx=create('span','issue-index mono',String(seq).padStart(2,'0'));
    const marker=create('div','issue-marker');marker.append(idx);
    const art=create(meta.url?'a':'div','issue-art');
    if(meta.url){art.href=meta.url;art.target='_blank';art.rel='noopener';art.setAttribute('aria-label','View '+displayTitle+' issue details');}
    const fallback=create('span','cover-fallback');fallback.append(create('span','mono','MARVEL'),create('strong','',item.title),create('span','mono',item.key==='triumph'?'1989':'#'+item.displayNumber),create('span','fallback-note','Cover unavailable'));art.append(fallback);
    if(meta.cover){const img=create('img','issue-cover');img.alt=displayTitle+' cover'+(meta.coverNote?' ('+meta.coverNote+')':'');img.width=216;img.height=324;img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>fallback.hidden=true,{once:true});img.addEventListener('error',()=>{if(img.src.includes('/portrait_incredible.')){img.src=img.src.replace('/portrait_incredible.','/portrait_xlarge.');}else{img.remove();fallback.hidden=false;}});img.src=meta.cover;art.append(img);}
    const body=create('div','issue-body');
    const title=create(meta.url?'a':'span','issue-title',displayTitle);
    if(meta.url){title.href=meta.url;title.target='_blank';title.rel='noopener';}
    body.append(title);
    const details=create('div','issue-meta');details.append(create('span','issue-year',item.year+' series'));
    if(meta.published)details.append(create('span','issue-date',meta.published));body.append(details);
    if(meta.coverNote)body.append(create('span','cover-note',meta.coverNote));
    if(item.note)body.append(create('p','issue-note',item.note));
    if(retail)body.append(makeRetailGroup(retail.issueSpecs(item)));
    const actions=create('div','issue-actions');
    label.append(check,create('span','read-label','Read'));actions.append(label);
    if(meta.read){const link=create('a','issue-read-link','Marvel Unlimited ↗');link.href=meta.read;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label','Read '+displayTitle+' on Marvel Unlimited');actions.append(link);}
    else if(meta.url){const link=create('a','issue-read-link','Edition details ↗');link.href=meta.url;link.target='_blank';link.rel='noopener';actions.append(link);}
    li.append(marker,art,body,actions);
    check.addEventListener('change',()=>{if(check.checked)read.add(item.id);else read.delete(item.id);li.classList.toggle('is-read',check.checked);save();updateProgress();updatePhaseCounts();renderNav();if(unread&&!group){const phase=li.closest('details');li.hidden=check.checked;if(!phase.querySelector('.issue-row:not([hidden])'))phase.hidden=true;$('empty').hidden=!!$('reading-list').querySelector('details:not([hidden])');}});
    return li;
  }
  function phaseDetails(p,index,offset,extra=false){
    const shown=extra?p.items:p.items.filter(matches);
    if(!shown.length)return null;
    const el=create('details','phase panel');el.id='phase-'+p.id;el.dataset.phase=p.id;el.open=extra?openIds.has(p.id):filterActive||openIds.has(p.id);
    const summary=create('summary','phase-summary');const ordinal=create('span','phase-num mono',extra?'↗':String(index+1).padStart(2,'0'));
    const titleBlock=create('span','phase-title-block');const title=create('span','phase-title',p.title);const tag=create('span','phase-tag',p.level==='maximum'?'Backstory':p.level==='saga'?'Build-up':p.level==='event'?'Main event':'Optional');titleBlock.append(title,tag);
    const countEl=create('span','mono phase-count',count(p.items)+' / '+p.items.length);countEl.dataset.count=p.id;summary.append(ordinal,titleBlock,countEl,create('span','chevron','⌄'));el.append(summary);
    const content=create('div','phase-body');content.append(create('p','phase-intro',p.intro));if(p.edition)content.append(create('p','edition-note',p.edition));if(retail){const collectionId=p.id==='secret-wars'?'secretWars':p.id;const c=retail.collections[collectionId];if(c){const row=create('div','phase-retail');row.append(create('span','muted','Collected edition:'),makeRetailGroup(retail.collectionSpecs(collectionId)));content.append(row);}}const list=create('ol','issue-list');shown.forEach(item=>list.append(makeRow(item,offset+p.items.indexOf(item)+1,extra)));content.append(list);el.append(content);
    el.addEventListener('toggle',()=>{if(el.open)openIds.add(p.id);else openIds.delete(p.id);updateExpandButton();});
    return el;
  }
  function renderOrder(){
    $('reading-list').replaceChildren();let offset=0; const ps=active();
    ps.forEach((p,index)=>{const el=phaseDetails(p,index,offset);if(el)$('reading-list').append(el);offset+=p.items.length;});
    $('empty').hidden=$('reading-list').children.length!==0;
    $('route-summary').textContent=d.routes[route].description;$('route-total').textContent=d.routeItems(route).length+' issues';
    updateExpandButton();
  }
  function renderExtras(){ $('extras').replaceChildren(); let offset=0;d.extras.forEach((p,index)=>{const el=phaseDetails(p,index,offset,true);$('extras').append(el);offset+=p.items.length;}); }
  function renderCast(){
    const root=$('cast');root.replaceChildren();
    d.cast.forEach(c=>{const card=create('article','cast-card panel');const head=create('div','cast-head');const mark=create('span','cast-initials mono',c.initials);mark.setAttribute('aria-hidden','true');const titles=create('div','');titles.append(create('h3','',c.name),create('span','muted',c.alias));head.append(mark,titles);card.append(head,create('p','character-origin',c.origin),create('p','cast-note',c.why));const a=create('a','text-link','Go to reading phase ↗');a.href='#phase-'+c.phase;a.addEventListener('click',e=>{e.preventDefault();if(!active().some(p=>p.id===c.phase)){route='maximum';save();render();}jumpTo(c.phase);});card.append(a);root.append(card);});
  }
  function updateProgress(){
    const list=d.routeItems(route), done=count(list), pct=Math.round(done/list.length*100);
    $('progress-percent').textContent=pct+'%';$('progress-label').textContent=done+' of '+list.length+' issues read';$('progress-fill').style.width=pct+'%';$('progress').setAttribute('aria-valuenow',String(pct));
    const next=active().find(p=>getIssue(p));$('resume').textContent=next?'Continue reading ↗':'Read the continuation ↗';$('resume').href=next?'#issue-'+getIssue(next).id:'#extra-reading';$('resume').dataset.phase=next?.id||'';$('resume').dataset.issue=next?getIssue(next).id:'';
    $('storage-note').textContent=storage?'Saved on this device.':'Progress cannot be saved in this browser.';
  }
  function updatePhaseCounts(){[...active(),...d.extras].forEach(p=>{const el=document.querySelector('[data-count="'+p.id+'"]');if(el)el.textContent=count(p.items)+' / '+p.items.length;});}
  function jumpTo(id,issue){
    query='';unread=false;filterActive=false;$('issue-search').value='';$('unread-only').checked=false;openIds.add(id);renderOrder();
    const target=document.getElementById('phase-'+id);if(!target)return;target.open=true;const focus=issue?document.getElementById('issue-'+issue):target;focus?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});if(issue)focus?.querySelector('input')?.focus({preventScroll:true});
  }
  function updateExpandButton(){const all=[...$('reading-list').querySelectorAll('details')];$('expand-all').textContent=all.length&&all.every(el=>el.open)?'Collapse all':'Expand all';}
  function setView(){document.documentElement.dataset.issueView=view;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));}
  function render(){renderRoutes();renderNav();renderOrder();renderExtras();updateProgress();setView();}
  $('resume').addEventListener('click',e=>{const id=$('resume').dataset.phase;if(id){e.preventDefault();jumpTo(id,$('resume').dataset.issue);}});
  $('reset').addEventListener('click',()=>{if(confirm('Clear every saved reading checkbox for this guide, including optional reads?')){read.clear();save();render();}});
  $('issue-search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();filterActive=!!query||unread;renderOrder();});
  $('unread-only').addEventListener('change',e=>{unread=e.target.checked;filterActive=!!query||unread;renderOrder();});
  $('expand-all').addEventListener('click',()=>{const els=[...$('reading-list').querySelectorAll('details')];const open=!els.every(e=>e.open);els.forEach(e=>{e.open=open;if(open)openIds.add(e.dataset.phase);else openIds.delete(e.dataset.phase);});updateExpandButton();});
  $('phase-select').addEventListener('change',e=>{const id=e.target.value;if(id){jumpTo(id);e.target.value='';}});
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;setView();save();}));
  function handleHash(){
    const hash=location.hash;
    const issueId=hash.startsWith('#issue-')?hash.slice(7):'';
    const id=hash.startsWith('#phase-')?hash.slice(7):issueId?d.phases.find(p=>p.items.some(i=>i.id===issueId))?.id:'';
    const phase=id&&d.phases.find(p=>p.id===id);
    if(!phase)return;
    if(!active().some(p=>p.id===phase.id)){route='maximum';openIds.clear();openFirst();save();render();}
    openIds.add(phase.id);
    requestAnimationFrame(()=>jumpTo(phase.id,issueId));
  }
  initRetail();openFirst();render();renderCast();handleHash();window.addEventListener('hashchange',handleHash);
})();
