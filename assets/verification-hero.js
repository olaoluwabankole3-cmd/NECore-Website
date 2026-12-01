(()=>{
  'use strict';
  const story=document.querySelector('[data-verify-story]');
  if(!story)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const stages=[
    {key:'capture',number:'01 / 03',tag:'CAPTURE',title:'Ready for a simple identity check',subtitle:'Hold your phone up to begin a secure verification.',duration:3000},
    {key:'scan',number:'02 / 03',tag:'VERIFYING',title:'A smarter check, in motion',subtitle:'Face, liveness, and source signals come together.',duration:4400},
    {key:'success',number:'03 / 03',tag:'COMPLETE',title:'Identity verified',subtitle:'Illustrative result. The right evidence, clearly presented.',duration:3700}
  ];
  const toggle=story.querySelector('[data-story-toggle]');
  const dots=[...story.querySelectorAll('.story-stage-pill')];
  const nodes={number:story.querySelector('[data-story-number]'),tag:story.querySelector('[data-story-tag]'),title:story.querySelector('[data-story-title]'),subtitle:story.querySelector('[data-story-subtitle]')};
  let timer=null,current=0,paused=false,remaining=stages[0].duration,deadline=0,frozen=[];
  function scheduleNext(delay){remaining=delay;deadline=performance.now()+delay;timer=setTimeout(next,delay)}
  function releaseFrozen(){for(const a of frozen){try{a.play()}catch{}}frozen=[];story.classList.remove('is-paused')}
  function stop(){if(timer!==null)clearTimeout(timer);timer=null;story.classList.remove('is-playing')}
  function paint(index){
    current=index;
    const state=stages[index];
    story.dataset.scene=state.key;
    nodes.number.textContent=state.number;
    nodes.tag.textContent=state.tag;
    nodes.title.textContent=state.title;
    nodes.subtitle.textContent=state.subtitle;
    dots.forEach((dot,i)=>dot.classList.toggle('is-current',i===index));
    story.style.setProperty('--story-duration',state.duration+'ms');
    story.classList.remove('is-playing');
    void story.offsetWidth;
    if(!reduce.matches&&!paused){story.classList.add('is-playing');}
  }
  function next(){if(paused||reduce.matches||document.hidden)return;let i=(current+1)%stages.length;
    if(i===0){story.classList.remove('is-entered');paint(0);timer=setTimeout(()=>{story.classList.add('is-entered');scheduleNext(stages[0].duration)},180);deadline=performance.now()+180;return;}
    paint(i);scheduleNext(stages[i].duration);
  }
  function play(){stop();releaseFrozen();paused=false;toggle?.setAttribute('aria-pressed','false');toggle?.setAttribute('aria-label','Pause illustration animation');if(toggle)toggle.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';paint(current);
    if(!story.classList.contains('is-entered'))requestAnimationFrame(()=>story.classList.add('is-entered'));
    if(!reduce.matches&&!document.hidden)scheduleNext(stages[current].duration);
  }
  function pause(){paused=true;remaining=Math.max(0,deadline-performance.now());if(timer!==null)clearTimeout(timer);timer=null;frozen=(story.getAnimations?.({subtree:true})||[]).filter(a=>a.playState==='running');for(const a of frozen){try{a.pause()}catch{}}story.classList.add('is-paused');toggle?.setAttribute('aria-pressed','true');toggle?.setAttribute('aria-label','Play illustration animation');if(toggle)toggle.innerHTML='<span aria-hidden="true">▶</span> Play'}
  function resume(){paused=false;releaseFrozen();story.classList.add('is-entered');toggle?.setAttribute('aria-pressed','false');toggle?.setAttribute('aria-label','Pause illustration animation');if(toggle)toggle.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';if(!reduce.matches&&!document.hidden)scheduleNext(Math.max(0,remaining))}
  toggle?.addEventListener('click',()=>paused?resume():pause());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!paused)stop()}else if(!paused){play()}});
  reduce.addEventListener?.('change',()=>{stop();releaseFrozen();if(reduce.matches){paused=true;story.classList.add('is-entered');paint(2);toggle?.setAttribute('hidden','hidden')}else{paused=false;toggle?.removeAttribute('hidden');current=0;play()}});
  // Keep the stage timeline synchronized with the one-time art-only entrance.
  document.addEventListener('necore:intro-start',()=>{
    stop();paused=true;paint(0);
  });
  document.addEventListener('necore:intro-success',()=>paint(2));
  document.addEventListener('necore:intro-complete',()=>{
    if(reduce.matches)return;
    play();
  });
  if(reduce.matches){paused=true;story.classList.add('is-entered');paint(2);toggle?.setAttribute('hidden','hidden');}
  else {paint(0);requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(paused||timer!==null||reduce.matches||document.hidden)return;
    story.classList.add('is-entered');scheduleNext(stages[0].duration);
  }));}
})();
