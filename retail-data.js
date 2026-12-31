/* Retailer links are computed locally, without affiliate tags or availability claims.
   Direct ASIN/ISBN identifiers have been cross-checked against published edition records.
   A search is used where an exact Kindle/print listing could not be established. */
(function(root){
  const markets={
    in:{name:'India',host:'www.amazon.in'},
    us:{name:'United States',host:'www.amazon.com'},
    uk:{name:'United Kingdom',host:'www.amazon.co.uk'},
    ca:{name:'Canada',host:'www.amazon.ca'},
    au:{name:'Australia',host:'www.amazon.com.au'}
  };
  const collections={
    tro1:{title:'Avengers: Time Runs Out Vol. 1',query:'Avengers Time Runs Out Vol 1 Jonathan Hickman',print:'0785189238',kindle:'B00QSDOV9E',source:'https://www.goodreads.com/work/editions/42587545-avengers-volume-1-avengers-world'},
    tro2:{title:'Avengers: Time Runs Out Vol. 2',query:'Avengers Time Runs Out Vol 2 Jonathan Hickman',print:'0785193731',ebookISBN:'9781302478926',source:'https://books.google.com/books?id=HWAorgEACAAJ',ebookSource:'https://clc.overdrive.com/media/4455449'},
    tro3:{title:'Avengers: Time Runs Out Vol. 3',query:'Avengers Time Runs Out Vol 3 Jonathan Hickman',print:'0785192239',kindle:'B00VU2BKMY',source:'https://www.goodreads.com/work/editions/43146302-avengers-time-runs-out-volume-3'},
    tro4:{title:'Avengers: Time Runs Out Vol. 4',query:'Avengers Time Runs Out Vol 4 Jonathan Hickman',print:'0785192255',kindle:'B00WUNKS0C',source:'https://www.goodreads.com/work/editions/70209353-avengers-time-runs-out-vol-4',printSource:'https://openlibrary.org/books/OL27700151M/Avengers'},
    avom1:{title:'Avengers by Jonathan Hickman Omnibus Vol. 1',query:'Avengers by Jonathan Hickman Omnibus Vol 1',print:'1302945475',digitalQuery:'Avengers Jonathan Hickman complete collection Vol 1',source:'https://prhcomics.com/book/?isbn=9781302945473'},
    avom2:{title:'Avengers by Jonathan Hickman Omnibus Vol. 2',query:'Avengers by Jonathan Hickman Omnibus Vol 2',print:'1302945491',digitalQuery:'Avengers Jonathan Hickman Time Runs Out Complete Collection',source:'https://prhcomics.com/book/?isbn=9781302945497'},
    ffom1:{title:'Fantastic Four by Jonathan Hickman Omnibus Vol. 1',query:'Fantastic Four Jonathan Hickman Omnibus Volume 1',print:'1302932403',digitalQuery:'Fantastic Four Jonathan Hickman Complete Collection Vol 1',source:'https://books.google.com/books/about/Fantastic_Four_by_Jonathan_Hickman_Omnib.html?id=I6NkzgEACAAJ'},
    ffom2:{title:'Fantastic Four by Jonathan Hickman Omnibus Vol. 2',query:'Fantastic Four Jonathan Hickman Omnibus Volume 2',print:'1302933841',digitalQuery:'Fantastic Four Jonathan Hickman Complete Collection',source:'https://prhcomics.com/book/?isbn=9781302933845'},
    doomsday:{title:'Ultimate Comics: Doomsday',query:'Ultimate Comics Doomsday Brian Michael Bendis',print:'0785147772',kindle:'B00FRP75J2',source:'https://www.goodreads.com/work/editions/12843142-ultimate-comics-doomsday'},
    ultimates:{title:'Ultimate Comics: Ultimates Vols. 1–2',query:'Ultimate Comics Ultimates Jonathan Hickman volume 1 volume 2'},
    secretWars:{title:'Secret Wars (2015)',query:'Secret Wars 2015 Jonathan Hickman Esad Ribic',print:'0785198954',kindle:'B01BL1E3NQ',source:'https://www.goodreads.com/work/editions/44751586-secret-wars'}
  };
  const market=key=>Object.hasOwn(markets,key)?markets[key]:markets.in;
  const validAsin=asin=>typeof asin==='string'&&/^[A-Z0-9]{10}$/.test(asin);
  function issueQuery(item){
    if(item.key==='triumph')return 'Doctor Strange Doctor Doom Triumph and Torment Roger Stern 1989 Marvel';
    if(item.key==='fcbd')return 'Marvel Free Comic Book Day 2015 Secret Wars #0';
    if(item.key==='illuminati0')return 'Marvel New Avengers Illuminati One Shot 2006 #1';
    return item.title+' ('+item.year+') #'+item.displayNumber+' Marvel';
  }
  function issueSpecs(item){
    const query=issueQuery(item);
    return [{format:'print',query,label:'Amazon search'},{format:'kindle',query,label:'Kindle search'}];
  }
  function collectionSpecs(id){
    const item=collections[id];if(!item)return [];
    return [
      {format:'print',query:item.query,asin:item.print,label:item.print?'Amazon print':'Amazon search'},
      {format:'kindle',query:item.digitalQuery||item.query,asin:item.kindle,label:item.kindle?'Kindle edition':item.digitalQuery?'Find digital volumes':'Kindle search'}
    ];
  }
  function link(spec,region='in'){
    const host=market(region).host;
    if(validAsin(spec.asin))return 'https://'+host+'/dp/'+spec.asin;
    const q=new URLSearchParams({k:spec.query,i:spec.format==='kindle'?'digital-text':'stripbooks'});
    return 'https://'+host+'/s?'+q.toString();
  }
  const api={markets,collections,market,issueQuery,issueSpecs,collectionSpecs,link};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReadThreadRetail=api;
})(typeof window!=='undefined'?window:this);
