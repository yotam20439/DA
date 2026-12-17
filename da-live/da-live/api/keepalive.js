// Daily ping (Vercel Cron) so the free Supabase project is not paused for inactivity.
export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: 'missing env' });
  try {
    const r = await fetch(`${url}/rest/v1/kv?select=key&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    return res.status(200).json({ ok: r.ok, status: r.status });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e) });
  }
}
