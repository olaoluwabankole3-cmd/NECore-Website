(() => {
  const gsap = window.gsap;
  const experience = document.querySelector('[data-experience]');
  if (!gsap || !experience || !('IntersectionObserver' in window)) return;

  const camera = experience.querySelector('.case-camera');
  const deck = experience.querySelector('.case-deck');
  const conditions = gsap.matchMedia();

  conditions.add('(prefers-reduced-motion: no-preference)', context => {
    // Play only when reached. Reading, scrolling and tab controls work at all times.
    const diagram = document.querySelector('.blueprint');
    context.add('enter', element => {
      if (element === camera) {
        gsap.from(camera, {
          y: 26, rotationX: 16, duration: 1.05, ease: 'power3.out',
          clearProps: 'transform'
        });
      } else {
        gsap.from(diagram.querySelectorAll('.flow-card'), {
          transformPerspective: 750, rotationX: -13, y: 17, opacity: .7,
          stagger: .14, duration: .7, ease: 'power3.out', clearProps: 'transform,opacity'
        });
      }
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        context.enter(entry.target);
      });
    }, {threshold: .25});
    observer.observe(camera);
    if (diagram) observer.observe(diagram);

    const details = experience.querySelectorAll('[data-stage-title], .evidence-line');
    let transition;
    context.add('changeStage', () => {
      transition?.revert();
      transition = gsap.from(details, {
        x: 6, opacity: .78, stagger: .055, duration: .42,
        ease: 'power2.out', clearProps: 'transform,opacity'
      });
    });
    experience.addEventListener('case-stage-change', context.changeStage);
    return () => {
      observer.disconnect();
      experience.removeEventListener('case-stage-change', context.changeStage);
    };
  });

  conditions.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const surface = camera.parentElement;
    const pitch = gsap.quickTo(deck, 'rotationX', {duration: .65, ease: 'power3.out'});
    const yaw = gsap.quickTo(deck, 'rotationY', {duration: .65, ease: 'power3.out'});
    const move = event => {
      const bounds = surface.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      pitch(7 - y * 12);
      yaw(-10 + x * 18);
    };
    const reset = () => { pitch(7); yaw(-10); };
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerleave', reset);
    return () => {
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerleave', reset);
    };
  });
})();
