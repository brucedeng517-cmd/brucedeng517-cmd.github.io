const layouts = [...document.querySelectorAll('#container > [data-layout]')];
let activeLayout;

function setAnchorIds(layout, active) {
  const suffix = active ? '' : '-' + layout.dataset.layout;
  for (const card of layout.querySelectorAll('[data-case-anchor]')) {
    card.id = card.dataset.caseAnchor + suffix;
  }
  for (const link of layout.querySelectorAll('[data-case-jump]')) {
    link.setAttribute('href', '#' + link.dataset.caseJump + suffix);
  }
}

function syncCaseAnchors() {
  const layout = layouts.find((item) => item.getClientRects().length);
  if (!layout || layout === activeLayout) return;

  if (activeLayout) {
    setAnchorIds(activeLayout, false);
    activeLayout.querySelector('.home-cases-menu').open = false;
  }
  activeLayout = layout;
  setAnchorIds(activeLayout, true);

  const hash = location.hash.slice(1);
  if (/^case-0[1-6]$/.test(hash)) {
    document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
  }
}

syncCaseAnchors();
window.addEventListener('resize', syncCaseAnchors);

function jumpToCase(link, menu) {
  const id = link.dataset.caseJump;
  const target = document.getElementById(id);
  if (!target) return;

  menu.open = false;
  target.focus({ preventScroll: true });
  if (location.hash === '#' + id) target.scrollIntoView();
  else location.hash = id;
}

document.addEventListener('click', (event) => {
  const menu = activeLayout?.querySelector('.home-cases-menu');
  if (!menu) return;

  if (menu.open && !menu.contains(event.target)) menu.open = false;
  const link = event.target.closest('[data-case-jump]');
  if (!link || !activeLayout.contains(link) || event.defaultPrevented || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  jumpToCase(link, menu);
});

document.addEventListener('keydown', (event) => {
  const menu = activeLayout?.querySelector('.home-cases-menu');
  if (!menu) return;

  const summary = menu.querySelector('summary');
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    summary.focus();
  }

  if (event.key !== 'Enter' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.shiftKey || !activeLayout.contains(event.target)) return;
  if (event.target === summary) {
    event.preventDefault();
    menu.open = !menu.open;
  } else if (event.target.matches('[data-case-jump]')) {
    event.preventDefault();
    jumpToCase(event.target, menu);
  }
});
