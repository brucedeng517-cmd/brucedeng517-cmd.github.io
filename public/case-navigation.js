const sectionPattern = /^(\d+\/\d+)\.\s+(.+)$/;
const headings = [...document.querySelectorAll('#container p, #container h2')].flatMap((element) => {
  const match = element.textContent.trim().match(sectionPattern);
  if (!match) return [];
  const [, number, name] = match;
  const id = element.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  element.classList.add('case-anchor');
  element.tabIndex = -1;
  return [{ element, number, name, id }];
});

if (headings.length) {
  const nav = document.createElement('nav');
  nav.className = 'case-navigation';
  nav.setAttribute('aria-label', 'Case study sections');

  const label = document.createElement('span');
  label.className = 'case-navigation-label';
  label.textContent = 'On this page';
  const links = document.createElement('div');
  links.className = 'case-navigation-links';
  const currentName = document.createElement('span');
  currentName.className = 'case-navigation-current';
  currentName.setAttribute('aria-hidden', 'true');
  nav.append(label, links, currentName);
  document.body.insertBefore(nav, document.querySelector('#container'));

  const root = document.documentElement;
  const headers = [...document.querySelectorAll('[data-case-header]')];
  let targets = [];
  let active;
  let frame;
  let scrollOffset;

  function markCurrentSection() {
    frame = undefined;
    const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    const readingLine = scrollOffset + Math.min(window.innerHeight * 0.15, 96);
    const current = atBottom ? targets.at(-1) : targets.findLast(
      ({ element }) => element.getBoundingClientRect().top <= readingLine,
    );
    if (active === current) return;
    active?.link.removeAttribute('aria-current');
    active = current;
    active?.link.setAttribute('aria-current', 'location');
    currentName.textContent = active?.name ?? '';
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(markCurrentSection);
  }

  function updateLayout() {
    const mainNav = headers.find((element) => element.getClientRects().length);
    nav.style.setProperty('--main-nav-bottom', `${mainNav?.getBoundingClientRect().bottom ?? 0}px`);
    scrollOffset = Math.ceil(nav.getBoundingClientRect().bottom) + 20;
    root.style.setProperty('--case-scroll-offset', `${scrollOffset}px`);

    const visible = headings.filter(({ element }) => element.getClientRects().length);
    if (visible[0]?.element !== targets[0]?.element) {
      const previous = active?.id;
      for (const { element } of targets) element.removeAttribute('id');
      targets = visible.map((entry) => {
        const { element, id, name, number } = entry;
        element.id = id;
        const link = document.createElement('a');
        link.href = `#${id}`;
        link.textContent = number;
        link.title = name;
        link.setAttribute('aria-label', `${number} ${name}`);
        return { ...entry, link };
      });
      links.replaceChildren(...targets.map(({ link }) => link));
      targets.find(({ id }) => id === previous)?.element.scrollIntoView({ behavior: 'instant' });
    }
    scheduleUpdate();
  }

  updateLayout();
  const initialHash = location.hash;
  if (initialHash) {
    document.fonts.ready.then(() => {
      if (location.hash !== initialHash) return;
      updateLayout();
      targets.find(({ id }) => `#${id}` === initialHash)?.element.scrollIntoView({ behavior: 'instant' });
    });
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  const headerLayout = new ResizeObserver(updateLayout);
  for (const header of headers) headerLayout.observe(header, { box: 'border-box' });
  headerLayout.observe(nav, { box: 'border-box' });
  window.addEventListener('resize', updateLayout);
  window.addEventListener('pageshow', updateLayout);
}
