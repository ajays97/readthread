const {test}=require('node:test');
const assert=require('node:assert/strict');
const d=require('../guide-data.js');
test('route counts and event ranges',()=>{
  const event=d.routeItems('event'), saga=d.routeItems('saga'), max=d.routeItems('maximum');
  assert.equal(event.length,20);assert.equal(saga.length,83);assert.ok(max.length>saga.length);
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
  const covers=require('../cover-data.js');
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
test('print and Kindle search links cover every issue and distinguish format and series',()=>{
  const retail=require('../retail-data.js');
  for(const issue of d.allItems){
    const specs=retail.issueSpecs(issue);
    assert.equal(specs.length,2,issue.id);
    for(const region of Object.keys(retail.markets)){
      const [print,kindle]=specs.map(spec=>new URL(retail.link(spec,region)));
      assert.equal(print.hostname,retail.markets[region].host);
      assert.equal(kindle.hostname,print.hostname);
      assert.equal(print.searchParams.get('i'),'stripbooks');
      assert.equal(kindle.searchParams.get('i'),'digital-text');
      assert.equal(print.searchParams.get('k'),retail.issueQuery(issue));
      assert.equal(kindle.searchParams.get('k'),retail.issueQuery(issue));
      assert.equal(print.searchParams.has('tag'),false);
      assert.ok(print.searchParams.get('k').includes(issue.year),issue.id);
      if(issue.key!=='triumph')assert.ok(print.searchParams.get('k').includes('#'+issue.displayNumber),issue.id);
    }
  }
  assert.notEqual(retail.issueQuery(d.allItems.find(i=>i.id==='av0-1')),retail.issueQuery(d.allItems.find(i=>i.id==='av-1')));
});
test('known collection identifiers use direct links and unverified digital editions use search',()=>{
  const retail=require('../retail-data.js');
  for(const id of ['tro1','tro3','tro4','secretWars','doomsday']){
    const [print,kindle]=retail.collectionSpecs(id);
    assert.match(retail.link(print),/^https:\/\/www\.amazon\.in\/dp\/[0-9X]{10}$/);
    assert.match(retail.link(kindle),/^https:\/\/www\.amazon\.in\/dp\/B[A-Z0-9]{9}$/);
  }
  const [print,kindle]=retail.collectionSpecs('tro2');
  assert.equal(retail.link(print),'https://www.amazon.in/dp/0785193731');
  assert.equal(kindle.label,'Kindle search');
  assert.equal(new URL(retail.link(kindle)).searchParams.get('i'),'digital-text');
  const [omnibusPrint,omnibusKindle]=retail.collectionSpecs('avom2');
  assert.equal(omnibusKindle.label,'Find digital volumes');
  assert.equal(retail.link(omnibusPrint,'us'),'https://www.amazon.com/dp/1302945491');
});
