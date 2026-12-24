export const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

export function cleanSongs(list, seen = new Set()) {
  const out = [];
  for (const s of Array.isArray(list) ? list : []) {
    const title = String(s?.title || '').trim(), artist = String(s?.artist || '').trim(), year = Number(s?.year);
    const uniq = (arr, good) => { const u = new Set([norm(good)]); return (Array.isArray(arr) ? arr : []).map(x => String(x).trim())
      .filter(x => x && !u.has(norm(x)) && u.add(norm(x))).slice(0, 3); };
    const wrongArtists = uniq(s?.wrongArtists, artist), wrongTitles = uniq(s?.wrongTitles, title);
    const key = norm(title) + '|' + norm(artist);
    if (!title || !artist || !(year > 1900 && year < 2100) || wrongArtists.length < 3 || wrongTitles.length < 3 || seen.has(key)) continue;
    seen.add(key); out.push({ title, artist, year, wrongArtists, wrongTitles });
  }
  return out;
}
