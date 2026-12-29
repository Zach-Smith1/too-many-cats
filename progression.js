// Permanent, deterministic, local reward progression. No accounts or random loot.
(function(root){
 const P={},MAX=1e9, n=v=>Number.isFinite(v)?Math.max(0,Math.min(MAX,Math.floor(v))):0;
 const rules=[
  ['first','First of Many','Finish your first game',s=>[s.games,1]],
  ['ten','Cat Person','Finish 10 games',s=>[s.games,10]],
  ['hundred','Cat Sanctuary','Finish 100 games',s=>[s.games,100]],
  ['chain3','Three’s a Crowd','Make a 3-merge chain',s=>[s.chain,3]],
  ['chain5','Chain Reaction','Make a 5-merge chain',s=>[s.chain,5]],
  ['merges','Matchmaker','Complete 100 merges across finished games',s=>[s.merges,100]],
  ['rescue','Close Call','Recover from a danger bar and finish the run',s=>[s.rescues,1]],
  ['ears','Ear-resistible','Make 20 ear matches across finished games',s=>[s.ears,20]],
  ['naps','Nap Club','Wake 10 sleeping cats across finished games',s=>[s.naps,10]],
  ['collection','Full House','Discover all 15 cats',s=>[s.collection,15]],
  ['daily7','Daily Darling','Earn all 3 stars on 7 dates',s=>[s.perfect,7]],
  ['score','Big Purr Energy','Earn 5,000 purrs in a completed game',s=>[s.best,5000]],
  ['moon','Written in the Stars','Merge two Lunas in a finished game',s=>[s.moons,1]],
  ['weekly','Weekly Whiskers','Earn all 3 stars in a weekly challenge',s=>[s.weekly,1]]
 ];
 const variants=[
  {id:'normal',name:'Original',cat:2,description:'The original cats',need:null},
  {id:'calico',name:'Calico Marmalade',cat:2,description:'Make a 5-merge chain',need:'chain5',colors:['#fff4d9','#b76b31']},
  {id:'midnight',name:'Midnight Domino',cat:3,description:'Earn 3 stars on 7 dates',need:'daily7',colors:['#272342','#161629']},
  {id:'gold',name:'Golden Leo',cat:11,description:'Finish a game with 5,000 purrs',need:'score',colors:['#ffd75c','#c77a21']},
  {id:'cosmic',name:'Cosmic Luna',cat:12,description:'Merge two Lunas',need:'moon',colors:['#7564c5','#e2a9fc']}
 ];
 P.variants=variants;
 P.profiles=['Bean is small but has big opinions.','Biscuit thinks everything is a snack.','Marmalade has never been subtle.','Domino judges your stacking technique.','Smokey is secretly a softie.','Mochi is mostly fluff and ambition.','Duchess expects the warmest spot.','Patches collects cardboard boxes.','Ziggy has absolutely no chill.','Moose thinks he is still kitten-sized.','Tiger is fierce until nap time.','Leo rules the box with a gentle paw.','Luna dreams in starlight.','Copycat wants to be just like you.','Zoomies has places to be.'];
 const fields=['games','merges','chain','rescues','ears','naps','best','moons','collection','perfect','weekly'];
 P.load=o=>{o=o&&typeof o==='object'?o:{};const s={v:1,earned:{},skin:'normal',weeks:{}};for(const k of fields)s[k]=n(o[k]);for(const [id] of rules)if(o.earned&&o.earned[id]===true)s.earned[id]=true; if(variants.some(v=>v.id===o.skin&&(!v.need||s.earned[v.need])))s.skin=o.skin;for(const [k,v] of Object.entries(o.weeks||{}))if(/^20\d{6}$/.test(k)&&v&&typeof v==='object')s.weeks[k]={score:n(v.score),metric:n(v.metric),stars:Math.min(3,n(v.stars))};for(const k of Object.keys(s.weeks).sort().slice(0,-52))delete s.weeks[k];return s;};
 P.read=(store,key)=>{try{return P.load(JSON.parse(store.getItem(key)));}catch{return P.load(null);}};
 P.write=(store,key,s)=>{try{store.setItem(key,JSON.stringify(s));}catch{}};
 P.run=o=>({chain:Math.min(6,n(o?.chain)),rescues:n(o?.rescues),danger:false});
 P.recovery=(run,hot)=>{if(hot>=.45)run.danger=true;if(run.danger&&hot<=.02){run.danger=false;run.rescues=n(run.rescues+1);return true;}return false;};
 P.merge=(run,chain)=>{run.chain=Math.max(run.chain,Math.min(6,n(chain)));};
 P.sync=(s,profile)=>{
  s.collection=Math.max(s.collection,n(profile.met)+1+Number(!!profile.copy)+Number(!!profile.zoom));
  s.perfect=Math.max(s.perfect,Object.values(profile.days||{}).filter(x=>x===3).length);
  return P.unlock(s);
 };
 P.unlock=s=>{const out=[];for(const [id,name,,test] of rules){const [v,t]=test(s);if(v>=t&&!s.earned[id]){s.earned[id]=true;out.push(name);}}return out;};
 P.achievements=s=>rules.map(([id,name,description,test])=>{const [value,goal]=test(s);return{id,name,description,value:Math.min(goal,value),goal,earned:!!s.earned[id]};});
 P.next=s=>P.achievements(s).filter(a=>!a.earned).sort((a,b)=>b.value/b.goal-a.value/a.goal)[0]||null;
 P.select=(s,id)=>{const v=variants.find(x=>x.id===id);if(!v||v.need&&!s.earned[v.need])return false;s.skin=id;return true;};
 P.variant=(s,kind)=>variants.find(v=>v.id===s.skin&&v.cat===kind&&v.need&&s.earned[v.need])||null;
 // All completed totals are banked by the caller once per game, not on every save.
 P.finish=(s,run,g,mode,stars=0)=>{
  const prev={chain:s.chain,best:s.best};
  s.games=n(s.games+1);for(const k of ['merges','naps','moons'])s[k]=n(s[k]+n(g[k]));
  s.ears=n(s.ears+n(g.earN));s.rescues=n(s.rescues+n(run.rescues));s.chain=Math.max(s.chain,run.chain);s.best=Math.max(s.best,n(g.score));
  if(mode==='weekly'){
   const key=g.day.date,now={score:n(g.score),metric:n(g.metric),stars:Math.min(3,n(stars))},old=s.weeks[key];
   if(!old||now.stars>old.stars||now.stars===old.stars&&(now.metric>old.metric||now.metric===old.metric&&now.score>old.score))s.weeks[key]=now;
   if(stars===3)s.weekly=n(s.weekly+1);
   for(const k of Object.keys(s.weeks).sort().slice(0,-52))delete s.weeks[k];
  }
  return{awards:P.unlock(s),newChain:run.chain>prev.chain,newBest:g.score>prev.best};
 };
 // Week starts Monday at 00:00 UTC; every device sees the same immutable spec.
 const specs=[
  {id:'score',name:'Chonky Championship',unit:'Purrs',limit:80,tiers:[650,1100,1650]},
  {id:'make',name:'Big Cat Bonanza',unit:'Biggest cat',limit:100,tiers:[7,8,9]},
  {id:'combo',name:'Kitten Chaos',unit:'Combo merges',limit:100,tiers:[10,18,28]},
  {id:'naps',name:'Great Catnap',unit:'Sleepers woken',limit:80,tiers:[2,4,7]}
 ];
 P.week=(now=new Date())=>{const d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);const i=Math.floor((+d-Date.UTC(2025,0,6))/604800000);const spec=specs[((i%specs.length)+specs.length)%specs.length],date=+d.toISOString().slice(0,10).replaceAll('-','');return{...spec,tiers:[...spec.tiers],date,seed:date+100000000,end:+d+604800000};};
 root.Progress=P;if(typeof module!=='undefined')module.exports=P;
})(typeof self!=='undefined'?self:globalThis);
