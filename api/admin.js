import { checkSecret, list, readJson, sameOrigin, sha, sign, verify, write } from '../lib/db.js';
const cookie = (v, age) => `quiz_admin=${v}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
const norm = x => String(x || '').toLowerCase().replace(/\s+/g, '');
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  try {
    if (req.method === 'POST') {
      if (!sameOrigin(req)) return res.status(403).json({ error: 'Accès refusé' });
      if (req.body?.sortir) { res.setHeader('set-cookie', cookie('', 0)); return res.json({ ok: true }); }
      const now = Date.now(), hour = t => new Date(t).toISOString().slice(0, 13), ip = sha('ip:' + (req.headers['x-real-ip'] || '')).slice(0, 16);
      const fails = [...await list(`refus/${hour(now)}/`), ...await list(`refus/${hour(now - 36e5)}/`)].map(p => p.split('/')[2].split('.'));
      if (fails.filter(f => f[0] === ip && now - f[1] < 15 * 6e4).length >= 6 || fails.length >= 100) return res.status(429).json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' });
      if (!checkSecret(norm(req.body?.motdepasse), process.env.ADMIN_HASH)) { await write(`refus/${hour(now)}/${ip}.${now}.json`, '1'); return res.status(401).json({ error: 'Mot de passe incorrect.' }); }
      res.setHeader('set-cookie', cookie(sign('admin', 'admin', 7), 7 * 86400)); return res.json({ ok: true });
    }
    if (!verify('admin', /(?:^|;\s*)quiz_admin=([^;]+)/.exec(req.headers.cookie || '')?.[1])) return res.status(401).json({ error: 'Connexion requise' });
    const days = [7, 30, 90].includes(+req.query.jours) ? +req.query.jours : 30, from = Date.now() - days * 864e5, months = new Set();
    for (let t = from; t <= Date.now() + 864e5; t += 864e5) months.add(new Date(Math.min(t, Date.now())).toISOString().slice(0, 7));
    const [files, accounts] = await Promise.all([Promise.all([...months].map(m => list(`ev/${m}-`))), list('comptes/', 500)]);
    const ev = files.flat().map(p => { const [t, k, v, dev, cc, a, d] = p.split('/')[2].split('.'); try { return { t: +t, k, v, dev, cc, a: a === '-' ? null : a, d: JSON.parse(Buffer.from(d, 'base64url')) }; } catch { return null; } }).filter(e => e && e.t >= from).sort((a, b) => a.t - b.t);
    const comptes = {};
    await Promise.all(accounts.map(async p => { const a = await readJson(p); if (a) comptes[p.slice(8, -5)] = { email: a.email, cree: a.cree, maj: a.maj, joueurs: a.data?.joueurs?.length || 0, parties: a.parties?.length || 0 }; }));
    res.json({ jours: days, ev, comptes });
  } catch (e) { console.error('admin :', e.message); res.status(500).json({ error: 'Lecture impossible pour le moment.' }); }
}
