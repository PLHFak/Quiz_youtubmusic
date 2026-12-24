import { norm } from '../lib/util.js';
const BAD = /karaoke|tribute|cover|instrumental|made famous|in the style|remix|live|8 bit|sped up|slowed/i;

export function best(list, title, artist) {
  const t = norm(title), a = norm(artist).replace(/^the /, '');
  return list.map(x => {
    const xt = norm(x.title), xa = norm(x.artist).replace(/^the /, '');
    if (!x.preview || !xa || !xt || !(xa.includes(a) || a.includes(xa)) || !(xt.includes(t) || t.includes(xt))) return null;
    return [(xt === t ? 0 : 3) + (xa === a ? 0 : 2) + (BAD.test(x.title + ' ' + x.album) && !BAD.test(title) ? 6 : 0), x];
  }).filter(Boolean).sort((p, q) => p[0] - q[0])[0]?.[1] || null;
}
const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
const deezer = async q => ((await get(`https://api.deezer.com/search?limit=20&q=${encodeURIComponent(q)}`)).data || [])
  .map(x => ({ title: x.title, artist: x.artist?.name, album: x.album?.title, preview: x.preview, cover: x.album?.cover_big }));
const itunes = async q => ((await get(`https://itunes.apple.com/search?country=BE&entity=song&limit=20&term=${encodeURIComponent(q)}`)).results || [])
  .map(x => ({ title: x.trackName, artist: x.artistName, album: x.collectionName, preview: x.previewUrl, cover: x.artworkUrl100?.replace('100x100', '500x500') }));

export default async function handler(req, res) {
  const t = String(req.query.t || '').slice(0, 150), a = String(req.query.a || '').slice(0, 150);
  if (!t || !a) return res.status(400).json({ error: 'Titre et artiste requis' });
  res.setHeader('cache-control', 'no-store');
  for (const [name, f] of [['deezer', () => deezer(`${a} ${t}`)], ['itunes', () => itunes(`${a} ${t}`)]]) {
    try { const m = best(await f(), t, a); if (m) return res.json({ preview: m.preview, cover: m.cover, from: name }); }
    catch (e) { console.error(name, e.message); }
  }
  res.status(404).json({ error: 'Extrait introuvable' });
}
