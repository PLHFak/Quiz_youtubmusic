// Stockage privé (Vercel Blob) et jetons signés. Aucun secret dans ce dépôt : tout vient des variables Vercel.
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
const B = globalThis.__blobTest || await import('@vercel/blob');
const A = { access: 'private' };

export const sha = x => createHash('sha256').update(x).digest('hex');
export async function readJson(path) {
  try { const r = await B.get(path, { ...A, useCache: false }); return r?.stream ? await new Response(r.stream).json() : null; }
  catch (e) { if (/not.?found/i.test(e.name + e.message)) return null; throw e; }
}
export const write = (path, body) => B.put(path, body, { ...A, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
export const remove = path => B.del(path);
export async function list(prefix, max = 20000) {
  const out = []; let cursor;
  do { const r = await B.list({ prefix, cursor, limit: 1000 }); out.push(...r.blobs.map(b => b.pathname)); cursor = r.hasMore ? r.cursor : null; } while (cursor && out.length < max);
  return out;
}

export const hashSecret = (x, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(x, salt, 32).toString('hex')}`;
export function checkSecret(x, stored) {
  const [salt, h] = String(stored || '').split(':'); if (!salt || h?.length !== 64) return false;
  return timingSafeEqual(scryptSync(x, salt, 32), Buffer.from(h, 'hex'));
}
const mac = s => { const k = process.env.ADMIN_HASH; if (!k) throw new Error('ADMIN_HASH manquant'); return createHmac('sha256', sha('quiz:' + k)).update(s).digest('base64url'); };
export const sign = (kind, id, days) => { const p = Buffer.from(JSON.stringify({ kind, id, exp: Date.now() + days * 864e5 })).toString('base64url'); return `${p}.${mac(p)}`; };
export function verify(kind, token) {
  const [p, m] = String(token || '').split('.'); if (!p || !m) return null;
  const good = Buffer.from(mac(p)), got = Buffer.from(m); if (good.length !== got.length || !timingSafeEqual(good, got)) return null;
  const d = JSON.parse(Buffer.from(p, 'base64url')); return d.kind === kind && d.exp > Date.now() ? d.id : null;
}
export function sameOrigin(req) { try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; } }
