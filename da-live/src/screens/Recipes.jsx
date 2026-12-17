import { useState } from 'react';
import { Loader2, Trash2, ChevronDown } from 'lucide-react';
import { useApp } from '../app-context';
import { CATS, q, fmt } from '../lib/constants';
import { parseMeal } from '../lib/aiParser';
import { card, sbtn, Chips, Stepper, inputCls, primary } from '../components/ui';
import Confirm from '../components/Confirm';

// Stars per serving, derived from the saved total so the serving count can be changed any time.
export const perServing = (r) => {
  const n = r.servings || 1, t = r.total || r.stars, s = {};
  for (const [k] of CATS) s[k] = q((t[k] || 0) / n);
  return s;
};

function RecipeCard({ r }) {
  const A = useApp();
  const [portions, setPortions] = useState(1), [open, setOpen] = useState(false);
  const per = perServing(r), n = r.servings || 1;
  const setServings = (v) => A.setRecipes(A.recipes.map((x) => (x.id === r.id ? { ...x, total: x.total || x.stars, servings: Math.max(1, v) } : x)));
  const log = () => {
    const s = {}; for (const [k] of CATS) s[k] = q(per[k] * portions);
    A.addMeal({ meal_name: portions === 1 ? r.meal_name : `${r.meal_name} (${fmt(portions)} מנות)`, stars: s, explanation: 'מספר המתכונים' });
    A.setTab('log');
  };
  const del = () => { const prev = A.recipes; A.setRecipes(prev.filter((x) => x.id !== r.id)); A.notify('המתכון נמחק', () => A.setRecipes(prev)); };
  return (
    <div className={`${card} p-3 space-y-3`}>
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1"><div className="text-sm font-semibold">{r.meal_name}</div><Chips s={per} /><div className="text-[10px] text-mute">לכל מנה (מתכון ל-{n} מנות)</div></div>
        <button aria-label="מחק מתכון" className={sbtn} onClick={del}><Trash2 className="w-4 h-4 text-mute" /></button>
      </div>
      <div className="flex items-center justify-between text-xs"><span>המתכון מחולק ל-</span><Stepper value={n} onChange={setServings} step={1} min={1} /></div>
      <div className="flex items-center justify-between text-xs"><span>כמה מנות אכלת?</span><Stepper value={portions} onChange={setPortions} step={0.5} min={0.5} /></div>
      <button onClick={log} className={`w-full py-2 text-sm ${primary}`}>רשום ליומן</button>
      {r.text && <button onClick={() => setOpen(!open)} className="text-[11px] text-mute flex items-center gap-1"><ChevronDown className={`w-3 h-3 ${open ? 'rotate-180' : ''}`} />רכיבים</button>}
      {open && <p className="text-xs text-mute whitespace-pre-wrap">{r.text}</p>}
    </div>
  );
}

export default function Recipes() {
  const A = useApp();
  const [name, setName] = useState(''), [sv, setSv] = useState(4), [text, setText] = useState(''), [busy, setBusy] = useState(false), [res, setRes] = useState(null), [err, setErr] = useState('');
  const go = async () => {
    if (!text.trim()) return;
    setBusy(true); setErr('');
    const r = await parseMeal('מתכון שלם – סה"כ לכל המתכון (לפני חלוקה למנות): ' + text, null, A.known);
    setBusy(false);
    if (!r.success) return setErr(r.error);
    const n = Math.max(1, +sv || 1), s = {};
    for (const [k] of CATS) s[k] = q(r.data.stars[k] / n);
    setRes({ meal_name: name || r.data.meal_name, stars: s, n, text: text.trim(), explanation: `${r.data.explanation} (חולק ב-${n} מנות)` });
  };
  const save = (m) => {
    const total = {}; for (const [k] of CATS) total[k] = (m.stars[k] || 0) * m.n;
    A.setRecipes([...A.recipes, { id: String(Date.now()), meal_name: m.meal_name, text: m.text, servings: m.n, total, stars: m.stars }]);
    setRes(null); setText(''); setName(''); A.notify('✓ נשמר בספר המתכונים');
  };
  return (
    <div className="space-y-4">
      <div className={`${card} p-4 space-y-3`}>
        <h2 className="font-bold text-sm">מחשבון מתכון</h2>
        <div className="flex gap-2"><input className={inputCls} placeholder="שם המתכון" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inputCls + ' !w-20'} type="number" min="1" value={sv} onChange={(e) => setSv(e.target.value)} aria-label="מנות" /></div>
        <textarea className={inputCls} rows={5} placeholder="רכיבים וכמויות (כל רכיב בשורה)…" value={text} onChange={(e) => setText(e.target.value)} />
        {err && <p className="text-xs text-red-500">{err}</p>}
        <button onClick={go} disabled={busy} className={`w-full py-2.5 text-sm flex justify-center gap-2 ${primary}`}>{busy && <Loader2 className="w-4 h-4 animate-spin" />}חשב כוכבים למנה</button>
      </div>
      {res && <Confirm m={res} set={setRes} slots={false} label="שמור לספר" onCancel={() => setRes(null)} onSave={save} />}
      {!A.recipes.length && !res && <p className="text-xs text-mute text-center py-4">ספר המתכונים ריק. הוסף מתכון למעלה.</p>}
      {A.recipes.map((r) => <RecipeCard key={r.id} r={r} />)}
    </div>
  );
}
