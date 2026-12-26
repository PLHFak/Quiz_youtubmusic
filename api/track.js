import { norm } from '../lib/util.js';
const BAD = /karaoke|tribute|cover|instrumental|made famous|in the style|remix|live|8 bit|sped up|slowed/i;

const bare = x => norm(x).replace(/^the /, '');
export function best(list, titles, artists) {
  const title = titles[0], T = titles.map(norm).filter(Boolean), A = artists.map(bare).filter(Boolean);
  const near = (x, all) => all.some(v => v === x || x.includes(v) || v.includes(x));
  return list.map(x => {
    const xt = norm(x.title), xa = bare(x.artist);
    if (!x.preview || !xa || !xt || !near(xa, A) || !near(xt, T)) return null;
    return [(T.includes(xt) ? 0 : 3) + (A.includes(xa) ? 0 : 2) + (BAD.test(x.title + ' ' + x.album) && !BAD.test(title) ? 6 : 0), x];
  }).filter(Boolean).sort((p, q) => p[0] - q[0])[0]?.[1] || null;
}
const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
const deezer = async q => ((await get(`https://api.deezer.com/search?limit=20&q=${encodeURIComponent(q)}`)).data || [])
  .map(x => ({ title: x.title, artist: x.artist?.name, album: x.album?.title, preview: x.preview, cover: x.album?.cover_big }));
const itunes = async (q, c = 'BE') => ((await get(`https://itunes.apple.com/search?country=${c}&entity=song&limit=20&term=${encodeURIComponent(q)}`)).results || [])
  .map(x => ({ title: x.trackName, artist: x.artistName, album: x.collectionName, preview: x.previewUrl, cover: x.artworkUrl100?.replace('100x100', '500x500') }));

export default async function handler(req, res) {
  const t = String(req.query.t || '').slice(0, 150), a = String(req.query.a || '').slice(0, 150);
  if (!t || !a) return res.status(400).json({ error: 'Titre et artiste requis' });
  res.setHeader('cache-control', 'no-store');
  const more = x => String(x || '').slice(0, 300).split('|').map(s => s.trim()).filter(Boolean).slice(0, 4);
  const T = [t, ...more(req.query.alt)], A = [a, ...more(req.query.aalt)], q = `${a} ${t}`, tries = [['deezer', () => deezer(q)]];
  if (T.length > 1 || A.length > 1) { // japonais, chinois : on cherche aussi dans l'écriture d'origine
    const o = `${A[1] || a} ${T[1] || t}`, land = /[\u3040-\u30ff]/.test(T.join() + A.join()) ? 'JP' : 'TW';
    tries.push(['deezer', () => deezer(o)], ['itunes', () => itunes(o, land)], ['itunes', () => itunes(o, land === 'JP' ? 'TW' : 'JP')]);
  }
  tries.push(['itunes', () => itunes(q)]);
  for (const [name, f] of tries) {
    try { const m = best(await f(), T, A); if (m) return res.json({ preview: m.preview, cover: m.cover, from: name }); }
    catch (e) { console.error(name, e.message); }
  }
  res.status(404).json({ error: 'Extrait introuvable' });
}
