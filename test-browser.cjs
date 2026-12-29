// Optional integration suite: npm install --no-save playwright; npx playwright install chromium
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname;
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(!/^[a-z0-9_.-]+$/i.test(name)){res.writeHead(404).end();return;}
  const file=path.join(root,name);
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://localhost:'+server.address().port+'/';
  let browser;
  const errors=[];
  const open=async(p,link=url)=>{await p.goto(link,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__tc);};
  const capture=p=>p.on('pageerror',e=>errors.push(e.message));
  const finish=async(p,score)=>p.evaluate(score=>{__tc.freeze();const g=__tc.g;g.score=score;g.best=7;g.drops=20;g.earN=7;g.over=true;__tc.finish();},score);
  try{
    browser=await chromium.launch({headless:true});
    const ctx=await browser.newContext({viewport:{width:1280,height:900},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
    const p=await ctx.newPage();capture(p);
    await open(p);
    assert.equal(await p.locator('[data-card]').count(),12);
    await p.locator('[data-v="1"]').click();
    assert.match(await p.locator('#cat-bio').textContent(),/Biscuit/);
    await p.locator('[data-card="0"]').click();
    assert.match(await p.locator('#album-info').textContent(),/Merge 12/);
    await p.locator('#ply').click();await p.locator('#cv').press('Space');
    await p.waitForFunction(()=>__tc.g.drops===1);await finish(p,420);
    await p.locator('#cp').click();await p.waitForFunction(()=>document.querySelector('#share-status').textContent.includes('copied'));
    assert.match(await p.evaluate(()=>navigator.clipboard.readText()),/420 purrs/);
    const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#savecard').click()]);
    assert.equal(download.suggestedFilename(),'too-many-cats-score.png');
    await open(p);await p.locator('#pld').click();await finish(p,1500);
    assert.equal(await p.locator('#daily-result').isVisible(),true);
    assert.ok(await p.evaluate(()=>__tc.album.best[3]===450));
    assert.ok(await p.locator('#run-rewards .prize').isVisible());
    const before=await p.evaluate(()=>JSON.stringify(__tc.S.days));
    const date=await p.evaluate(()=>{const d=new Date();return Extras.archive(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),1,Box)[0].date;});
    const link=url+'?daily='+date+'&target=0&purrs=0';
    await open(p,link);assert.ok(await p.evaluate(()=>__tc.album.best[3]===450));assert.match(await p.locator('#invite').textContent(),/Beat/);
    await p.locator('#pld').click();assert.equal(await p.evaluate(()=>__tc.mode),'replay');
    await finish(p,2000);assert.match(await p.locator('#finish-target').textContent(),/beat your friend/i);
    assert.equal(await p.evaluate(()=>JSON.stringify(__tc.S.days)),before);
    assert.equal(await p.evaluate(d=>__tc.S.replays[d].score,date),2000);
    assert.equal(await p.evaluate(()=>__tc.journal.total.challengeWins),1);
    assert.ok(await p.evaluate(()=>__tc.profile.earned.first));
    assert.ok(await p.locator('#run-rewards').isVisible());
    // A weekly run is separate from daily results and retains its own best.
    await p.locator('#play-weekly').click();
    assert.equal(await p.evaluate(()=>__tc.mode),'weekly');
    const week=await p.evaluate(()=>__tc.g.day.date);
    await p.evaluate(()=>{Progress.merge(__tc.run,5);});
    await finish(p,5500);
    assert.equal(await p.evaluate(d=>__tc.profile.weeks[d].score,week),5500);
    assert.equal(await p.evaluate(()=>JSON.stringify(__tc.S.days)),before);
    assert.ok(await p.evaluate(()=>__tc.profile.earned.chain5 && __tc.profile.earned.score));
    await p.locator('[data-variant=calico]').click();
    assert.equal(await p.evaluate(()=>__tc.profile.skin),'calico');
    await p.reload();await p.waitForFunction(()=>window.__tc);
    assert.equal(await p.evaluate(()=>__tc.profile.skin),'calico');

    await p.waitForFunction(()=>window.__tc);
    // Seed an earned cosmetic through the saved collection on the test device.
    await p.evaluate(()=>{const k='too-many-cats-2',v=JSON.parse(localStorage.getItem(k)||'{}');v.met=9;localStorage.setItem(k,JSON.stringify(v));});
    await p.reload();await p.waitForFunction(()=>window.__tc);
    await p.locator('[data-skin=peach]').click();assert.equal(await p.evaluate(()=>__tc.S.skin),'peach');
    await p.reload();await p.waitForFunction(()=>window.__tc);assert.equal(await p.evaluate(()=>__tc.S.skin),'peach');
    await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller);
    await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__tc);
    await p.locator('#pld').click();assert.equal(await p.evaluate(()=>__tc.mode),'replay');await ctx.setOffline(false);
    for(const width of [320,360,390]){
      const mob=await browser.newContext({viewport:{width,height:640},reducedMotion:'reduce',isMobile:true,hasTouch:true,deviceScaleFactor:2});
      const q=await mob.newPage();capture(q);await open(q,link);await q.locator('#pld').click();await finish(q,2000);
      assert.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile horizontal overflow: '+width);
      assert.equal(await q.locator('#finish-target').isVisible(),true);
      await q.locator('[data-s=cats]').click();assert.equal(await q.locator('#theme-list').isVisible(),true);await q.locator('[data-card="3"]').tap();
      await q.locator('#album-info img').evaluate(img=>img.decode());
      assert.ok(await q.locator('#pane').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'album overflow '+width);
      await q.locator('#x').tap();await q.locator('#ag').tap();
      assert.equal(await q.evaluate(()=>__tc.g.drops),0);
      await mob.close();
    }
    assert.deepEqual(errors,[]);console.log('Desktop, mobile, shared targets, score image, themes, local data and offline smoke checks passed.');
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
