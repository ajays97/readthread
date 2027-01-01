const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=process.env.SITE_DIR || path.join(__dirname,'..','_site');
const base=new URL(process.env.SITE_URL || 'https://ajays97.github.io/readthread/');
const html=file=>fs.readFileSync(path.join(root,file),'utf8');
const comics=require('../_data/comics.json');
const order=require('../_data/orders/time-runs-out.json');
const expand=p=>({...p,items:p.items.map(ref=>({...comics[ref.id],...ref}))});
const phases=order.phases.map(expand),extras=order.extras.map(expand);
const d={phases,extras,cast:order.cast,allItems:[...phases,...extras].flatMap(p=>p.items),
  routeItems:key=>phases.filter(p=>order.routes[key].levels.includes(p.level)).flatMap(p=>p.items)};
const guide=html('time-runs-out.html');
test('route counts and event ranges',()=>{
  const event=d.routeItems('event'), saga=d.routeItems('saga'), max=d.routeItems('maximum');
  assert.equal(event.length,20);assert.equal(saga.length,83);assert.equal(max.length,253);
  assert.deepEqual(event.filter(i=>i.key==='av').map(i=>Number(i.number)),Array.from({length:10},(_,i)=>i+35));
  assert.deepEqual(event.filter(i=>i.key==='na').map(i=>Number(i.number)),Array.from({length:10},(_,i)=>i+24));
  assert.equal(event.at(-1).id,'av-44');assert.ok(saga.every(i=>max.some(x=>x.id===i.id)));
});
test('saga is complete, excluding extra tie-ins',()=>{
  const saga=d.routeItems('saga');
  for(const [key,len] of [['av',44],['na',33],['inf',6]])assert.deepEqual(saga.filter(i=>i.key===key).map(i=>Number(i.number)),Array.from({length:len},(_,i)=>i+1));
});
test('IDs are unique, cast phases valid and extra reads separate',()=>{
  assert.equal(new Set(d.allItems.map(x=>x.id)).size,d.allItems.length);
  assert.ok(d.cast.every(c=>d.phases.some(p=>p.id===c.phase)));
  const max=d.routeItems('maximum');
  assert.ok(d.extras.flatMap(p=>p.items).every(i=>!max.some(x=>x.id===i.id)));
  assert.equal(d.extras.find(p=>p.id==='secret-wars').items.length,10);
});
test('full Fantastic Four and FF run coverage',()=>{
  const p=d.phases.find(p=>p.id==='fantastic');
  assert.deepEqual(p.items.filter(i=>i.key==='ff').map(i=>Number(i.number)),Array.from({length:23},(_,i)=>i+1));
  assert.equal(p.items.filter(i=>i.key==='f4').length,32);
  assert.ok(p.items.some(i=>i.id==='f4-605.1'));
});
test('every unique issue and extra has its own cover and catalog link',()=>{
  const covers=Object.fromEntries(d.allItems.map(i=>[i.id,comics[i.id]]));
  assert.deepEqual(Object.keys(covers).sort(),d.allItems.map(x=>x.id).sort());
  assert.equal(new Set(Object.values(covers).map(c=>c.cover)).size,d.allItems.length);
  assert.equal(new Set(Object.values(covers).map(c=>c.url)).size,d.allItems.length);
  for(const [id,c] of Object.entries(covers)){
    assert.match(c.cover,/^https:\/\/(i\.annihil\.us|images\.penguinrandomhouse\.com)\//,id);
    assert.match(c.url,/^https:\/\/(marvel\.com|prhcomics\.com)\//,id);
    assert.ok(c.published,id);
    if(id!=='triumph-1')assert.match(c.read,/^https:\/\/read\.marvel\.com\/#\/book\/\d+$/,id);
  }
  assert.match(covers['triumph-1'].coverNote,/reprint/);
  assert.match(covers['illuminati0-1'].url,/one-shot/);
  assert.notEqual(covers['illuminati0-1'].url,covers['illuminati-1'].url);
});
test('generated HTML preserves the issue order, issue-specific links and edition fallbacks',()=>{
  const rows=[...guide.matchAll(/<li class="issue-row" data-issue="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)];
  assert.deepEqual(rows.map(m=>m[1]),d.allItems.map(i=>i.id));
  for(const [,id,body] of rows){
    assert.ok(body.includes(comics[id].cover),id);
    for(const [format,category] of [['print','stripbooks'],['kindle','digital-text']]){
      const url=new URL(body.match(new RegExp('data-retail="'+format+'"[^>]*href="([^"]+)"'))[1].replaceAll('&amp;','&'));
      assert.equal(url.hostname,'www.amazon.in');
      assert.equal(url.searchParams.get('i'),category);
      assert.equal(url.searchParams.get('k'),comics[id].query);
      assert.equal(url.searchParams.has('tag'),false);
    }
  }
  assert.ok(guide.includes('/dp/B00QSDOV9E'));
  assert.ok(guide.includes('/dp/0785193731'));
  assert.match(guide,/Avengers\+Time\+Runs\+Out\+Vol\+2\+Jonathan\+Hickman&amp;i=digital-text/);
  assert.equal((guide.match(/class="cast-card panel"/g)||[]).length,15);
  assert.ok(html('hickman-avengers.html').includes('time-runs-out.html'));
});
test('generated pages have unique anchors and valid internal links under the Pages base path',()=>{
  const files=fs.readdirSync(root,{recursive:true}).filter(file=>file.endsWith('.html'));
  const pages=new Map(files.map(file=>[file,html(file)]));
  for(const [file,source] of pages){
    const address=new URL(file.replace(/index\.html$/,''),base);
    const canonical=source.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if(file==='hickman-avengers.html'){
      assert.equal(new URL(canonical,address).href,new URL('time-runs-out.html',base).href);
    }else{
      assert.equal(canonical,address.href,file);
    }
    const ids=[...source.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,file);
    assert.doesNotMatch(source,/{%|{{/);
    for(const [,url] of source.matchAll(/(?:href|src)="([^"]*)"/g)){
      const target=new URL(url,address);
      if(![base.hostname,'ajays97.github.io','guides.readthread.app'].includes(target.hostname))continue;
      assert.equal(target.origin,base.origin,file+' '+url);
      assert.ok(target.pathname.startsWith(base.pathname),file+' '+url);
      const dest=target.pathname.slice(base.pathname.length)+(target.pathname.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(path.join(root,dest)),file+' '+url);
      if(target.hash)assert.ok(pages.get(dest)?.includes('id="'+target.hash.slice(1)+'"'),file+' '+url);
    }
  }
});
test('both legacy checklists migrate once, shared updates preserve unrelated issues',()=>{
  function start(saved){
    const window={localStorage:{getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v},addEventListener(){}};
    vm.runInNewContext(html('assets/progress.js'),{window,document:{querySelectorAll:()=>[]}});
    return window.ReadThread;
  }
  const old=start({'rt-hickman':'[true]'});
  assert.ok(old.has('f4-570') && old.has('f4-588') && !old.has('ff-1'));
  const storage={'rt-tro-progress-v2':'["av-35","na-24"]','rt-hickman':'[true]'};
  const first=start(storage);
  assert.ok(first.has('av-35') && !first.has('f4-570'));
  const second=start(storage);
  second.update(['another-guide-1'],true);
  first.update(['av-35'],false);
  const next=start(storage);
  assert.ok(next.has('na-24') && next.has('another-guide-1') && !next.has('av-35'));
});
test('all orders reference known comics, phases, collections and profiles',()=>{
  for(const filename of fs.readdirSync(path.join(__dirname,'../_data/orders'))){
    const data=require('../_data/orders/'+filename);
    const chapters=[...data.phases,...data.extras];
    const ids=chapters.flatMap(p=>p.items.map(r=>r.id));
    assert.equal(ids.length,new Set(ids).size);
    for(const id of ids)assert.ok(comics[id]?.cover && comics[id]?.query,id);
    for(const chapter of data.phases)assert.ok(data.routes.maximum.levels.includes(chapter.level));
    for(const id of data.preview)assert.ok(data.phases.some(p=>p.id===id));
    for(const role of data.cast){
      assert.ok(data.phases.some(p=>p.id===role.phase));
      assert.ok(html('characters/'+role.profile+'/index.html').includes('class="guide-hero panel"'));
    }
    for(const entry of [...data.books,...chapters.filter(p=>p.book)])assert.ok(require('../_data/editions.json')[entry.book]);
  }
});
