(function(){
  const state = window.ReadThread;
  const byId = id=>document.getElementById(id);
  const prefix = 'rt-'+byId('main').dataset.preference+'-';
  const routes = [...document.querySelectorAll('[data-route]')];
  let route = routes.find(b=>b.dataset.route===state.lookup(prefix+'route')) || routes[0];
  const list = byId('reading-list');
  const search = byId('issue-search');
  const unread = byId('unread-only');
  const select = byId('phase-select');
  const expand = byId('expand-all');
  const market = byId('amazon-market');
  const sequence = n=>String(n).padStart(2,'0');
  const chapters = [...document.querySelectorAll('details.phase')].map(el=>{
    const rows = [...el.querySelectorAll('.issue-row')].map(row=>({
      id:row.dataset.issue, el:row, index:row.querySelector('.issue-index'),
      checkbox:row.querySelector('input'), search:row.querySelector('.issue-body').textContent.toLowerCase()
    }));
    return {el,rows,id:el.dataset.phase,level:el.dataset.level,extra:!list.contains(el),
      title:el.querySelector('.phase-title').textContent, count:el.querySelector('.phase-count'),
      index:el.querySelector('.phase-num'), expanded:el.open};
  });
  const all = chapters.flatMap(p=>p.rows);
  let active = [], order = [], filtered = false;
  function updateExpand(){
    const visible = active.filter(p=>!p.el.hidden);
    expand.disabled = visible.length===0;
    expand.textContent = visible.length && visible.every(p=>p.el.open) ? 'Collapse all' : 'Expand all';
  }
  function filter(){
    const tokens = search.value.trim().toLowerCase().split(/\s+/);
    filtered = !!search.value.trim() || unread.checked;
    for (const p of active) {
      for (const row of p.rows) row.el.hidden = (unread.checked && state.has(row.id)) || !tokens.every(t=>row.search.includes(t));
      p.el.hidden = p.rows.every(row=>row.el.hidden);
      p.el.open = filtered || p.expanded;
    }
    byId('empty').hidden = active.some(p=>!p.el.hidden);
    updateExpand();
  }
  function progress(){
    for (const row of all) {
      row.checkbox.checked = state.has(row.id);
      row.el.classList.toggle('is-read',row.checkbox.checked);
    }
    for (const p of chapters) {
      const done = p.rows.filter(r=>state.has(r.id)).length;
      p.count.textContent = done+' / '+p.rows.length;
      if (p.navCount) p.navCount.textContent = done+'/'+p.rows.length;
    }
    const done = order.filter(r=>state.has(r.id)).length;
    const pct = Math.round(100*done/order.length);
    byId('progress-percent').textContent = pct+'%';
    byId('progress-label').textContent = done+' of '+order.length+' issues read';
    byId('progress-fill').style.width = pct+'%';
    byId('progress').setAttribute('aria-valuenow',pct);
    const next = order.find(r=>!state.has(r.id));
    const resume = byId('resume');
    resume.textContent = next ? 'Continue reading ↗' : 'Read the continuation ↗';
    resume.hash = next ? next.el.id : 'extra-reading';
    byId('storage-note').textContent = state.available() ? 'Saved on this device.' : 'Progress cannot be saved in this browser.';
    if (unread.checked) filter();
  }
  function choose(button,persist=true){
    route = button;
    if (persist) state.store(prefix+'route',button.dataset.route);
    routes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const levels = button.dataset.levels.split(',');
    active = chapters.filter(p=>!p.extra && levels.includes(p.level));
    order = active.flatMap(p=>p.rows);
    byId('route-summary').textContent = button.querySelector('.route-description').textContent;
    byId('route-total').textContent = order.length+' issues';
    const nav = byId('phase-nav');
    nav.replaceChildren();
    select.replaceChildren(new Option('Jump to a chapter',''));
    for (const p of chapters) if (!p.extra) p.el.hidden = !active.includes(p);
    active.forEach((p,i)=>{
      p.index.textContent = sequence(i+1);
      const name = p.index.textContent+' · '+p.title;
      select.add(new Option(name,p.el.id));
      const link = document.createElement('a');
      link.className = 'phase-link';
      link.href = '#'+p.el.id;
      const title = document.createElement('span');
      title.className = 'phase-link-title';
      title.textContent = name;
      p.navCount = document.createElement('span');
      p.navCount.className = 'mono nav-count';
      link.append(title,p.navCount);
      nav.append(link);
    });
    order.forEach((row,i)=>row.index.textContent=sequence(i+1));
    filter();
    progress();
  }
  function follow(hash){
    const target = byId(hash.slice(1));
    const chapter = chapters.find(p=>p.el===target || p.rows.some(r=>r.el===target));
    if (!chapter) return;
    if (!chapter.extra && !active.includes(chapter)) choose(routes.find(b=>b.dataset.levels.split(',').includes(chapter.level)));
    search.value = '';
    unread.checked = false;
    chapter.expanded = chapter.el.open = true;
    filter();
    target.scrollIntoView({block:'start'});
    if (target!==chapter.el) target.querySelector('input').focus({preventScroll:true});
  }
  function view(mode){
    document.documentElement.dataset.issueView = mode;
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
  }
  function applyMarket(){
    const host = market.selectedOptions[0].dataset.host;
    document.querySelectorAll('a[data-retail]').forEach(a=>{a.hostname=host;});
  }
  for (const p of chapters) {
    p.el.addEventListener('toggle',()=>{
      if (!filtered || p.extra) p.expanded = p.el.open;
      updateExpand();
    });
  }
  document.addEventListener('change',e=>{
    if (!e.target.matches('.issue-check')) return;
    state.update([e.target.closest('.issue-row').dataset.issue],e.target.checked);
    progress();
  });
  document.addEventListener('click',e=>{
    const link = e.target.closest('a[href^="#phase-"],a[href^="#issue-"]');
    if (!link || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    if (link.hash===location.hash) {e.preventDefault();follow(link.hash);}
  });
  window.addEventListener('hashchange',()=>follow(location.hash));
  window.addEventListener('readthread:progress',progress);
  routes.forEach(button=>button.addEventListener('click',()=>choose(button)));
  search.addEventListener('input',filter);
  unread.addEventListener('change',filter);
  select.addEventListener('change',()=>{
    if (!select.value) return;
    const hash = '#'+select.value;
    if (location.hash===hash) follow(hash); else location.hash = hash;
    select.value = '';
  });
  expand.addEventListener('click',()=>{
    const open = !active.filter(p=>!p.el.hidden).every(p=>p.el.open);
    for (const p of active) if (!p.el.hidden) p.expanded = p.el.open = open;
    updateExpand();
  });
  const fileInput = byId('progress-file');
  const status = byId('transfer-status');
  const guideId = byId('main').dataset.preference;
  byId('export-progress').addEventListener('click',()=>{
    const issues = all.map(row=>row.id).filter(state.has);
    const data = JSON.stringify({format:'readthread-v1',guide:guideId,issues});
    const url = URL.createObjectURL(new Blob([data],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'readthread-'+guideId+'.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    status.textContent = 'Backup created with '+issues.length+' read '+(issues.length===1?'issue.':'issues.');
  });
  byId('import-progress').addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',async()=>{
    const file = fileInput.files[0];
    if (!file) return;
    fileInput.value = '';
    try {
      if (file.size > 1024*1024) throw new Error();
      const data = JSON.parse(await file.text());
      const known = new Set(all.map(row=>row.id));
      if (data?.format!=='readthread-v1' || data.guide!==guideId ||
          !Array.isArray(data.issues) || !data.issues.every(id=>known.has(id))) throw new Error();
      const added = [...new Set(data.issues)].filter(id=>!state.has(id));
      state.update(added,true);
      progress();
      status.textContent = added.length ? 'Added '+added.length+' read '+(added.length===1?'issue.':'issues.') : 'No new issues to add.';
    } catch {
      status.textContent = 'Choose a valid ReadThread backup for this guide.';
    }
  });
  byId('reset').addEventListener('click',()=>{
    if (confirm('Clear all checks in this guide, including optional reads? Shared issues will also be unchecked in other guides.')) {
      state.update(all.map(r=>r.id),false);
      progress();
    }
  });
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
    view(b.dataset.view);
    state.store(prefix+'view',b.dataset.view);
  }));
  const region = state.lookup('rt-amazon-market','in');
  if ([...market.options].some(o=>o.value===region)) market.value = region;
  market.addEventListener('change',()=>{state.store('rt-amazon-market',market.value);applyMarket();});
  applyMarket();
  view(state.lookup(prefix+'view')==='covers'?'covers':'timeline');
  choose(route,false);
  follow(location.hash);
})();
