import { useState } from 'react';
import { sb } from './lib/supabase';
import { gsave } from './lib/storage';

const inp = 'w-full bg-app border border-line rounded-xl p-3 outline-none focus:border-cyan-500';
const Shell = ({ children }) => (
  <div dir="rtl" className="min-h-dvh flex items-center justify-center px-6">
    <div className="w-full max-w-sm bg-card border border-line rounded-2xl p-6 space-y-4">
      <div className="flex flex-col items-center gap-2"><img src="/logo.png" alt="DA Live" className="w-28 h-28 object-contain" /><h1 className="font-bold text-lg">DA Live</h1></div>
      {children}
    </div>
  </div>
);

export default function Auth() {
  const [mode, setMode] = useState('in'), [u, setU] = useState(''), [p, setP] = useState(''), [err, setErr] = useState(''), [ok, setOk] = useState(''), [busy, setBusy] = useState(false);
  const go = async () => {
    const email = u.trim();
    if (!email.includes('@')) return setErr('הכנס אימייל תקין');
    if (mode !== 'forgot' && p.length < 6) return setErr('סיסמה: לפחות 6 תווים');
    setBusy(true); setErr(''); setOk(''); gsave('last', Date.now());
    try {
      if (mode === 'forgot') {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
        if (error) setErr(error.message); else setOk('נשלח מייל עם קישור לאיפוס הסיסמה. בדוק גם בספאם.');
      } else if (mode === 'up') {
        const { data, error } = await sb.auth.signUp({ email, password: p });
        if (error) setErr(error.message); else if (!data.session) setOk('נשלח מייל אימות. אשר אותו ואז היכנס.');
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password: p });
        if (error) setErr('אימייל או סיסמה שגויים');
      }
    } catch (e) { setErr(e.message || 'שגיאת רשת'); }
    setBusy(false);
  };
  const swap = (m) => { setMode(m); setErr(''); setOk(''); };
  return (
    <Shell>
      <input className={inp} dir="ltr" type="email" placeholder="אימייל" autoCapitalize="none" autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} />
      {mode !== 'forgot' && <input className={inp} dir="ltr" type="password" placeholder="סיסמה" autoComplete={mode === 'up' ? 'new-password' : 'current-password'} value={p} onChange={(e) => setP(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />}
      {err && <p className="text-xs text-red-500">{err}</p>}
      {ok && <p className="text-xs text-emerald-600">{ok}</p>}
      <button onClick={go} disabled={busy} className="w-full bg-cyan-500 text-black font-bold rounded-xl py-3">{mode === 'in' ? 'כניסה' : mode === 'up' ? 'יצירת חשבון' : 'שלח קישור איפוס'}</button>
      {mode === 'in' && <button onClick={() => swap('forgot')} className="w-full text-xs text-mute">שכחתי סיסמה</button>}
      <button onClick={() => swap(mode === 'up' ? 'in' : mode === 'forgot' ? 'in' : 'up')} className="w-full text-xs text-mute">{mode === 'in' ? 'אין חשבון? הרשמה' : 'יש חשבון? כניסה'}</button>
    </Shell>
  );
}

// Shown after the user opens the password-reset link from the email.
export function Recovery({ onDone }) {
  const [p, setP] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const go = async () => {
    if (p.length < 6) return setErr('סיסמה: לפחות 6 תווים');
    setBusy(true); setErr('');
    const { error } = await sb.auth.updateUser({ password: p });
    setBusy(false);
    if (error) setErr(error.message); else onDone();
  };
  return (
    <Shell>
      <p className="text-sm text-center">בחר סיסמה חדשה</p>
      <input className={inp} dir="ltr" type="password" placeholder="סיסמה חדשה" autoComplete="new-password" value={p} onChange={(e) => setP(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />
      {err && <p className="text-xs text-red-500">{err}</p>}
      <button onClick={go} disabled={busy} className="w-full bg-cyan-500 text-black font-bold rounded-xl py-3">שמור סיסמה</button>
    </Shell>
  );
}
