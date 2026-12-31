(function(){
  const key='rt-theme';
  const media=window.matchMedia('(prefers-color-scheme: light)');
  let preference='dark';
  try { const saved=localStorage.getItem(key); if(['dark','light','system'].includes(saved)) preference=saved; } catch {}
  const control=document.getElementById('theme');
  const apply=()=>{ document.documentElement.dataset.theme=preference==='system'?(media.matches?'light':'dark'):preference; if(control) control.value=preference; };
  apply();
  control?.addEventListener('change',()=>{preference=control.value;try{localStorage.setItem(key,preference)}catch{}apply()});
  media.addEventListener?.('change',()=>{if(preference==='system')apply()});
})();
