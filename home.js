(function(){
  const d=window.ReadThread;
  document.getElementById('max-count').textContent=d.routeItems('maximum').length+' issues ·';
  try {
    const saved=JSON.parse(localStorage.getItem('rt-tro-progress-v2')||'[]');
    const route=localStorage.getItem('rt-tro-route')||'maximum';
    const items=d.routeItems(Object.hasOwn(d.routes,route)?route:'maximum');
    const done=items.filter(i=>saved.includes(i.id)).length;
    if(done>0){const el=document.getElementById('home-progress');el.hidden=false;el.textContent=done+' / '+items.length+' issues read · '+Math.round(done/items.length*100)+'% complete';}
  } catch {}
})();
