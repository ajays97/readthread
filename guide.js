(function(){
  const d=window.ReadThread, progressKey='rt-tro-progress-v2', routeKey='rt-tro-route';
  const $=id=>document.getElementById(id);
  const create=(tag,cls,text)=>{ const node=document.createElement(tag); if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node; };
  const read=new Set();
  const known=new Set(d.allItems.map(i=>i.id));
  let route='maximum', storage=true, openIds=new Set(), query='', unread=false, filterActive=false;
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
  } catch {storage=false;}
  function save(){try{localStorage.setItem(progressKey,JSON.stringify([...read]));localStorage.setItem(routeKey,route);}catch{storage=false;} $('storage-note').textContent=storage?'Saved on this device.':'Progress cannot be saved in this browser.';}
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
  function openFirst(){const p=active().find(p=>getIssue(p))||active()[0];if(p)openIds.add(p.id);}
  function renderNav(){
    $('phase-nav').replaceChildren();
    active().forEach((p,index)=>{
      const a=create('a','phase-link');a.href='#phase-'+p.id;const label=create('span','phase-link-title');label.append(create('span','mono index',String(index+1).padStart(2,'0')),create('span','',p.title));a.append(label,create('span','mono nav-count',count(p.items)+'/'+p.items.length));a.addEventListener('click',e=>{e.preventDefault();jumpTo(p.id);});$('phase-nav').append(a);
    });
  }
  function matches(item){const haystack=[item.title,item.year,'#'+item.displayNumber,item.note].join(' ').toLowerCase();return (!unread||!read.has(item.id))&&(!query||query.split(/\s+/).every(token=>haystack.includes(token)));}
  function makeRow(item,seq,group){
    const li=create('li','issue-row'+(read.has(item.id)?' is-read':''));li.dataset.issue=item.id;li.id='issue-'+item.id;
    const label=create('label','issue-label');const check=create('input','issue-check');check.type='checkbox';check.checked=read.has(item.id);check.setAttribute('aria-label','Mark '+item.title+' ('+item.year+') #'+item.displayNumber+' as read');
    const idx=create('span','issue-index mono',String(seq).padStart(2,'0'));const body=create('span','issue-body');const title=create('span','issue-title',item.title+(item.key==='triumph'?' (graphic novel)':' #'+item.displayNumber));const year=create('span','issue-year',item.year+' series');body.append(title,year);if(item.note)body.append(create('span','issue-note',item.note));
    label.append(check,idx,body);li.append(label);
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
    const content=create('div','phase-body');content.append(create('p','phase-intro',p.intro));if(p.edition)content.append(create('p','edition-note',p.edition));const list=create('ol','issue-list');shown.forEach(item=>list.append(makeRow(item,offset+p.items.indexOf(item)+1,extra)));content.append(list);el.append(content);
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
  function render(){renderRoutes();renderNav();renderOrder();renderExtras();updateProgress();}
  $('resume').addEventListener('click',e=>{const id=$('resume').dataset.phase;if(id){e.preventDefault();jumpTo(id,$('resume').dataset.issue);}});
  $('reset').addEventListener('click',()=>{if(confirm('Clear every saved reading checkbox for this guide, including optional reads?')){read.clear();save();render();}});
  $('issue-search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();filterActive=!!query||unread;renderOrder();});
  $('unread-only').addEventListener('change',e=>{unread=e.target.checked;filterActive=!!query||unread;renderOrder();});
  $('expand-all').addEventListener('click',()=>{const els=[...$('reading-list').querySelectorAll('details')];const open=!els.every(e=>e.open);els.forEach(e=>{e.open=open;if(open)openIds.add(e.dataset.phase);else openIds.delete(e.dataset.phase);});updateExpandButton();});
  openFirst();render();renderCast();
})();
