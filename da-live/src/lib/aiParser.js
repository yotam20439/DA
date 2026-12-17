import { sb } from './supabase';

// Calls our own /api/parse (server holds the shared Gemini key).
async function call(body) {
  try {
    const { data: { session } } = await sb.auth.getSession();
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 70000);
    const r = await fetch('/api/parse', { signal: ctl.signal, method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify(body) });
    clearTimeout(to);
    const j = await r.json().catch(() => ({}));
    return r.ok ? { success: true, data: j.data } : { success: false, error: j.error || 'שגיאת שרת' };
  } catch (e) {
    return { success: false, error: e.name === 'AbortError' ? 'הניתוח לוקח יותר מדי זמן, נסה שוב' : e.message };
  }
}
const pic = (img) => img && { base64: img.base64, mimeType: img.mimeType };
export const parseMeal = (text = '', img = null, known = []) => call({ text, img: pic(img), known });
export const chatTurn = (messages, img, context, known = []) => call({ messages, context, img: pic(img), known });

// Downscale photos (max 1024px JPEG) to stay under Vercel's 4.5MB request limit.
export const shrink = (file) => new Promise((res, rej) => {
  const im = new Image(), url = URL.createObjectURL(file);
  im.onload = () => {
    const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = im.width * k; c.height = im.height * k;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const d = c.toDataURL('image/jpeg', 0.8);
    URL.revokeObjectURL(url);
    res({ base64: d.split(',')[1], mimeType: 'image/jpeg', preview: d });
  };
  im.onerror = rej; im.src = url;
});
