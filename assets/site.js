const fold = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase().trim();

function enableMenu() {
  const tools = document.querySelector('[data-menu-tools]');
  if (!tools) return;
  const buttons = [...tools.querySelectorAll('[data-filter]')];
  const filters = tools.querySelector('.filters');
  const results = document.querySelector('.menu-groups');
  const input = tools.querySelector('input');
  const clear = tools.querySelector('.search-clear');
  const status = document.querySelector('[data-results]');
  const empty = document.querySelector('[data-empty]');
  const groups = [...document.querySelectorAll('[data-menu-group]')].map((section) => ({
    section,
    rows: [...section.querySelectorAll('[data-product]')].map((row) => ({
      row,
      search: fold(section.firstElementChild.textContent + ' ' + row.textContent),
    })),
  }));
  let category = 'all';

  function update() {
    const query = fold(input.value).split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const { section, rows } of groups) {
      const member = category === 'all' || category === section.dataset.menuGroup;
      let visible = 0;
      for (const { row, search } of rows) {
        row.hidden = !member || !query.every((word) => search.includes(word));
        visible += Number(!row.hidden);
      }
      section.hidden = visible === 0;
      matches += visible;
    }
    empty.hidden = matches !== 0;
    clear.hidden = input.value.length === 0;
    status.textContent = matches + ' ' + (matches === 1 ? status.dataset.singular : status.dataset.plural);
  }

  function select(filter, resetSearch = false) {
    if (resetSearch) input.value = '';
    category = filter;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    update();
  }

  for (const button of buttons) button.addEventListener('click', () => {
    const pastResultsStart = filters.getBoundingClientRect().bottom > results.getBoundingClientRect().top;
    select(button.dataset.filter);
    if (pastResultsStart) {
      (empty.hidden ? results : empty).scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });
  document.querySelectorAll('[data-pick-filter]').forEach((link) => {
    link.addEventListener('click', () => select(link.dataset.pickFilter, true));
  });
  input.addEventListener('input', update);
  clear.addEventListener('click', () => {
    input.value = '';
    input.focus();
    update();
  });
  tools.hidden = false;
  update();
}

function enableNavigation() {
  const nav = document.querySelector('.mobile-nav');
  const summary = nav.querySelector('summary');
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => { nav.open = false; });
  });
  document.addEventListener('pointerdown', (event) => {
    if (nav.open && !nav.contains(event.target)) nav.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (nav.open && event.key === 'Escape') {
      nav.open = false;
      summary.focus();
    }
  });
  const locale = document.querySelector('[data-locale]');
  const alternate = locale.href;
  const copySection = () => { locale.href = alternate + location.hash; };
  copySection();
  window.addEventListener('hashchange', copySection);
}

function enableFilm() {
  const film = document.querySelector('.film');
  if (!film || !('IntersectionObserver' in window)) return;
  const scenes = [...film.querySelectorAll('[data-scene]')];
  const links = [...film.querySelectorAll('[data-chapter]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let near = false;
  let loading = false;

  const chapters = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = links[scenes.indexOf(entry.target)];
      if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  scenes.forEach((scene) => chapters.observe(scene));

  const start = async () => {
    if (!near || loading || reduced.matches) return;
    loading = true;
    try {
      const { animateFilm } = await import('./motion.js');
      await animateFilm(scenes);
      reduced.removeEventListener('change', start);
    } catch (error) {
      // Each chapter is fully readable before loading the optional motion.
      console.warn('Cafeto Cacao: motion unavailable.', error);
    }
  };
  const proximity = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    near = true;
    proximity.disconnect();
    void start();
  }, { rootMargin: '120px 0px' });
  scenes.forEach((scene) => proximity.observe(scene));
  reduced.addEventListener('change', start);
}

enableNavigation();
enableMenu();
enableFilm();
