import { useState } from 'react';
import { Camera, Sparkles, Loader2, Plus, ScanLine } from 'lucide-react';
import { today, MEAL_DEF } from '../lib/constants';
import { parseMeal, shrink } from '../lib/aiParser';
import { Sheet, MealPicker, Chips, StarEditor, inputCls, primary, sbtn } from './ui';
import BarcodeSheet from './BarcodeSheet';

// Manual entry (also retroactive): pick favorites (instant, saved stars), or let the AI star a new dish.
export default function EntrySheet({ init, favs, known, onAdd, onClose }) {
  const [meal, setMeal] = useState(init.meal), [date, setDate] = useState(init.date), [time, setTime] = useState(init.time);
  const [term, setTerm] = useState(''), [img, setImg] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [manual, setManual] = useState(null), [scan, setScan] = useState(false);
  const slot = { meal, date, time };
  const hits = favs.filter((f) => !term.trim() || f.meal_name.toLowerCase().includes(term.trim().toLowerCase()));
  const pickMeal = (k) => { setMeal(k); if (date !== today()) setTime(MEAL_DEF[k]); };
  const pick = async (e) => { const f = e.target.files[0]; if (f) { try { setImg(await shrink(f)); } catch { setErr('לא ניתן לטעון את התמונה'); } } e.target.value = ''; };
  const ai = async () => {
    if (!term.trim() && !img) return;
    setBusy(true); setErr('');
    const r = await parseMeal(term.trim(), img, known);
    setBusy(false);
    if (!r.success) return setErr(r.error);
    onAdd({ meal_name: r.data.meal_name, stars: r.data.stars, explanation: r.data.explanation, ...slot });
  };
  if (scan) return <BarcodeSheet slot={slot} onAdd={onAdd} onClose={() => setScan(false)} />;
  return (
    <Sheet title="הוספת מנה" onClose={onClose}>
      <MealPicker value={meal} onChange={pickMeal} />
      <div className="flex gap-2">
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className="flex-1 bg-app border border-line rounded-xl p-2.5 text-sm" />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-28 bg-app border border-line rounded-xl p-2.5 text-sm" />
      </div>
      {!manual ? <>
        <div className="flex gap-2 items-center">
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="חיפוש במועדפים, או תיאור מנה חדשה" className={inputCls} />
          <label className={`${sbtn} !w-11 !h-11 cursor-pointer shrink-0`} aria-label="צלם"><Camera className="w-5 h-5" /><input type="file" accept="image/*" capture="environment" hidden onChange={pick} /></label>
          <button onClick={() => setScan(true)} className={`${sbtn} !w-11 !h-11 shrink-0`} aria-label="ברקוד"><ScanLine className="w-5 h-5" /></button>
        </div>
        {img && <div className="flex items-center gap-2"><img src={img.preview} className="h-14 rounded-lg" /><button className="text-xs text-mute underline" onClick={() => setImg(null)}>הסר</button></div>}
        {(term.trim() || img) && (
          <button onClick={ai} disabled={busy} className={`w-full py-3 text-sm flex items-center justify-center gap-2 ${primary}`}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{hits.length ? 'לא ברשימה? כוכב עם AI והוסף' : 'כוכב עם AI והוסף'}</button>
        )}
        {err && <p className="text-xs text-red-500">{err}</p>}
        <div className="text-xs text-mute flex justify-between items-center"><span>מועדפים (נגיעה = הוספה עם הכוכבים השמורים)</span>
          <button className="underline" onClick={() => setManual({ meal_name: term.trim(), stars: { protein: 0, carbs: 0, fat: 0, fruit: 0 } })}>הזנה ידנית</button></div>
        <div className="space-y-2 max-h-56 overflow-y-auto">
          {!hits.length && <p className="text-xs text-mute text-center py-3">אין התאמה במועדפים</p>}
          {hits.map((f) => (
            <button key={f.id} onClick={() => onAdd({ meal_name: f.meal_name, stars: f.stars, explanation: 'מועדף', ...slot })} className="w-full bg-app border border-line rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-right">
              <div className="space-y-1"><div className="text-sm font-medium">{f.meal_name}</div><Chips s={f.stars} /></div><Plus className="w-5 h-5 text-cyan-600 shrink-0" />
            </button>
          ))}
        </div>
      </> : <>
        <input value={manual.meal_name} onChange={(e) => setManual({ ...manual, meal_name: e.target.value })} placeholder="שם המנה" className={inputCls} />
        <StarEditor stars={manual.stars} onChange={(stars) => setManual({ ...manual, stars })} />
        <div className="flex gap-2">
          <button disabled={!manual.meal_name.trim()} onClick={() => onAdd({ ...manual, meal_name: manual.meal_name.trim(), explanation: 'הזנה ידנית', ...slot })} className={`flex-1 py-3 text-sm ${primary}`}>הוסף</button>
          <button onClick={() => setManual(null)} className="px-4 rounded-xl border border-line text-sm">חזרה</button>
        </div>
      </>}
    </Sheet>
  );
}
