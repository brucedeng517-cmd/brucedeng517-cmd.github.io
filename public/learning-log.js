const homePreviewLimit = 3;
const features = document.querySelectorAll('[data-exploration-feature]');
const entries = document.querySelector('[data-exploration-entries]');
const status = document.querySelector('.exploration-archive-status');
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

for (const feature of features) {
  feature.querySelector('.exploration-link').addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const topRule = feature.querySelector('.exploration-rule--top').getBoundingClientRect();
    const bottomRule = feature.querySelector('.exploration-rule--bottom').getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const percentage = (position, size) => Math.min(100, Math.max(0, position * 100 / size));
    const insets = [
      percentage(topRule.top, innerHeight),
      percentage(viewportWidth - topRule.right, viewportWidth),
      percentage(innerHeight - bottomRule.bottom, innerHeight),
      percentage(topRule.left, viewportWidth),
    ];
    try {
      sessionStorage.setItem('exploration-opening', JSON.stringify({ insets, time: Date.now() }));
    } catch {
      // The link still works when storage is unavailable.
    }
  });
}

function updateDate(time, date) {
  if (!date) {
    time.hidden = true;
    return;
  }
  time.dateTime = date;
  time.textContent = dateFormat.format(new Date(date));
}

function renderPreview(note) {
  const item = document.createElement('li');
  item.className = 'exploration-feature-entry';

  const heading = document.createElement('div');
  heading.className = 'exploration-feature-heading';

  const title = document.createElement('h3');
  title.className = 'exploration-feature-title';
  title.textContent = note.title;

  const date = document.createElement('time');
  date.className = 'exploration-date';
  updateDate(date, note.date);

  const summary = document.createElement('p');
  summary.className = 'exploration-feature-summary';
  summary.textContent = note.summary || note.body.trim();

  heading.append(title, date);
  item.append(heading, summary);
  return item;
}

function renderEntry(note) {
  const item = document.createElement('li');
  const entry = document.createElement('article');
  const time = document.createElement('time');
  time.className = 'exploration-date';
  updateDate(time, note.date);

  const heading = document.createElement('h2');
  heading.textContent = note.title;
  entry.append(time, heading);

  for (const paragraph of note.body.trim().split(/\n\s*\n/)) {
    const text = document.createElement('p');
    text.textContent = paragraph;
    entry.append(text);
  }

  item.append(entry);
  return item;
}

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? '' : value;
}

try {
  const response = await fetch('/learning-log.json');
  if (!response.ok) throw new Error('Could not load the exploration log');
  const records = await response.json();
  const notes = records
    .filter((note) => note && !note.draft && typeof note.title === 'string' && typeof note.body === 'string')
    .map((note) => ({ ...note, date: parseDate(note.date) }))
    .sort((first, second) => second.date.localeCompare(first.date));

  if (notes.length) {
    const previews = notes.slice(0, homePreviewLimit);
    for (const feature of features) {
      const list = feature.querySelector('.exploration-feature-entries');
      list.append(...previews.map(renderPreview));
      list.hidden = false;
      feature.querySelector('.exploration-feature-status').hidden = false;
    }
    if (entries) {
      entries.append(...notes.map(renderEntry));
      status.hidden = true;
    }
  } else if (status) {
    status.classList.remove('is-loading');
    status.textContent = 'No entries yet.';
  }
} catch {
  if (status) {
    status.classList.remove('is-loading');
    status.textContent = 'The log could not be loaded. Please try refreshing the page.';
  }
}
