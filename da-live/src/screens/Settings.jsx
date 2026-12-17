import { useState } from 'react';
import { LogOut, Download, Upload, Bell, Smartphone, KeyRound } from 'lucide-react';
import { useApp } from '../app-context';
import { CATS, fmt, MEALS } from '../lib/constants';
import { defaultTargets, weekNo } from '../lib/targets';
import { today } from '../lib/constants';
import { askPermission, canNotify, DEFAULT_TIMES } from '../lib/reminders';
import { usePWAInstall, isStandalone, isIOS } from '../lib/pwa';
import { exportJSON, exportCSV, readJSONFile } from '../lib/export';
import { dump, restore, flush } from '../lib/storage';
import { sb } from '../lib/supabase';
import { card, inputCls, sbtn } from '../components/ui';

const Field = ({ label, children }) => <label className="flex-1 text-xs text-mute">{label}<div className="mt-1">{children}</div></label>;
const inp = inputCls + ' !p-2';

export default function Settings() {
  const A = useApp();
  const { cfg, setCfg, T, notify } = A;
  const [pw, setPw] = useState(''), [info, setInfo] = useState(false);
  const { can, install } = usePWAInstall();
  const set = (p) => setCfg({ ...cfg, ...p });
  const remind = cfg.remind || { on: false, times: DEFAULT_TIMES };

  const week = weekNo(cfg.startDate, today());
  const resetBudget = () => { setCfg({ ...cfg, custom: false }); notify(`✓ חזרת לתקציב המומלץ (שבוע ${week})`); };
  const toggleRemind = async () => {
    if (!remind.on) {
      if (!canNotify()) return notify('הדפדפן לא תומך בהתראות');
      if ((await askPermission()) !== 'granted') return notify('ההתראות חסומות. אפשר אותן בהגדרות הדפדפן');
    }
    set({ remind: { ...remind, on: !remind.on, times: remind.times || DEFAULT_TIMES } });
  };
  const changePw = async () => {
    if (pw.length < 6) return notify('סיסמה: לפחות 6 תווים');
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) notify(error.message); else { setPw(''); notify('✓ הסיסמה עודכנה'); }
  };
  const importFile = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { restore(await readJSONFile(f)); await flush(); location.reload(); } catch (er) { notify(er.message); }
  };

  return (
    <div className="space-y-4">
      <div className={`${card} p-4 space-y-3`}>
        <h2 className="font-bold text-sm">פרופיל ותקציב כוכבים</h2>
        <div className="flex gap-2">
          <Field label='משקל (ק"ג)'><input type="number" className={inp} value={cfg.weight || ''} onChange={(e) => set({ weight: parseFloat(e.target.value) || 0 })} /></Field>
          <Field label="משקל יעד"><input type="number" step="0.1" className={inp} value={cfg.goalWeight || ''} onChange={(e) => set({ goalWeight: e.target.value })} /></Field>
          <Field label="מטרה"><select className={inp} value={cfg.goal} onChange={(e) => set({ goal: e.target.value })}><option value="cut">הרזיה</option><option value="maintain">שמירה</option></select></Field>
        </div>
        <p className="text-[11px] text-mute leading-relaxed">התקציב היומי לפי מודל הכוכבים: {T.total} כוכבים ביום, מתוכם חלבון {fmt(T.protein)}, שומן 3–4, וכוכבים אדומים (פחמימה, מתוקים, חטיפים) עד {fmt(T.carbs)}. השבוע הנוכחי בתוכנית: {week}. בשבוע הראשון המקסימום האדום הוא 2, ואחר כך 3. פרי וירק עמילני נספרים בתוך הסך הכללי. זו הערכה ולא נוסחה רשמית.</p>
        <div className="grid grid-cols-2 gap-2">
          {[['total', 'סה״כ כוכבים ליום', '#0891b2'], ...CATS.filter(([k]) => k !== 'fruit')].map(([k, l, c]) => <label key={k} className="text-xs" style={{ color: c }}>{k === 'carbs' ? 'אדום (מקסימום)' : l}<input type="number" step="0.5" className={inp + ' text-ink mt-1'} value={T[k]} onChange={(e) => set({ custom: true, targets: { ...T, [k]: parseFloat(e.target.value) || 0 } })} /></label>)}
        </div>
        {cfg.custom && <button className="w-full bg-soft rounded-xl py-2 text-sm font-bold" onClick={resetBudget}>חזרה לתקציב המומלץ</button>}
      </div>

      <div className={`${card} p-4 space-y-3`}>
        <div className="flex items-center justify-between"><h2 className="font-bold text-sm flex items-center gap-2"><Bell className="w-4 h-4" />תזכורות לארוחות</h2>
          <button onClick={toggleRemind} role="switch" aria-checked={remind.on} className={`w-12 h-7 rounded-full p-0.5 transition ${remind.on ? 'bg-cyan-500' : 'bg-soft'}`}><span className={`block w-6 h-6 rounded-full bg-white shadow transition ${remind.on ? '-translate-x-5' : ''}`} /></button></div>
        {remind.on && <div className="grid grid-cols-3 gap-2">
          {Object.keys(DEFAULT_TIMES).map((k) => <label key={k} className="text-xs text-mute">{MEALS[k]}<input type="time" className={inp + ' mt-1'} value={(remind.times || DEFAULT_TIMES)[k]} onChange={(e) => set({ remind: { ...remind, times: { ...DEFAULT_TIMES, ...remind.times, [k]: e.target.value } } })} /></label>)}
        </div>}
        <p className="text-[11px] text-mute">התזכורת מופיעה אם עד השעה שנקבעה לא הוזנה הארוחה. היא עובדת כשהאפליקציה פתוחה או פעילה ברקע. התראות כשהאפליקציה סגורה לגמרי דורשות שרת התראות. באייפון צריך קודם להוסיף למסך הבית.</p>
      </div>

      {!isStandalone() && (can || isIOS()) && (
        <div className={`${card} p-4 space-y-2`}>
          <h2 className="font-bold text-sm flex items-center gap-2"><Smartphone className="w-4 h-4" />התקנה כאפליקציה</h2>
          {can ? <button onClick={install} className="w-full bg-cyan-500 text-black font-bold rounded-xl py-2.5 text-sm">הוסף למסך הבית</button>
            : <p className="text-xs text-mute">ב-Safari: לחץ על כפתור השיתוף ואז "הוסף למסך הבית".</p>}
        </div>
      )}

      <div className={`${card} p-4 space-y-3`}>
        <h2 className="font-bold text-sm flex items-center gap-2"><KeyRound className="w-4 h-4" />חשבון וגיבוי</h2>
        <div className="flex gap-2"><input type="password" dir="ltr" className={inp} placeholder="סיסמה חדשה" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /><button onClick={changePw} className="px-4 rounded-xl bg-soft text-sm font-bold shrink-0">עדכן</button></div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => exportJSON(dump())} className="bg-soft rounded-xl py-2.5 text-sm flex items-center justify-center gap-1.5"><Download className="w-4 h-4" />גיבוי מלא</button>
          <button onClick={() => exportCSV(A.logs)} className="bg-soft rounded-xl py-2.5 text-sm flex items-center justify-center gap-1.5"><Download className="w-4 h-4" />יומן ל-CSV</button>
        </div>
        <label className="w-full bg-soft rounded-xl py-2.5 text-sm flex items-center justify-center gap-1.5 cursor-pointer"><Upload className="w-4 h-4" />שחזור מגיבוי<input type="file" accept="application/json,.json" hidden onChange={importFile} /></label>
      </div>
      <button onClick={A.onLogout} className={`${card} w-full py-3 text-sm flex items-center justify-center gap-2`}><LogOut className="w-4 h-4" />התנתק ({A.user})</button>
    </div>
  );
}
