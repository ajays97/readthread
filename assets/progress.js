---
---
/* Read history is shared by issue ID. Each guide keeps its own path and layout. */
(function (root) {
  const legacyGroups = {{ site.data.legacy | jsonify }};
  const key = 'rt-read-issues-v1';
  let available = true;
  function lookup(name, fallback = null) {
    try { return root.localStorage.getItem(name) ?? fallback; }
    catch { available = false; return fallback; }
  }
  function store(name, value) {
    try { root.localStorage.setItem(name, value); }
    catch { available = false; }
  }
  function parse(raw) {
    try { const data = JSON.parse(raw); return Array.isArray(data) ? data : []; }
    catch { return []; }
  }
  function readAll() {
    const shared = lookup(key);
    if (shared !== null) return new Set(parse(shared));
    const old = lookup('rt-tro-progress-v2');
    const grouped = parse(lookup('rt-hickman'));
    const ids = old !== null ? parse(old) : legacyGroups.flatMap((group,i) => grouped[i] === true ? group : []);
    const migrated = new Set(ids);
    if (available) store(key, JSON.stringify([...migrated]));
    return migrated;
  }
  let read = readAll();
  function update(ids, checked) {
    if (available) read = readAll();
    for (const id of ids) checked ? read.add(id) : read.delete(id);
    store(key, JSON.stringify([...read]));
  }
  root.ReadThread = {lookup,store,update,has:id=>read.has(id),available:()=>available};
  root.addEventListener('storage', e=>{
    if (e.key === key || e.key === null) {
      read = new Set(parse(e.newValue));
      root.dispatchEvent(new Event('readthread:progress'));
    }
  });
  function recover(img) {
    if (img.src.includes('/portrait_incredible.')) img.src = img.src.replace('/portrait_incredible.','/portrait_xlarge.');
    else {
      img.hidden = true;
      const fallback = img.parentElement.querySelector('.cover-fallback');
      if (fallback) fallback.hidden = false;
    }
  }
  document.querySelectorAll('img').forEach(img=>{
    img.addEventListener('error',()=>recover(img));
    if (img.complete && !img.naturalWidth) recover(img);
  });
  function showProgress() {
    for (const card of document.querySelectorAll('.catalog-entry')) {
      const path = lookup('rt-'+card.dataset.preference+'-route','maximum');
      const choices = [...card.querySelectorAll('[data-ids]')];
      const chosen = choices.find(c=>c.dataset.route===path) || choices.at(-1);
      const ids = chosen.dataset.ids.split(' ');
      const done = ids.filter(id=>read.has(id)).length;
      const pct = Math.round(done / ids.length * 100);
      const next = ids.find(id=>!read.has(id));
      const progress = card.querySelector('.home-progress');
      progress.hidden = !done;
      progress.querySelector('span').textContent = done+' / '+ids.length+' issues read · '+pct+'% complete';
      progress.querySelector('.home-progress-fill').style.width = pct+'%';
      const link = card.querySelector('.open-guide');
      link.hash = done && next ? 'issue-'+next : 'reading-order';
      link.textContent = done && next ? 'Continue reading ↗' : 'Open reading order ↗';
    }
  }
  showProgress();
  root.addEventListener('readthread:progress',showProgress);
  root.addEventListener('pageshow',e=>{if(e.persisted && available){read=readAll();root.dispatchEvent(new Event('readthread:progress'));}});
})(window);
