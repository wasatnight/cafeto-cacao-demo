function loadVendor(file) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./vendor/' + file, import.meta.url).href;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

export async function animateFilm(scenes) {
  await loadVendor('gsap.min.js');
  await loadVendor('ScrollTrigger.min.js');
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const layout = gsap.matchMedia();
  layout.add({
    desktop: '(min-width: 841px)',
    mobile: '(max-width: 840px)',
    reduced: '(prefers-reduced-motion: reduce)',
  }, ({ conditions }) => {
    if (conditions.reduced) return;
    const distance = conditions.mobile ? 12 : 27;

    scenes.forEach((scene, index) => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scene,
          start: 'top 96%',
          end: 'bottom 16%',
          scrub: conditions.mobile ? .18 : .28,
        },
      });
      const text = scene.querySelector('.scene-text');
      const media = [...scene.querySelectorAll('[data-drift]')];
      timeline.fromTo(text, { y: distance * .56 }, { y: -distance * .48 }, 0);

      if (index === 0) {
        media.forEach((seed, i) => {
          const direction = i === 0 ? 1 : -1;
          timeline.fromTo(seed,
            { x: -direction * distance * .45, y: direction * distance, rotation: direction * -9, scale: .91 },
            { x: direction * distance * .42, y: -direction * distance, rotation: direction * 7, scale: 1.04 },
            0);
        });
      } else {
        const direction = index === 2 ? -1 : 1;
        timeline.fromTo(media[0],
          { scale: conditions.mobile ? 1.11 : 1.18, xPercent: -direction * 2, yPercent: 3.5 },
          { scale: 1.045, xPercent: direction * 1, yPercent: -1.45 },
          0);
      }
    });
  });
  await document.fonts.ready;
  ScrollTrigger.refresh();
}
