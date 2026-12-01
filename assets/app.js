(function () {
  'use strict';
  document.documentElement.classList.add('js-ready');
  document.querySelector('.skip-link')?.addEventListener('click',()=>document.querySelector('main')?.focus({preventScroll:true}));
  document.getElementById('year')?.replaceChildren(document.createTextNode(String(new Date().getFullYear())));
  const toggle=document.querySelector('.mobile-toggle'),menu=document.querySelector('.nav-links');
  // Make the primary conversion action reachable inside the mobile menu.
  // It is hidden with that menu on desktop; no extra desktop CTA is introduced.
  if(menu && !menu.querySelector('.mobile-menu-cta')){
    const source=document.querySelector('.nav-actions > a.btn');
    if(source){
      const link=document.createElement('a');
      link.href=source.getAttribute('href')||'contact.html';
      link.className='mobile-menu-cta';
      link.textContent=source.textContent.trim();
      menu.appendChild(link);
    }
  }
  function setMobileMenu(open,focusToggle=false){
    if(!menu||!toggle)return;
    menu.classList.toggle('open',open);
    document.body.classList.toggle('mobile-menu-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    toggle.textContent=open?'×':'☰';
    if(focusToggle)toggle.focus();
  }
  toggle?.addEventListener('click',()=>setMobileMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu?.classList.contains('open'))setMobileMenu(false,true);
  });
  document.addEventListener('click',event=>{
    if(menu?.classList.contains('open')&&!event.target.closest('.site-header'))setMobileMenu(false);
  });
  menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMobileMenu(false)));
  window.addEventListener('resize',()=>{
    if(window.innerWidth>1100&&menu?.classList.contains('open'))setMobileMenu(false);
  },{passive:true});
  if('IntersectionObserver' in window){const observer=new IntersectionObserver((entries,obs)=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('show');obs.unobserve(entry.target)}})},{threshold:.09});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('show'));
  document.querySelectorAll('[data-copy-target]').forEach(btn=>btn.addEventListener('click',async()=>{const target=document.getElementById(btn.dataset.copyTarget);if(!target)return;const original=btn.textContent;const report=message=>{let status=document.getElementById('copy-status');if(!status){status=document.createElement('div');status.id='copy-status';status.className='sr-only';status.setAttribute('role','status');document.body.appendChild(status)}status.textContent=message};try{await navigator.clipboard.writeText(target.textContent);btn.textContent='Copied';report('Code copied to clipboard.');setTimeout(()=>btn.textContent=original,1900)}catch{btn.textContent='Select code to copy';report('Copy unavailable. Select the code manually.');setTimeout(()=>btn.textContent=original,2100)}}));
  const form=document.getElementById('contact-form');
  if(form){form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const btn=document.getElementById('sendBtn');const response=document.getElementById('form-response');const data=Object.fromEntries(new FormData(form).entries());btn.disabled=true;btn.textContent='Sending…';response.className='form-response';response.textContent='';try{const request=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});const body=await request.json().catch(()=>({error:'Unable to parse server response.'}));if(!request.ok)throw new Error(body.error||'Unable to send this enquiry.');response.classList.add('ok');response.textContent='Your enquiry was sent successfully. Thank you for contacting NECore.';form.reset()}catch(err){response.classList.add('error');response.textContent=String(err.message||'We could not send your request. Please try again later.')}finally{btn.disabled=false;btn.innerHTML='Send enquiry →'}})}

  // Keep animation opt-in and respect OS accessibility settings.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!reducedMotion.matches){
    document.documentElement.classList.add('motion-ready');
  }
  reducedMotion.addEventListener?.('change',()=>document.documentElement.classList.toggle('motion-ready',!reducedMotion.matches));
  const header = document.querySelector('.site-header');
  const syncHeader = () => header?.classList.toggle('scrolled', window.scrollY > 12);
  syncHeader();
  window.addEventListener('scroll', syncHeader, {passive:true});
  // Opt-in pointer glow on cards, transform-free to avoid hard-to-read interactions.
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reducedMotion.matches){
    document.querySelectorAll('.feature-card,.solution-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', ((event.clientX - bounds.left) / bounds.width * 100)+'%');
        card.style.setProperty('--pointer-y', ((event.clientY - bounds.top) / bounds.height * 100)+'%');
      }, {passive:true});
    });
  }
  const experience = document.querySelector('[data-experience]');
  if(experience){
    const stages = {
      verify: {num:'01',title:'Amaka consents to an identity check.',body:'The fintech invites Amaka to verify her identity. With her consent, the case brings together simulated document and liveness evidence for staff review. Live source checks require authorized access.',signals:['Identity source','Document evidence','Biometric review'],evidence:['Consent recorded','Sample evidence linked to the case','Case ready for staff review'],link:'Explore verification',href:'products.html#verification'},
      monitor: {num:'02',title:'A risk signal prompts a closer look.',body:'A sample signal flags that the same device appeared on several applications. An analyst reviews the context and decides whether to escalate Amaka’s case. The signal alone does not decide the outcome.',signals:['Case history','Device reuse signal','Analyst review'],evidence:['Illustrative signal recorded','Context reviewed','Escalation decision documented'],link:'Explore intelligence',href:'products.html#intelligence'},
      comply: {num:'03',title:'The reviewer records the decision.',body:'An independent reviewer examines the evidence and the analyst’s reasoning. The case records the decision, who made it, and which policy applied so the fintech can explain the outcome later.',signals:['Policy version','Reviewer record','Audit trail'],evidence:['Independent review recorded','Decision linked to evidence','Audit history retained'],link:'Explore compliance',href:'products.html#compliance'}
    };
    const tabs = [...experience.querySelectorAll('[data-stage-tab]')];
    const setStage = key => {
      const data = stages[key]; if(!data) return;
      experience.dataset.stage = key;
      const fill = (selector,value) => {const el=experience.querySelector(selector);if(el)el.textContent=value};
      fill('[data-stage-number]',data.num);fill('[data-stage-title]',data.title);fill('[data-stage-body]',data.body);
      fill('[data-signal-a]',data.signals[0]);fill('[data-signal-b]',data.signals[1]);fill('[data-signal-c]',data.signals[2]);
      fill('[data-evidence-one]',data.evidence[0]);fill('[data-evidence-two]',data.evidence[1]);fill('[data-evidence-three]',data.evidence[2]);
      const link=experience.querySelector('[data-experience-link]');if(link){link.href=data.href;link.replaceChildren(document.createTextNode(data.link+' '));const span=document.createElement('span');span.setAttribute('aria-hidden','true');span.textContent='↗';link.appendChild(span)}
      tabs.forEach(t=>{const selected=t.dataset.stageTab===key;t.classList.toggle('is-selected',selected);t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1});
      experience.querySelector('#experience-panel')?.setAttribute('aria-labelledby','tab-'+key);
    };
    tabs.forEach((tab,i) => {
      tab.addEventListener('click',() => setStage(tab.dataset.stageTab));
      tab.addEventListener('keydown',event=>{
        if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
        tabs[next].focus();setStage(tabs[next].dataset.stageTab);
      });
    });
  }

})();
