import { norm } from '../lib/util.js';
const STYLES = ['une devinette courte et drôle', 'un rébus uniquement en émojis (3 à 6 émojis)', 'une anecdote vraie et connue, sans nommer personne',
  'une fausse petite annonce humoristique', 'un portrait chinois (« Si c’était un plat, ce serait… »)', 'une question que poserait un professeur malicieux',
  'un message de Père Noël complice', 'un titre de journal people', 'le résumé de ce que raconte la chanson, sans citer les paroles',
  'un détail sonore à écouter (instrument, voix, rythme)', 'une réplique de commentateur sportif'];
const KIND = { a: 'l’artiste', t: 'le titre', y: 'l’année de sortie' };

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ hints: [] });
  let host = ''; try { host = new URL(req.headers.origin).host; } catch {}
  if (host !== req.headers.host) return res.status(403).json({ hints: [] });
  const cut = x => String(x || '').replace(/[\r\n<>]/g, ' ').slice(0, 120);
  const title = cut(req.body?.title), artist = cut(req.body?.artist), year = Number(req.body?.year) || '', kind = KIND[req.body?.kind] ? req.body.kind : 't';
  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  if (!title || !artist || !token) return res.json({ hints: [] });
  const st = [...STYLES].sort(() => Math.random() - .5).slice(0, 3);
  const prompt = `Blind test en famille. Chanson : « ${title} » de ${artist} (${year}). Les joueurs doivent trouver ${KIND[kind]}.
Écris 3 indices en français, 18 mots maximum chacun, du plus vague au plus parlant :
1. ${st[0]}
2. ${st[1]}
3. ${st[2]} ; celui-ci doit presque donner la réponse
Interdit : écrire le titre, le nom de l'artiste (même en partie ou traduit), l'année, ou citer les paroles. N'invente aucun fait : si tu n'es pas sûr, reste sur l'ambiance ou le sens.
Réponds UNIQUEMENT avec un tableau JSON de 3 chaînes.`;
  try {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST', signal: AbortSignal.timeout(12000), headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'anthropic/claude-sonnet-5.6', max_tokens: 1500, messages: [{ role: 'user', content: prompt }] })
    });
    if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
    const txt = (await r.json()).choices?.[0]?.message?.content || '';
    const arr = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
    // Un indice qui contient la réponse est vidé ; l'application met alors un indice de secours.
    const secrets = [norm(title), norm(artist), ...(Array.isArray(req.body?.alt) ? req.body.alt : []).slice(0, 8).map(norm), ...norm(artist).split(' ').filter(w => w.length > 3), String(year)].filter(Boolean);
    const hints = [0, 1, 2].map(i => { const h = String(arr[i] || '').trim().slice(0, 220), n = ` ${norm(h)} `; return secrets.some(s => n.includes(` ${s} `)) ? '' : h; });
    res.json({ hints });
  } catch (e) { console.error('Indices indisponibles :', e.message); res.json({ hints: [] }); }
}
