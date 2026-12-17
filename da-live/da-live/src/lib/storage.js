// Per-user key/value store: in-memory cache + localStorage (offline) + Supabase table `kv` (sync).
import { sb } from './supabase';
let uid = null, cache = {};
const timers = {};
const LK = 'dalive:cache:';
const persist = () => { try { localStorage.setItem(LK + uid, JSON.stringify(cache)); } catch {} };

export const startSession = (id) => {
  if (uid === id) return;
  uid = id;
  try { cache = JSON.parse(localStorage.getItem(LK + id) || '{}'); } catch { cache = {}; }
};
export const endSession = () => { uid = null; cache = {}; };

export const load = (k, d) => (cache[k] !== undefined ? cache[k] : d);
export const save = (k, v) => {
  if (!uid || JSON.stringify(cache[k]) === JSON.stringify(v)) return;
  cache[k] = v; persist();
  clearTimeout(timers[k]);
  timers[k] = setTimeout(() => push(k), 600);
};
async function push(k) {
  delete timers[k];
  try { await sb.from('kv').upsert({ user_id: uid, key: k, value: cache[k], updated_at: new Date().toISOString() }); } catch {}
}
export const flush = () => Promise.all(Object.keys(timers).map((k) => { clearTimeout(timers[k]); return push(k); }));

// Pull remote data; returns true if anything changed (last-write-wins per key).
export async function pull() {
  if (!uid) return false;
  try {
    const { data, error } = await sb.from('kv').select('key,value');
    if (error || !data) return false;
    let changed = false;
    for (const r of data) {
      if (timers[r.key]) continue;
      if (JSON.stringify(cache[r.key]) !== JSON.stringify(r.value)) { cache[r.key] = r.value; changed = true; }
    }
    if (changed) persist();
    return changed;
  } catch { return false; }
}

// Device-level (not synced): theme.
export const gload = (k, d) => { try { const v = localStorage.getItem('dalive:' + k); return v ? JSON.parse(v) : d; } catch { return d; } };
export const gsave = (k, v) => { try { localStorage.setItem('dalive:' + k, JSON.stringify(v)); } catch {} };

// Backup helpers
export const dump = () => ({ ...cache });
export const restore = (obj) => { for (const k of Object.keys(obj)) { cache[k] = obj[k]; timers[k] = setTimeout(() => push(k), 100); } persist(); };
