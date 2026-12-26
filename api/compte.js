import { checkSecret, hashSecret, readJson, remove, sameOrigin, sha, sign, verify, write } from '../lib/db.js';
const path = id => `comptes/${id}.json`;
const int = (x, max) => Math.min(max, Math.max(0, Math.round(Number(x)) || 0));

// Ne garde que ce qui est utile : prénoms, points, symboles et réglages. Les photos ne quittent jamais l'appareil.
function clean(d) {
  const names = [...new Set((Array.isArray(d?.joueurs) ? d.joueurs : []).map(n => String(n).trim().slice(0, 14)).filter(Boolean))].slice(0, 8);
  const c = d?.choix || {}, pick = (o, f) => Object.fromEntries(names.filter(n => o && Object.hasOwn(o, n)).map(n => [n, f(o[n])]));
  return { joueurs: names, points: pick(d?.points, x => int(x, 999)), symboles: pick(d?.symboles, x => String(x).slice(0, 8)), gagnant: names.includes(d?.gagnant) ? d.gagnant : null,
    choix: { decades: (Array.isArray(c.decades) ? c.decades : []).map(Number).filter(Number.isInteger).slice(0, 10), styles: (Array.isArray(c.styles) ? c.styles : []).map(x => String(x).slice(0, 10)).slice(0, 15), level: int(c.level, 5) || 2, count: int(c.count, 15) || 10, theme: String(c.theme || '').slice(0, 80) } };
}
const game = g => g && { le: Date.now(), niveau: int(g.niveau, 5), bonnes: int(g.bonnes, 15), total: int(g.total, 15), points: Object.fromEntries(Object.entries(g.points || {}).slice(0, 8).map(([n, p]) => [String(n).slice(0, 14), int(p, 999)])) };
const view = (a, extra) => ({ email: a.email, data: a.data, parties: (a.parties || []).slice(-20).reverse(), maj: a.maj, ...extra });

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST' || !sameOrigin(req)) return res.status(403).json({ error: 'Accès refusé' });
  const b = req.body || {}, now = Date.now();
  try {
    if (b.action === 'ouvrir') {
      const email = String(b.email || '').trim().toLowerCase(), code = String(b.code || '');
      if (!/^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,}$/.test(email)) return res.status(400).json({ error: 'Cette adresse e-mail n’est pas valide.' });
      if (!/^\d{4}$/.test(code)) return res.status(400).json({ error: 'Le code doit contenir 4 chiffres.' });
      const id = sha(email).slice(0, 40); let a = await readJson(path(id));
      if (!a) { a = { email, code: hashSecret(code), cree: now, maj: now, data: clean(b.data), parties: [] }; await write(path(id), JSON.stringify(a)); return res.json(view(a, { nouveau: true, jeton: sign('compte', id, 365) })); }
      a.refus = (a.refus || []).filter(t => now - t < 15 * 6e4);
      if (a.refus.length >= 5) return res.status(429).json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' });
      if (!checkSecret(code, a.code)) { a.refus.push(now); await write(path(id), JSON.stringify(a)); return res.status(401).json({ error: 'Cet e-mail est déjà enregistré avec un autre code.' }); }
      return res.json(view(a, { jeton: sign('compte', id, 365) }));
    }
    const id = verify('compte', b.jeton); if (!id) return res.status(401).json({ error: 'Session expirée' });
    if (b.action === 'supprimer') { await remove(path(id)); return res.json({ ok: true }); }
    const a = await readJson(path(id)); if (!a) return res.status(401).json({ error: 'Compte supprimé' });
    if (b.action === 'sauver') {
      a.data = clean(b.data); a.maj = now; const g = game(b.partie); if (g) a.parties = [...(a.parties || []), g].slice(-50);
      await write(path(id), JSON.stringify(a));
    } else if (b.action !== 'lire') return res.status(400).json({ error: 'Action inconnue' });
    res.json(view(a));
  } catch (e) { console.error('compte :', e.message); res.status(500).json({ error: 'Enregistrement impossible pour le moment.' }); }
}
