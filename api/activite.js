import { sameOrigin, verify, write } from '../lib/db.js';
// Mesure d'activité : un petit fichier privé par événement, toute l'information est dans son nom. Aucune adresse IP conservée.
const device = (ua, touch) => /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || /Macintosh/.test(ua) && touch ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Autre';
export default async function handler(req, res) {
  if (req.method !== 'POST' || !sameOrigin(req)) return res.status(403).end();
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}, v = String(b.v || '');
  if (!['v', 'p', 'f'].includes(b.k) || !/^[a-z0-9]{10}$/.test(v)) return res.status(400).end();
  const d = b.d || {}, n = x => Math.max(0, Math.min(99, Math.round(Number(x)) || 0)), info = {};
  if (b.k === 'p') Object.assign(info, { l: n(d.l), c: n(d.c), j: n(d.j), d: (Array.isArray(d.d) ? d.d : []).slice(0, 7).map(Number).filter(Number.isInteger), s: (Array.isArray(d.s) ? d.s : []).slice(0, 12).map(x => String(x).slice(0, 8)), t: String(d.t || '').slice(0, 40) });
  if (b.k === 'f') Object.assign(info, { b: n(d.b), c: n(d.c) });
  try {
    const now = new Date(), cc = /^[A-Z]{2}$/.test(req.headers['x-vercel-ip-country'] || '') ? req.headers['x-vercel-ip-country'] : 'XX';
    await write(`ev/${now.toISOString().slice(0, 10)}/${now.getTime()}.${b.k}.${v}.${device(req.headers['user-agent'] || '', !!b.x)}.${cc}.${verify('compte', b.jeton) || '-'}.${Buffer.from(JSON.stringify(info)).toString('base64url')}.json`, '1');
    res.status(204).end();
  } catch (e) { console.error('activité :', e.message); res.status(500).end(); }
}
