(function(){
  const cards = [...document.querySelectorAll('.catalog-entry')];
  const groups = document.querySelectorAll('.universe-group');
  const normalize = text => text.toLowerCase().replace(/[’']/g,'');
  document.getElementById('guide-search').addEventListener('input',e=>{
    const tokens = normalize(e.target.value.trim()).split(/\s+/);
    let found = 0;
    for (const card of cards) {
      card.hidden = !tokens.every(token=>normalize(card.dataset.search).includes(token));
      if (!card.hidden) found++;
    }
    groups.forEach(group=>group.hidden = !group.querySelector('.catalog-entry:not([hidden])'));
    document.getElementById('guide-count').textContent = found+' guide'+(found===1?'':'s');
    document.getElementById('no-guides').hidden = found!==0;
  });
})();
