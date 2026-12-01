const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:4173/';
const paths=['index','products','solutions','developers','security','company','pricing','contact'];
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({reducedMotion:'reduce'});
  for(const width of [320,375,390,620,768,900,1024,1100,1280,1440]){
   await page.setViewportSize({width,height:900});
   for(const path of paths){
    const response=await page.goto(base+path+'.html');
    assert.equal(response.status(),200,path);
    await page.locator('main h1').first().waitFor({state:'visible'});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),path+' overflow at '+width);
    const toggle=page.locator('.mobile-toggle');
    if(width<=1100){
     assert.ok(await toggle.isVisible(),path+' mobile toggle at '+width);
     await toggle.click();
     assert.equal(await toggle.getAttribute('aria-expanded'),'true');
     const mobileAction=page.locator('.mobile-menu-cta');
     assert.ok(await mobileAction.isVisible());
     assert.equal(await mobileAction.textContent(),'See how it works');
     assert.equal(await mobileAction.getAttribute('href'),path==='index'?'#experience':'index.html#experience');
     await page.keyboard.press('Escape');
     assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    }else{assert.ok(await page.locator('.nav-links').isVisible());assert.equal(await toggle.isVisible(),false)}
    assert.equal(await page.locator('.necore-intro-skip').count(),0,'reduced motion must bypass intro');
    if(path==='index'){
     const centerError=await page.locator('[data-verify-story]').evaluate(story=>{
      const box=story.getBoundingClientRect();
      const art=story.querySelector('.toon-stage-v6').getBoundingClientRect();
      return Math.abs(art.left+art.width*.44-(box.left+box.width*.5));
     });
     assert.ok(centerError<3,'portrait centered in the hero at '+width);
    }
   }
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'index.html');
  await page.locator('.hero-actions').getByRole('link',{name:'See how it works'}).click();
  assert.equal(new URL(page.url()).hash,'#experience');
  await page.getByRole('tab',{name:/understand risk/i}).click();
  assert.match(await page.locator('[data-stage-body]').textContent(),/Amaka/);
  await page.getByRole('tab',{name:/preserve evidence/i}).click();
  assert.match(await page.locator('[data-stage-body]').textContent(),/independent reviewer/i);
  const selectedSheet = page.locator('.audit-sheet');
  const depth = await selectedSheet.evaluate(sheet => new DOMMatrix(getComputedStyle(sheet).transform).m43);
  assert.equal(depth,18,'selected evidence sheet moves to the front');
  assert.equal(await selectedSheet.evaluate(sheet => getComputedStyle(sheet).transitionDuration),'0s');
  await page.goto(base+'products.html');
  for(const id of ['verification','intelligence','compliance','credentials']){
   assert.equal(await page.locator('#'+id).count(),1);
   assert.equal(await page.locator('.section-index a[href="#'+id+'"]').count(),1);
  }
  await page.close();
  const motion=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  await motion.goto(base+'index.html?intro=1');
  const skip=motion.locator('.necore-intro-skip');
  await skip.waitFor({state:'visible'});
  await skip.click();
  await skip.waitFor({state:'detached'});
  assert.equal(await motion.locator('html').evaluate(e=>e.classList.contains('necore-intro-running')),false);
  const control=motion.locator('[data-story-toggle]');
  await control.click();
  assert.equal(await control.getAttribute('aria-pressed'),'true');
  const scene=await motion.locator('[data-verify-story]').getAttribute('data-scene');
  await motion.waitForTimeout(4500);
  assert.equal(await motion.locator('[data-verify-story]').getAttribute('data-scene'),scene);
  await control.click();
  assert.equal(await control.getAttribute('aria-pressed'),'false');
  await motion.locator('#tab-verify').focus();
  await motion.keyboard.press('ArrowRight');
  assert.equal(await motion.locator('[data-experience]').getAttribute('data-stage'),'monitor');
  await motion.waitForFunction(() => {
    const card = document.querySelector('.signal-sheet');
    return Math.abs(new DOMMatrix(getComputedStyle(card).transform).m43 - 18) < .1;
  });
  assert.equal(await motion.evaluate(() => window.gsap.version),'3.13.0');
  await motion.close();
  const firstVisit=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  await firstVisit.goto(base+'index.html');
  const intro=firstVisit.locator('.necore-intro-art');
  await intro.waitFor({state:'visible'});
  assert.equal(await intro.getAttribute('data-scene'),'capture');
  await firstVisit.locator('.necore-intro-art[data-scene="scan"]').waitFor({timeout:3500});
  assert.equal(await firstVisit.locator('html.necore-intro-reveal').count(),0,'no reveal during the scan');
  await firstVisit.locator('.necore-intro-art[data-scene="success"]').waitFor({timeout:5500});
  assert.equal(await firstVisit.locator('html.necore-intro-reveal').count(),0,'show success before the reveal');
  await firstVisit.locator('html.necore-intro-reveal').waitFor({timeout:3500});
  assert.equal(await intro.getAttribute('data-scene'),'success');
  await intro.waitFor({state:'detached',timeout:4000});
  await firstVisit.locator('.hero-actions').getByRole('link',{name:'See how it works'}).click({trial:true,timeout:1500});
  assert.equal(await firstVisit.locator('[data-verify-story]').getAttribute('data-scene'),'success');
  await firstVisit.close();
  console.log('Responsive layout, navigation, section links, reduced motion and pause/skip smoke checks passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
