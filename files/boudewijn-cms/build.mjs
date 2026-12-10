import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const categories = ['Music', 'Mixing / Mastering', 'Theatre', 'Film'];
const { entries } = JSON.parse(await readFile('content/archive.json', 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function webUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function archiveEntry(entry) {
  const url = webUrl(entry.link);
  const name = escape(entry.title);
  const label = url ? `<a href="${escape(url.href)}">${name} <span aria-hidden="true">↗</span></a>` : name;
  const credit = entry.credit ? `<small>${escape(entry.credit)}</small>` : '';
  return `<li><time datetime="${escape(entry.year)}">${escape(entry.year)}</time><div>${label}${credit}</div></li>`;
}

function archiveSection(category) {
  const artists = new Map();
  for (const entry of entries.filter(item => item.category === category)) {
    if (!artists.has(entry.artist)) artists.set(entry.artist, []);
    artists.get(entry.artist).push(entry);
  }
  const groups = Array.from(artists, ([name, items]) =>
    `<section class="artist"><h3>${escape(name)}</h3><ul>${items.map(archiveEntry).join('\n')}</ul></section>`);
  return `<section class="category"><h2>${escape(category)}</h2>${groups.join('\n')}</section>`;
}

function player(entry) {
  const url = webUrl(entry.player);
  if (!url) return '';
  const host = url.hostname.replace(/^www\./, '');
  let source;
  let mode;
  if (host === 'soundcloud.com') {
    source = new URL('https://w.soundcloud.com/player/');
    source.searchParams.set('url', url.href);
    source.searchParams.set('auto_play', 'false');
    mode = 'audio';
  } else if (host === 'youtube.com' || host === 'youtu.be') {
    const parts = url.pathname.split('/');
    const id = host === 'youtu.be' || ['live', 'shorts', 'embed'].includes(parts[1])
      ? parts.at(-1) : url.searchParams.get('v');
    if (!/^[\w-]{11}$/.test(id ?? '')) return '';
    source = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
    const time = url.searchParams.get('t') ?? url.searchParams.get('start');
    if (/^\d+s?$/.test(time ?? '')) source.searchParams.set('start', parseInt(time, 10));
    mode = 'video';
  } else {
    return '';
  }
  const label = escape(`${entry.artist} — ${entry.title}`);
  return `<section><iframe class="${mode}" src="${escape(source.href)}" title="${label}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
    <p><a href="${escape(url.href)}">${label} ↗</a></p></section>`;
}

await mkdir('public', { recursive: true });
const pages = new Map([
  ['index.html', ['', '']],
  ['archive.html', ['<!-- ARCHIVE -->', `<div class="archive-body">${categories.map(archiveSection).join('\n')}</div>`]],
  ['listen.html', ['<!-- PLAYERS -->', `<div class="players">${entries.map(player).filter(Boolean).join('\n')}</div>`]],
]);
for (const [name, [marker, content]] of pages) {
  const template = await readFile(`templates/${name}`, 'utf8');
  await writeFile(`public/${name}`, marker ? template.replace(marker, () => content) : template);
}
await cp('admin', 'public/admin', { recursive: true });
