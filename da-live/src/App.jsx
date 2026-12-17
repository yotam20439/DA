import { useState, useEffect } from 'react';
import { gload, gsave, startSession, endSession, pull, flush } from './lib/storage';
import { sb, configured } from './lib/supabase';
import Auth, { Recovery } from './Auth';
import Tracker from './Tracker';

const IDLE = 5 * 3600 * 1000; // auto sign-out after 5h of inactivity
const lastActive = () => gload('last', Date.now());

export default function App() {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false), [rev, setRev] = useState(0);
  const [recovery, setRecovery] = useState(() => typeof location !== 'undefined' && /type=recovery/.test(location.hash));
  const [dark, setDark] = useState(() => gload('theme', 'light') === 'dark');
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); gsave('theme', dark ? 'dark' : 'light'); }, [dark]);

  useEffect(() => {
    if (!configured) { setReady(true); return; }
    const init = async (session) => {
      if (session && Date.now() - lastActive() > IDLE) { await sb.auth.signOut(); endSession(); setUser(null); setReady(true); return; }
      if (session) { startSession(session.user.id); if (await pull()) setRev((r) => r + 1); setUser(session.user.email); }
      else { endSession(); setUser(null); }
      setReady(true);
    };
    sb.auth.getSession().then(({ data }) => init(data.session)).catch(() => setReady(true));
    const { data: l } = sb.auth.onAuthStateChange((ev, session) => {
      if (ev === 'PASSWORD_RECOVERY') setRecovery(true);
      if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') init(session);
    });
    const vis = async () => { if (document.visibilityState === 'visible' && (await pull())) setRev((r) => r + 1); };
    document.addEventListener('visibilitychange', vis);
    return () => { l.subscription.unsubscribe(); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const logout = async () => { await flush(); await sb.auth.signOut(); };
  useEffect(() => {
    if (!user) return;
    let t = 0;
    const mark = () => { const n = Date.now(); if (n - t > 30000) { t = n; gsave('last', n); } };
    const chk = () => { if (Date.now() - lastActive() > IDLE) logout(); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    document.addEventListener('visibilitychange', chk);
    const iv = setInterval(chk, 60000);
    return () => { evs.forEach((e) => window.removeEventListener(e, mark)); document.removeEventListener('visibilitychange', chk); clearInterval(iv); };
  }, [user]);

  if (!configured) return <div dir="rtl" className="p-6 text-sm">חסרים VITE_SUPABASE_URL ו-VITE_SUPABASE_ANON_KEY. ראה README.</div>;
  if (!ready) return null;
  if (recovery) return <Recovery onDone={() => { history.replaceState(null, '', location.pathname); setRecovery(false); }} />;
  return user ? <Tracker key={user + rev} user={user} onLogout={logout} dark={dark} setDark={setDark} /> : <Auth />;
}
