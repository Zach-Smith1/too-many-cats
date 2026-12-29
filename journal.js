// Device-local play journal. No identifiers, accounts, or network requests.
(function(root) {
  const J={}, MODES=['free','day','replay','weekly'], EVENTS=['open','start','resume','finish','copy','share','image','challenge_open','challenge_finish','challenge_win'], LIMIT=1000000000;
  const safe=x=>Number.isFinite(x)&&x>=0?Math.min(LIMIT,Math.floor(x)):0;
  const dateValid=k=>/^20\d{6}$/.test(k);
  const record=()=>({opens:0,starts:0,resumes:0,finishes:0,copies:0,shares:0,images:0,challengeOpens:0,challengeFinishes:0,challengeWins:0,purrs:0,drops:0,free:0,day:0,replay:0,weekly:0});
  const keys={open:'opens',start:'starts',resume:'resumes',finish:'finishes',copy:'copies',share:'shares',image:'images',challenge_open:'challengeOpens',challenge_finish:'challengeFinishes',challenge_win:'challengeWins'};
  function clean(o){const r=record();for(const k of Object.keys(r))r[k]=safe(o&&o[k]);return r;}
  J.load=raw=>{
    const o=raw&&typeof raw==='object'?raw:{}, days={};
    for(const [k,v] of Object.entries(o.days||{}))if(dateValid(k))days[k]=clean(v);
    const dates=Object.keys(days).sort();for(const k of dates.slice(0,-90))delete days[k];
    return {v:1,first:dateValid(String(o.first||''))?+o.first:0,total:clean(o.total),days};
  };
  J.track=(state,date,event,info={})=>{
    if(!EVENTS.includes(event)||!dateValid(String(date)))return false;
    if(!state.first)state.first=date;
    const d=state.days[date]||(state.days[date]=record());
    for(const r of [state.total,d]){
      const k=keys[event];r[k]=safe(r[k]+1);
      if(event==='finish'){
        if(MODES.includes(info.mode))r[info.mode]=safe(r[info.mode]+1);
        r.purrs=safe(r.purrs+safe(info.score));r.drops=safe(r.drops+safe(info.drops));
      }
    }
    for(const d of Object.keys(state.days).sort().slice(0,-90))delete state.days[d];
    return true;
  };
  J.summary=s=>({...s.total,activeDays:Object.values(s.days).filter(d=>d.opens||d.starts||d.resumes).length,shareActions:s.total.copies+s.total.shares+s.total.images});
  J.read=(store,key)=>{try{return J.load(JSON.parse(store.getItem(key)||'null'));}catch{return J.load(null);}};
  J.write=(store,key,state)=>{try{store.setItem(key,JSON.stringify(state));}catch{}};
  root.CatJournal=J;if(typeof module!=='undefined')module.exports=J;
})(typeof self!=='undefined'?self:globalThis);
