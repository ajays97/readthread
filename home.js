(function(){
  const d=window.ReadThread,covers=window.ReadThreadCovers||{};
  const $=id=>document.getElementById(id);
  $('max-count').textContent=d.routeItems('maximum').length;
  try {
    const saved=JSON.parse(localStorage.getItem('rt-tro-progress-v2')||'[]');
    const route=localStorage.getItem('rt-tro-route')||'maximum';
    const items=d.routeItems(Object.hasOwn(d.routes,route)?route:'maximum');
    const done=items.filter(i=>saved.includes(i.id)).length;
    if(done>0){const pct=Math.round(done/items.length*100);$('home-progress').hidden=false;$('home-progress-text').textContent=done+' / '+items.length+' issues read · '+pct+'% complete';$('home-progress-fill').style.width=pct+'%';$('open-guide').textContent=done===items.length?'Open reading order ↗':'Continue reading ↗';const next=items.find(i=>!saved.includes(i.id));if(next)$('open-guide').href='time-runs-out.html#issue-'+next.id;}
  } catch {}
  const searchable=['Time Runs Out','Marvel','Hickman','Avengers','Fantastic Four','Illuminati','Secret Wars',...d.cast.map(c=>c.name+' '+c.alias)].join(' ').toLowerCase();
  $('guide-search').addEventListener('input',e=>{
    const found=e.target.value.trim().toLowerCase().split(/\s+/).every(q=>searchable.includes(q));
    $('guide-card').hidden=!found;$('no-guides').hidden=found;$('guide-count').textContent=found?'1 guide':'0 guides';$('chapters').hidden=!found;
  });
  const ids=['origins','fractures','fantastic','ultimate','everything','infinity','perfect-world','tro1'];
  for(const id of ids){
    const p=d.phases.find(x=>x.id===id);if(!p)continue;
    const anchor=document.createElement('a');anchor.href='time-runs-out.html#phase-'+p.id;anchor.className='chapter-card panel';
    const image=document.createElement('div');image.className='chapter-art';
    for(const item of p.items.slice(0,3)){
      const meta=covers[item.id];if(!meta?.cover)continue;
      const img=document.createElement('img');img.src=meta.cover;img.addEventListener('error',()=>{if(img.src.includes('/portrait_incredible.'))img.src=img.src.replace('/portrait_incredible.','/portrait_xlarge.');else img.hidden=true;});img.alt=item.title+' #'+item.displayNumber+' cover';img.loading='lazy';img.decoding='async';img.width=108;img.height=162;image.append(img);
    }
    const title=document.createElement('strong');title.textContent=p.title;
    const count=document.createElement('span');count.className='mono muted';count.textContent=p.items.length+' issues';
    const info=document.createElement('div');info.className='chapter-info';info.append(title,count);anchor.append(image,info);$('chapter-preview').append(anchor);
  }
})();
