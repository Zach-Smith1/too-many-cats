// Shareable scores, dated challenge links and cosmetic-only box palettes.
(function (root) {
  const E = {}, P = [
    {id:'classic', name:'Magic box', wall:'#a9e4dc', floor:'#8bd3ca', letter:'#7cc9bf', top:'#c98d4d', edge:'#b97b3c', goal:'Always available', available:()=>true},
    {id:'peach', name:'Peach nap', wall:'#ffe0cc', floor:'#f5b99e', letter:'#dca083', top:'#c98d4d', edge:'#b97b3c', goal:'Meet 6 cats', available:s=>s.met>=5},
    {id:'lavender', name:'Lavender dream', wall:'#e4dafa', floor:'#cdb6ea', letter:'#b6a0d4', top:'#a18bc7', edge:'#8169ae', goal:'Earn stars on 3 days', available:s=>Object.values(s.days).filter(Boolean).length>=3},
    {id:'mint', name:'Mint garden', wall:'#d5efd0', floor:'#b0d9a5', letter:'#8fbc83', top:'#bc9b65', edge:'#96784c', goal:'Meet 8 cats', available:s=>s.met>=7},
    {id:'night', name:'Moonlit box', wall:'#c8d7f8', floor:'#a4bbe6', letter:'#8da4d1', top:'#7389b1', edge:'#586c95', goal:'Meet 10 cats', available:s=>s.met>=9},
    {id:'festival', name:'Golden festival', wall:'#fff0b8', floor:'#f4d078', letter:'#d7af4e', top:'#d79857', edge:'#ba713b', goal:'Earn 3 stars on 5 days', available:s=>Object.values(s.days).filter(n=>n===3).length>=5}
  ];
  E.themes = s => P.map(p=>({...p,unlocked:p.available(s)}));
  E.palette = id => P.find(p=>p.id===id)||P[0];
  E.parseDay = (raw, box) => {
    if (typeof raw!=='string'||!/^20\d{6}$/.test(raw)) return null;
    const y=+raw.slice(0,4),m=+raw.slice(4,6),d=+raw.slice(6), v=new Date(Date.UTC(y,m-1,d));
    if(v.getUTCFullYear()!==y||v.getUTCMonth()!==m-1||v.getUTCDate()!==d) return null;
    return box.daily(y,m,d);
  };
  E.dateLabel = d => new Date(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const num=v=>v.toLocaleString('en-US');
  E.result = (g, box, names, streak=0) => ({
    date:g.day?g.day.date:0, name:g.day?g.day.name:'Free play',
    stars:box.stars(g), metric:g.day?box.have(g):g.score, unit:g.day?g.day.unit:'Purrs',
    value:g.day&&g.day.id==='make'?names[box.have(g)]:num(g.day?box.have(g):g.score),
    score:g.score, best:g.best, cat:names[g.best], drops:g.drops, streak
  });
  E.better = (a,b) => !b||a.stars>b.stars||(a.stars===b.stars&&(a.metric>b.metric||(a.metric===b.metric&&a.score>b.score)));
  E.cleanResults = (raw,box) => {
    const out={}; if(!raw||typeof raw!=='object')return out;
    const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
    for(const [k,r] of Object.entries(raw)){
      const d=E.parseDay(k,box);
      if(!d||!r||r.date!==d.date||r.name!==d.name||r.unit!==d.unit||!valid(r.stars,3)||!valid(r.metric,1e9)||!valid(r.score,1e9)||!valid(r.best,box.TOP)||!valid(r.drops,d.limit)||!valid(r.streak,400)||typeof r.value!=='string'||r.value.length>30||typeof r.cat!=='string'||r.cat.length>30)continue;
      out[k]=r;
    }
    return out;
  };
  // A friend target is a self-reported score, not a server-verified leaderboard.
  E.target = (day, rawMetric, rawScore, box) => {
    if(!day || typeof rawMetric!=='string' || typeof rawScore!=='string' || !/^\d{1,10}$/.test(rawMetric) || !/^\d{1,10}$/.test(rawScore))return null;
    const metric=+rawMetric,score=+rawScore;
    if(metric>1e9||score>1e9||day.id==='make'&&metric>box.TOP||day.id==='score'&&metric!==score)return null;
    return {date:day.date,metric,score,stars:day.tiers.filter(t=>metric>=t).length};
  };
  E.compare=(r,t)=>!t||r.date!==t.date?null:Math.sign(r.metric-t.metric||r.score-t.score);
  E.targetLabel=(d,t,names)=>d.id==='make'?names[t.metric]:num(t.metric);
  E.archive = (today, count, box) => {
    const v=new Date(Date.UTC(Math.floor(today/10000),Math.floor(today/100)%100-1,today%100)),out=[];
    for(let i=0;i<count;i++){v.setUTCDate(v.getUTCDate()-1);out.push(box.daily(v.getUTCFullYear(),v.getUTCMonth()+1,v.getUTCDate()));}
    return out;
  };
  E.link = (r, base, includeTarget=true) => r.weekly ? base : r.date ? base+'?daily='+r.date+(includeTarget?'&target='+r.metric+'&purrs='+r.score:'') : base;
  E.shareText = (r, base) => [
    '🐱 Too Many Cats',
    r.date ? (r.weekly?'Weekly · ':'')+r.name+' · '+E.dateLabel(r.date) : 'Free play',
    ...(r.date ? ['⭐'.repeat(r.stars)+'☆'.repeat(3-r.stars),r.unit+': '+r.value] : []),
    num(r.score)+' purrs · '+r.cat+' was my biggest cat',
    ...(r.streak?['🔥 '+r.streak+'-day streak']:[]),
    'Can you beat my score?',
    E.link(r,base)
  ].join('\n');
  E.copy = async text => {
    try { if(navigator.clipboard){await navigator.clipboard.writeText(text);return;} } catch {}
    const el=document.createElement('textarea');el.value=text;el.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(el);
    try { el.select();if(!document.execCommand('copy'))throw Error('Copy failed'); } finally { el.remove(); }
  };
  E.saveImage = (r,cats,base) => {
    const v=document.createElement('canvas');v.width=1080;v.height=1080;const c=v.getContext('2d');
    const font='"Bagel Fat One", "Nunito", sans-serif', ink='#2b1a16';
    c.fillStyle='#ff6b4a';c.fillRect(0,0,1080,1080);
    c.fillStyle='#fff3dc';c.strokeStyle=ink;c.lineWidth=9;c.beginPath();c.roundRect(55,55,970,970,50);c.fill();c.stroke();
    c.textAlign='center';c.fillStyle=ink;
    const line=(s,y,size,color=ink,weight='900')=>{c.font=weight+' '+size+'px Nunito, sans-serif';c.fillStyle=color;const w=c.measureText(s).width;if(w>880)c.font=weight+' '+Math.floor(size*880/w)+'px Nunito, sans-serif';c.fillText(s,540,y);};
    c.font='82px '+font;c.fillText('Too Many Cats',540,175);
    line(r.date?r.name+' · '+E.dateLabel(r.date):'Free play',240,34);
    for(let i=0;i<3&&r.date;i++){const x=450+i*90,y=315;c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,l=k%2?16:36;c[k?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l);}c.closePath();c.fillStyle=i<r.stars?'#ffc93d':'#fff';c.fill();c.lineWidth=5;c.stroke();}
    Album.portrait(c,cats,r.best,r.place??r.best%6,380,369,320,r.variant);
    line(r.cat,740,52);line(num(r.score)+' purrs',810,60);
    if(r.date&&r.unit!=='Purrs')line(r.unit+': '+r.value,865,32);
    line(r.streak?r.streak+'-day streak · Can you beat me?':'Can you beat my score?',925,31);
    line(E.link(r,base,false).replace(/^https?:\/\//,''),974,20);
    const a=document.createElement('a');a.download='too-many-cats-'+(r.date||'score')+'.png';a.href=v.toDataURL('image/png');document.body.append(a);a.click();a.remove();
  };
  root.Extras=E;if(typeof module!=='undefined')module.exports=E;
})(typeof self!=='undefined'?self:globalThis);
