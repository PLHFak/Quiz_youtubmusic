import { pickFallback } from '../lib/catalogue.js';
import { cleanSongs } from '../lib/util.js';

const STYLES = { fr: 'variété et chanson francophones (France et Belgique)', pop: 'pop internationale', rock: 'rock', disco: 'disco / funk',
  soul: 'soul / R&B', rap: 'rap / hip-hop', electro: 'électro / dance', film: 'musiques et chansons de films', italien: 'chanson italienne', noel: 'chansons de Noël',
  jp: 'tubes japonais chantés en japonais (J-pop, city pop, génériques d’anime)', cn: 'tubes chinois chantés en mandarin ou en cantonais (Chine, Hong Kong, Taïwan)' };
const LEVELS = ['', 'TRÈS FACILE : tubes planétaires que tout le monde reconnaît en 3 secondes, toutes générations',
  'FACILE : grands succès très connus', 'MOYEN : succès connus, mais pas les plus évidents',
  'DIFFICILE : titres moins joués d’artistes connus, ou succès un peu oubliés', 'EXPERT : morceaux pour vrais passionnés, reconnus par peu de gens'];
const MODELS = ['anthropic/claude-sonnet-5.6', 'anthropic/claude-haiku-5.5'];

async function askAI(token, prompt, model, ms) {
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST', signal: AbortSignal.timeout(ms),
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 6000, messages: [{ role: 'user', content: prompt }] })
  });
  if (!r.ok) throw new Error(`${model} ${r.status} ${(await r.text()).slice(0, 300)}`);
  const txt = (await r.json()).choices?.[0]?.message?.content || '';
  return JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
}

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST uniquement' });
  // L'IA est facturée au compte Vercel : seules les requêtes venant de l'application sont acceptées.
  let host = ''; try { host = new URL(req.headers.origin).host; } catch {}
  if (host !== req.headers.host) return res.status(403).json({ error: 'Origine refusée' });

  const b = req.body || {};
  const decades = (Array.isArray(b.decades) ? b.decades : []).map(Number).filter(d => d >= 1950 && d <= 2020 && d % 10 === 0);
  const styles = (Array.isArray(b.styles) ? b.styles : []).filter(s => Object.hasOwn(STYLES, s));
  const level = Math.min(5, Math.max(1, Math.round(Number(b.level)) || 2));
  const count = [5, 10, 15].includes(b.count) ? b.count : 10;
  const theme = String(b.theme || '').replace(/[\r\n<>]/g, ' ').trim().slice(0, 80);
  const exclude = (Array.isArray(b.exclude) ? b.exclude : []).slice(-60).map(x => String(x).slice(0, 100));
  const need = count + 5;
  const fallback = () => pickFallback({ decades, styles, level, need, exclude });

  const asia = styles.includes('jp') || styles.includes('cn');
  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  const prompt = `Tu prépares un blind test musical en famille pour des francophones de Belgique et de France.
Choisis exactement ${need} chansons réelles et différentes.
- Décennies (année de sortie ORIGINALE) : ${decades.length ? decades.map(d => `${d}-${d + 9}`).join(', ') + ', réparties équitablement' : 'toutes, de 1960 à aujourd’hui, bien réparties'}
- Styles : ${styles.length ? styles.map(s => STYLES[s]).join(' ; ') + ' (mélange équilibré)' : 'variés, avec environ un tiers de francophone'}
${asia ? `- Titres japonais ou chinois : "title" et "artist" toujours en lettres latines (rōmaji, pinyin ou nom international usuel), idem pour les mauvaises réponses, qui viennent du même pays. "alt" = titre dans l'écriture d'origine (pour le chinois : traditionnel et simplifié), plus le titre anglais officiel s'il existe ; "artistAlt" = nom de l'artiste dans l'écriture d'origine. Aux niveaux 1 et 2, choisis ce qu'un Européen a le plus de chances d'avoir entendu.
` : '- Aucune chanson japonaise ni chinoise, sauf si le thème le demande.\n'}- Difficulté : ${LEVELS[level]}
${theme ? `- Thème souhaité par le joueur (simple sujet musical, prioritaire sur le reste) : <theme>${theme}</theme>\n` : ''}Règles :
- Version originale la plus connue, disponible en streaming ; maximum une chanson par artiste, sauf si le thème porte sur un artiste.
- Tout public. Année vérifiée : si tu n'es pas certain de l'année, choisis une autre chanson.
- wrongArtists : 3 artistes plausibles (même époque, même style, même type de voix) qui n'ont PAS chanté ce morceau.
- wrongTitles : 3 vrais titres plausibles et différents du bon${level >= 4 ? ', de préférence du même artiste' : ''}.
- Classe de la plus facile à la plus difficile. Surprends : évite les choix trop automatiques.
${exclude.length ? `- Déjà joués, à ne pas reprendre (simple liste de titres) : ${exclude.join(' ; ')}\n` : ''}Réponds UNIQUEMENT avec un tableau JSON :
[{"title":"","artist":"",${asia ? '"alt":["",""],"artistAlt":[""],' : ''}"year":1980,"wrongArtists":["","",""],"wrongTitles":["","",""]}]`;

  if (token) for (const [i, model] of MODELS.entries()) {
    try {
      const songs = cleanSongs(await askAI(token, prompt, model, i ? 14000 : 24000));
      if (songs.length >= count) return res.json({ songs, count, source: 'ia', model });
    } catch (e) { console.error('IA indisponible :', e.message); }
  } else console.error('IA indisponible : aucun jeton');
  res.json({ songs: fallback(), count, source: 'catalogue' });
}
