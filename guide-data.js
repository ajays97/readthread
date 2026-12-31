/* ReadThread — Time Runs Out editorial data. Issue numbers are stable IDs.
   Each sequence is an editorial reading order, not an in-universe timeline. */
(function(root) {
  const series = {
    cap0:['Captain America Comics','1941'], ff0:['Fantastic Four','1961'],
    ffAnnual:['Fantastic Four Annual','1963'], namor:['Marvel Comics','1939'],
    tos:['Tales of Suspense','1959'], strange:['Strange Tales','1951'],
    xmen:['X-Men','1963'], av0:['Avengers','1963'], thor0:['Journey into Mystery','1952'],
    blackpanther:['Black Panther','2005'], shuri:['Black Panther','2009'], capClassic:['Captain America','1968'], ironClassic:['Iron Man','1968'], gauntlet:['Infinity Gauntlet','1991'], triumph:['Doctor Strange & Doctor Doom: Triumph and Torment','1989'],
    illuminati0:['New Avengers: Illuminati One-Shot','2006'], illuminati:['New Avengers: Illuminati','2006'],
    civil:['Civil War','2006'], avx:['Avengers vs. X-Men','2012'], drff:['Dark Reign: Fantastic Four','2009'],
    f4:['Fantastic Four','1998'], ff:['FF','2011'],
    uff:['Ultimate Fantastic Four','2003'], enemy:['Ultimate Enemy','2010'],
    mystery:['Ultimate Mystery','2010'], ud:['Ultimate Doom','2010'],
    ult:['Ultimate Comics: Ultimates','2011'], na:['New Avengers','2013'], av:['Avengers','2012'],
    inf:['Infinity','2013'], sin:['Original Sin','2014'], cap:['Captain America','2012'],
    aw:['Avengers World','2014'], mighty:['Captain America and the Mighty Avengers','2014'],
    sw:['Secret Wars','2015'], fcbd:['Secret Wars (FCBD prologue)','2015']
  };
  function issues(key, spec, note='') {
    if (!series[key]) throw new Error('Unknown series '+key);
    return String(spec).split(',').flatMap(part => {
      const range = part.trim().match(/^(\d+)-(\d+)$/);
      const nums = range ? Array.from({length:Number(range[2])-Number(range[1])+1},(_,i)=>String(Number(range[1])+i)) : [part.trim()];
      return nums.map(number => ({id:key+'-'+number, key, number, title:series[key][0], year:series[key][1], displayNumber:key==='na'&&number==='13'?'13.INH':number, note}));
    });
  }
  const I=issues;
  const phase=(id,title,level,intro,items,edition='')=>({id,title,level,intro,items,edition});
  const phases = [
    phase('origins','Character origins','maximum','Meet the people whose beliefs, loyalties and rivalries shape the endgame. These are selected first appearances, origins and defining stories—not complete character histories.',[
      ...I('namor','1','Namor’s Golden Age debut.'),
      ...I('cap0','1','Steve Rogers: duty before power.'),
      ...I('ff0','1','Reed Richards and his family: exploration and responsibility.'),
      ...I('ff0','4','Namor: the volatile relationship between Atlantis and the surface.'),
      ...I('ff0','5','Victor von Doom and Reed’s rivalry begins.'),
      ...I('thor0','83','Thor: a god learning humility.'),
      ...I('tos','39','Tony Stark: the burden of invention.'),
      ...I('strange','110,115','Stephen Strange: introduction, then his origin.'),
      ...I('xmen','1','Beast and the original X-Men.'),
      ...I('av0','1,4','Avengers formed; Steve joins the modern team.'),
      ...I('ffAnnual','2','The classic origin of Doctor Doom.'),
      ...I('ff0','45-47','Black Bolt, Medusa and the Inhuman royal family.'),
      ...I('ff0','52-53','T’Challa, Wakanda and the Panther legacy.'),
      ...I('capClassic','117-119','Sam Wilson’s debut and early alliance with Steve Rogers.'),
      ...I('ironClassic','55','Thanos’s first appearance.'),
      ...I('gauntlet','1-6','Thanos and the cosmic power of the Infinity Gems.'),
      ...I('blackpanther','1-6','Shuri’s introduction and a modern Wakandan origin arc.'),
      ...I('shuri','1-6','Shuri’s path to the Panther mantle.'),
      ...I('triumph','1','Why Doom and Strange are linked by science, sorcery and ambition.'),
    ],'Classic issues are available in different reprints; the series start-year distinguishes them from relaunches.'),
    phase('fractures','The fractured alliance','maximum','The Illuminati operate outside public accountability. The aftermath of the heroes’ earlier disputes—and the conflict between Wakanda and Atlantis—makes the later crisis personal.',[
      ...I('illuminati0','1','Introduces the secret alliance and its founding premise.'),
      ...I('illuminati','1-5','Earlier interventions and the group’s methods.'),
      ...I('civil','1-7','Understand Steve and Tony’s competing views of responsibility.'),
      ...I('avx','0-12','The war that strains Wakanda, Atlantis and the mutant community; #8 is especially relevant.'),
    ],'New Avengers: Illuminati; Civil War; Avengers vs. X-Men (main event only).'),
    phase('fantastic','Fantastic Four & FF','maximum','Hickman’s earlier family saga establishes Reed’s worldview, the limits of intellect, the Future Foundation and the importance of alternate realities. The interleaved run pays off beyond the event itself.',[
      ...I('drff','1-5','Prologue to Hickman’s run.'),
      ...I('f4','570-588','Reed confronts the costs of solving the impossible.'),
      ...I('ff','1-11','A new foundation takes shape.'),
      ...I('f4','600'),...I('ff','12'),...I('f4','601'),...I('ff','13'),...I('f4','602'),...I('ff','14'),...I('f4','603'),...I('ff','15'),...I('f4','604'),...I('ff','16'),
      ...I('f4','605,605.1,606'),...I('ff','17-18'),...I('f4','607-608'),...I('ff','19-21'),...I('f4','609-610'),...I('ff','22'),...I('f4','611'),...I('ff','23')
    ],'Fantastic Four by Jonathan Hickman Omnibus Vols. 1–2 (includes bonus material); use the numbered issues here for the main narrative.'),
    phase('ultimate','A different Earth','maximum','Meet Reed Richards in the Ultimate universe (Earth-1610). A different history produces a very different perspective. Read this branch before the Avengers endgame; its relevance becomes clear later.',[
      ...I('uff','1-6','The Ultimate team’s origin.'),
      ...I('enemy','1-4','The first chapter of the Ultimate Enemy trilogy.'),
      ...I('mystery','1-4','The trilogy continues.'),
      ...I('ud','1-4','The trilogy concludes.'),
      ...I('ult','1-12','Hickman’s Ultimate universe run, with the City and its consequences.')
    ],'Ultimate Fantastic Four Vol. 1; Ultimate Comics: Doomsday; Ultimate Comics: Ultimates Vols. 1–2.'),
    phase('everything','Everything Dies','saga','Two parallel books begin: the public Avengers prepare for greater threats while the Illuminati confront a problem no one can solve alone.',[
      ...I('na','1-3','The initial mystery and the reunion of the Illuminati.'),
      ...I('av','1-4','The Avengers expand their mission and roster.'),
      ...I('na','4'),...I('av','5'),...I('na','5-6'),
      ...I('av','6-13','The larger cosmic puzzle begins to emerge.')
    ],'Avengers by Jonathan Hickman Omnibus Vol. 1; New Avengers Vol. 1: Everything Dies; Avengers Vols. 1–2.'),
    phase('infinity','Infinity','saga','Follow the Avengers’ cosmic campaign and an Earthbound crisis together. Alternate between the event and the two ongoing series so the parallel threads land in context.',[
      ...I('na','7'),...I('av','14-17','Prelude to Infinity.'),...I('na','8'),
      ...I('inf','1'),...I('av','18'),...I('na','9'),...I('inf','2'),...I('av','19'),...I('na','10'),...I('inf','3'),...I('av','20'),...I('inf','4'),...I('av','21'),...I('na','11'),...I('inf','5'),...I('av','22-23'),...I('inf','6'),...I('na','12')
    ],'Infinity collected edition (look for Avengers #14–23, New Avengers #7–12, Infinity #1–6; some overlap with the previous volumes).'),
    phase('aftermath','After Infinity','saga','The cosmic campaign gives way to the ongoing problem of the multiverse. The two books approach the same dilemma from increasingly different perspectives.',[
      ...I('na','13-15'),...I('av','24-28'),...I('na','16-17')
    ],'Avengers Vol. 5: Adapt or Die; New Avengers Vol. 3: Other Worlds (includes 13.INH).'),
    phase('original-sin','Secrets and succession','maximum','Optional context for the changing status of familiar heroes around the crossover and the coming time jump. The core Avengers issues contain what you need if you skip this branch.',[
      ...I('sin','1-8','The crossover behind Avengers #29–34; some events overlap.'),
      ...I('cap','21-25','Context for Steve Rogers and Sam Wilson’s changing roles.'),
    ],'Original Sin; Captain America: The Tomorrow Soldier.'),
    phase('perfect-world','A Perfect World','saga','Read the last pre-jump Avengers and New Avengers arcs. The relationship between the two teams and the ethics of their mission come under greater strain.',[
      ...I('av','29-34','The Avengers’ perspective on the accumulating secrets.'),
      ...I('na','18-23','The Illuminati’s perspective reaches a turning point.')
    ],'Avengers Vol. 6: Infinite Avengers; New Avengers Vol. 4: A Perfect World.'),
    phase('tro1','Time Runs Out · Volume 1','event','Eight months later. Enter the changed world through alternating accounts from both books. The story expects you to discover what happened rather than learn every answer immediately.',[
      ...I('av','35'),...I('na','24'),...I('av','36'),...I('na','25'),...I('av','37')
    ],'Time Runs Out Vol. 1 — Avengers #35–37; New Avengers #24–25.'),
    phase('tro2','Time Runs Out · Volume 2','event','The opposing strategies begin to converge. Keep the two titles interleaved as the alliances and stakes evolve.',[
      ...I('na','26'),...I('av','38'),...I('na','27'),...I('av','39'),...I('na','28')
    ],'Time Runs Out Vol. 2 — Avengers #38–39; New Avengers #26–28.'),
    phase('tro3','Time Runs Out · Volume 3','event','The wider picture comes into focus. This is where the earlier cosmic and Earthbound threads become especially important.',[
      ...I('av','40'),...I('na','29'),...I('av','41'),...I('na','30'),...I('av','42')
    ],'Time Runs Out Vol. 3 — Avengers #40–42; New Avengers #29–30.'),
    phase('tro4','Time Runs Out · Volume 4','event','The final approach. Save the last Avengers issue for the end of this guide, then move straight into Secret Wars.',[
      ...I('na','31-32'),...I('av','43'),...I('na','33'),...I('av','44')
    ],'Time Runs Out Vol. 4 — Avengers #43–44; New Avengers #31–33.'),
  ];
  const extras=[
    phase('gap','Before Time Runs Out','extra','These stories revisit the eight-month gap. Read them after the main event to preserve the intended mysteries; they are not prerequisites.',[
      ...I('aw','17-21'),...I('mighty','8','A different perspective on events near New Avengers #28.')
    ],'Avengers World: Before Time Runs Out; Captain America & the Mighty Avengers: Last Days.'),
    phase('secret-wars','Secret Wars (2015)','extra','The direct continuation and thematic conclusion to Hickman’s long-running Marvel story. Read the optional Free Comic Book Day prologue, then the nine-issue main series.',[
      ...I('fcbd','0','Optional prologue, also catalogued as Free Comic Book Day 2015 (Secret Wars) #1.'),...I('sw','1-9')
    ],'Secret Wars (2015) collected edition; not the similarly named 1984 or 1985 events.')
  ];
  const cast=[
    {name:'T’Challa',alias:'Black Panther',initials:'BP',origin:'Fantastic Four (1961) #52–53',why:'A scientist and sovereign whose duty to Wakanda complicates every decision. His history with Namor is unusually important.',phase:'origins'},
    {name:'Shuri',alias:'Black Panther / Wakandan royalty',initials:'SH',origin:'Black Panther (2005) #2; Black Panther (2009) #1–6',why:'T’Challa’s sister and a leader in her own right. Know the legacy and responsibilities she has inherited before the crisis.',phase:'origins'},
    {name:'Namor',alias:'Sub-Mariner',initials:'NM',origin:'Fantastic Four (1961) #4; earlier: Marvel Comics (1939) #1',why:'Atlantis’s ruler has long been torn between the surface world and his people. Avengers vs. X-Men supplies the immediate political tension.',phase:'origins'},
    {name:'Reed Richards',alias:'Mister Fantastic',initials:'RF',origin:'Fantastic Four (1961) #1',why:'A brilliant scientist and family man. Hickman’s earlier Fantastic Four run explains why seemingly unsolvable problems carry such personal weight.',phase:'fantastic'},
    {name:'Tony Stark',alias:'Iron Man',initials:'IM',origin:'Tales of Suspense (1959) #39',why:'His instinct to build a solution contrasts with Steve’s insistence on moral limits. Civil War sets the precedent.',phase:'fractures'},
    {name:'Steve Rogers',alias:'Captain America',initials:'CA',origin:'Captain America Comics (1941) #1; Avengers (1963) #4',why:'The ethical center of the Avengers. His loyalties and principles are central to the conflict between the teams.',phase:'origins'},
    {name:'Stephen Strange',alias:'Doctor Strange',initials:'DS',origin:'Strange Tales (1951) #110, #115',why:'The Illuminati member whose expertise reaches beyond science. Triumph and Torment builds his connection with Doom.',phase:'origins'},
    {name:'Victor von Doom',alias:'Doctor Doom',initials:'DD',origin:'Fantastic Four (1961) #5; Annual (1963) #2',why:'A ruler whose intellect rivals Reed’s and whose ambitions extend to magic. Books of Doom #1–6 is a deeper optional origin retelling.',phase:'origins'},
    {name:'Blackagar Boltagon',alias:'Black Bolt',initials:'BB',origin:'Fantastic Four (1961) #45–47',why:'Leader of the Inhumans. His royal obligations contextualize his choices during Infinity and afterward.',phase:'origins'},
    {name:'Hank McCoy',alias:'Beast',initials:'BM',origin:'X-Men (1963) #1',why:'A scientist caught between mutant interests and the duties of the Illuminati. Avengers vs. X-Men adds immediate background.',phase:'fractures'},
    {name:'Reed Richards (Earth-1610)',alias:'Ultimate Reed',initials:'UR',origin:'Ultimate Fantastic Four (2003) #1–6',why:'A parallel version of a familiar character. The Ultimate Enemy trilogy and Hickman’s Ultimates explain why his world matters.',phase:'ultimate'},
    {name:'Thor',alias:'God of Thunder',initials:'TH',origin:'Journey into Mystery (1952) #83',why:'His identity and responsibility develop across the cosmic Avengers story. Original Sin adds context around the later status quo.',phase:'original-sin'},
    {name:'Thanos',alias:'The Mad Titan',initials:'TA',origin:'Iron Man (1968) #55; Infinity Gauntlet (1991) #1–6',why:'His long relationship with cosmic power establishes the stakes when he enters the Infinity storyline.',phase:'origins'},
    {name:'Sam Wilson',alias:'Falcon',initials:'SW',origin:'Captain America (1968) #117–119',why:'His partnership with Steve Rogers gives the later changes in the Avengers’ leadership personal meaning.',phase:'origins'},
    {name:'Hyperion, Starbrand & Nightmask',alias:'Hickman-era Avengers',initials:'AV',origin:'Avengers (2012) #1–13',why:'Their origins and relevance are established inside the saga. No earlier incarnations are required.',phase:'everything'}
  ];
  const routes = {
    maximum:{name:'Maximum payoff',description:'Origins, fractured alliances, Fantastic Four, Ultimate universe, full Avengers buildup and the event.',levels:['maximum','saga','event']},
    saga:{name:'Full Avengers saga',description:'Hickman’s complete core Avengers / New Avengers run, Infinity, and Time Runs Out.',levels:['saga','event']},
    event:{name:'Event only',description:'The final four collected volumes, for readers who already know the buildup.',levels:['event']}
  };
  const routePhases=key=>phases.filter(p=>routes[key].levels.includes(p.level));
  const routeItems=key=>routePhases(key).flatMap(p=>p.items);
  const allItems=[...phases,...extras].flatMap(p=>p.items);
  const api={series,issues,phases,extras,cast,routes,routePhases,routeItems,allItems};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.ReadThread=api;
})(typeof window!=='undefined'?window:this);
