/* NECore hero entrance — art first, then a shared-element transition.
   Runs at most once per tab session, is skippable, and never affects
   accessibility reduced-motion settings or navigation to page anchors.
   No user data, API calls, external animation libraries or extra UI cards.
*/
(()=>{
  'use strict';
  const INTRO_TIMING={arrive:620, capture:1450, scan:3200, success:1250, settle:1700};
  const story=document.querySelector('[data-verify-story]');
  const original=story?.querySelector('.toon-stage-v6');
  if(!story||!original||typeof original.animate!=='function')return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches||document.visibilityState==='hidden'||window.scrollY>8||location.hash)return;
  // ?intro=1 allows visual QA without clearing the tab's session state.
  const forceReplay=new URLSearchParams(window.location.search).get('intro')==='1';
  try{
    if(!forceReplay&&window.sessionStorage.getItem('necore_hero_entrance_v1')==='seen')return;
  }catch{ /* Private mode without storage must still work. */ }

  const rect=original.getBoundingClientRect();
  if(rect.width<60||rect.height<60)return;
  try{window.sessionStorage.setItem('necore_hero_entrance_v1','seen')}catch{}

  const curtain=document.createElement('div');
  curtain.className='necore-intro-curtain';
  curtain.setAttribute('aria-hidden','true');

  const art=document.createElement('div');
  art.className='necore-intro-art toon-v6-intro';
  art.dataset.scene='capture';
  art.setAttribute('aria-hidden','true');
  const artwork=original.cloneNode(true);
  art.appendChild(artwork);

  // One continuous artwork: the intro scene and its destination use
  // the exact same two images and scan-frame geometry.
  const artboard=()=>{
    const vw=window.innerWidth,vh=window.innerHeight;
    const width=Math.min(vw*1.04,vh*1.28,900);
    const height=width*460/670;
    // The visible portrait and phone sit left of the source image's center.
    return {width,height,left:vw/2-width*.44,top:vh/2-height*.52};
  };
  function placeArt(){
    const box=artboard();
    for(const key of ['width','height','left','top'])art.style[key]=box[key]+'px';
  }
  placeArt();

  document.documentElement.classList.add('necore-intro-running');
  const skip=document.createElement('button');
  skip.type='button';skip.className='necore-intro-skip';skip.textContent='Skip intro';
  document.body.append(curtain,art,skip);
  document.dispatchEvent(new Event('necore:intro-start'));

  let ended=false;
  const timers=new Set();
  const schedule=(fn,delay)=>{
    const id=window.setTimeout(()=>{timers.delete(id);fn()},delay);
    timers.add(id);
  };
  const removeListeners=()=>{
    document.removeEventListener('keydown',onKey);
    document.removeEventListener('visibilitychange',onVisibility);
    curtain.removeEventListener('click',finish);
    skip.removeEventListener('click',onSkip);
    window.removeEventListener('resize',onResize);
    window.removeEventListener('wheel',finish);
    motion.removeEventListener?.('change',onMotionChange);
  };
  function finish(){
    if(ended)return;
    ended=true;
    timers.forEach(id=>window.clearTimeout(id));
    timers.clear();
    removeListeners();
    curtain.remove();
    art.remove();
    skip.remove();
    document.documentElement.classList.remove('necore-intro-running','necore-intro-reveal','necore-intro-handoff');
    document.dispatchEvent(new Event('necore:intro-complete'));
  }
  function onSkip(){finish();const main=document.getElementById('main');if(main){main.setAttribute('tabindex','-1');main.focus({preventScroll:true})}}
  function onKey(e){if(e.key==='Escape'){e.preventDefault();onSkip()}else if(e.key==='Tab'){e.preventDefault();skip.focus()}}
  function onVisibility(){if(document.hidden)finish()}
  function onResize(){
    if(document.documentElement.classList.contains('necore-intro-reveal'))finish();
    else placeArt();
  }
  function onMotionChange(){if(motion.matches)finish()}
  document.addEventListener('keydown',onKey);
  document.addEventListener('visibilitychange',onVisibility);
  curtain.addEventListener('click',finish);
  skip.addEventListener('click',onSkip);
  window.addEventListener('resize',onResize,{passive:true});
  window.addEventListener('wheel',finish,{passive:true});
  motion.addEventListener?.('change',onMotionChange);

  // Show one complete capture → scan → success sequence before landing.
  // The scanner needs time to finish its full beam/phone movement. No
  // intermediate pages, status boxes, or duplicate copy are introduced.
  const entrance=art.animate([
    {opacity:0,transform:'translateY(24px) scale(.92)'},
    {opacity:1,transform:'translateY(0) scale(1)'}
  ],{duration:INTRO_TIMING.arrive,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
  schedule(()=>{if(!ended)entrance.cancel()},INTRO_TIMING.arrive+40);

  const successAt=INTRO_TIMING.capture+INTRO_TIMING.scan;
  const revealAt=successAt+INTRO_TIMING.success;
  schedule(()=>{art.dataset.scene='scan'},INTRO_TIMING.capture);
  schedule(()=>{
    art.dataset.scene='success';
    document.dispatchEvent(new Event('necore:intro-success'));
  },successAt);
  schedule(()=>{
    const start=art.getBoundingClientRect();
    const destination=original.getBoundingClientRect();
    if(destination.width<50||destination.height<50){finish();return}
    document.documentElement.classList.add('necore-intro-reveal');
    const offsetX=destination.left-start.left;
    const offsetY=destination.top-start.top;
    const scale=destination.width/start.width;
    const landing=art.animate([
      {transformOrigin:'0 0',transform:'none'},
      {transformOrigin:'0 0',transform:`translate(${offsetX}px,${offsetY}px) scale(${scale})`}
    ],{duration:INTRO_TIMING.settle,
       easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});

    curtain.animate([
      {opacity:1,offset:0},
      {opacity:.88,offset:.22},
      {opacity:.2,offset:.8},
      {opacity:0,offset:1}
    ],{duration:INTRO_TIMING.settle,
       easing:'ease-in-out',fill:'forwards'});

    // Fade in the stage footer. The portrait swaps only at the aligned end
    // frame, keeping just one visible character throughout the handoff.
    schedule(()=>{
      document.documentElement.classList.add('necore-intro-handoff');
    },INTRO_TIMING.settle-540);
    landing.onfinish=finish;
  },revealAt);

  // Recovery if painting, animations or a browser frame stalls.
  schedule(finish,revealAt+INTRO_TIMING.settle+750);
})();
