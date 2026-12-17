import { useState } from 'react';
import { Plus, Minus, Pencil, Trash2, Sparkles } from 'lucide-react';
import { useApp } from '../app-context';
import { CATS, MAIN, MEALS, MEAL_ICON, fmt, mealOf, isBuiltIn } from '../lib/constants';
import { mainSum } from '../lib/stats';
import { card, sbtn, Chips, Rings, Ring, primary, link } from '../components/ui';
import Confirm from '../components/Confirm';
import DayStrip from '../components/DayStrip';

export default function Home() {
  const A = useApp();
  const { date, setDate, logs, T, used, meals, presets, setPresets, veg, setVeg, water, setWater, act, setAct } = A;
  const [allFavs, setAllFavs] = useState(false), [pending, setPending] = useState(null);
  const eaten = MAIN.reduce((a, k) => a + used[k], 0), total = mainSum(T);
  const favOrder = [...presets.filter((p) => !isBuiltIn(p)), ...presets.filter(isBuiltIn)];
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const missing = date === A.todayStr ? ([['dinner', 20], ['lunch', 14.5], ['breakfast', 10]].find(([k, h]) => nowH >= h && !meals.some((m) => mealOf(m) === k)) || [])[0] : null;

  return (
    <>
      <DayStrip date={date} setDate={setDate} logs={logs} T={T} />
      {missing && (
        <section className={`${card} p-3 flex items-center justify-between text-sm`}>
          <span>⏰ עדיין לא הזנת ארוחת {MEALS[missing]}</span>
          <button onClick={() => A.openEntry(missing)} className={link}>הזן עכשיו</button>
        </section>
      )}
      <section className={`${card} p-4 flex items-center gap-4`}>
        <div className="relative shrink-0">
          <Rings items={CATS.map(([k, , c]) => ({ v: used[k], t: T[k], c }))} />
          <div className="absolute inset-0 flex items-center justify-center text-lg font-bold">{Math.round((eaten / (total || 1)) * 100)}%</div>
        </div>
        <div className="flex-1 space-y-3">
          <div><span className="text-3xl font-bold">{fmt(eaten)}</span><span className="text-xs text-mute"> ⭐ אכלת</span></div>
          <div><span className="text-3xl font-bold">{fmt(Math.max(0, total - eaten))}</span><span className="text-xs text-mute"> ⭐ נשארו</span></div>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-2.5">
        {CATS.map(([k, l, c]) => <Ring key={k} label={l} v={used[k]} t={T[k]} c={c} />)}
      </section>
      <section className={`${card} px-4 py-3 flex items-center justify-between`}>
        <div><div className="text-xs font-semibold">ירקות חופשיים (0 ⭐)</div><div className="text-[11px] text-mute">יעד מומלץ: 4 מנות</div></div>
        <div className="flex items-center gap-2">
          <button className={sbtn} aria-label="הפחת" onClick={() => setVeg({ ...veg, [date]: Math.max(0, (veg[date] || 0) - 1) })}><Minus className="w-4 h-4" /></button>
          <span className="w-5 text-center font-bold text-emerald-600 dark:text-emerald-400">{veg[date] || 0}</span>
          <button className={sbtn} aria-label="הוסף" onClick={() => setVeg({ ...veg, [date]: (veg[date] || 0) + 1 })}><Plus className="w-4 h-4" /></button>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-2.5">
        {[['💧 מים (כוסות)', water, setWater, 8, 1], ['🏃 פעילות (דק׳)', act, setAct, 0, 10]].map(([l, o, st, tg, step]) => (
          <div key={l} className={`${card} p-3`}>
            <div className="text-xs font-semibold">{l}</div>
            <div className="flex items-center justify-between mt-2">
              <button className={sbtn} aria-label="הפחת" onClick={() => st({ ...o, [date]: Math.max(0, (o[date] || 0) - step) })}><Minus className="w-4 h-4" /></button>
              <span className="font-bold">{o[date] || 0}{tg > 0 && <span className="text-xs text-mute">/{tg}</span>}</span>
              <button className={sbtn} aria-label="הוסף" onClick={() => st({ ...o, [date]: (o[date] || 0) + step })}><Plus className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </section>
      <section>
        <div className="flex gap-2 mb-3">
          <button onClick={() => A.openEntry()} className={`flex-1 py-3 text-sm flex items-center justify-center gap-2 rounded-2xl ${primary}`}><Plus className="w-5 h-5" />הוספת מנה</button>
          <button onClick={() => A.askChat('מה כדאי לי לאכול עכשיו?')} className={`${card} px-4 py-3 text-sm font-bold flex items-center gap-1.5`}><Sparkles className="w-4 h-4 text-cyan-600" />מה לאכול?</button>
        </div>
        <h2 className="text-xs font-semibold text-mute mb-2">מועדפים · הוספה בנגיעה</h2>
        <div className="flex flex-wrap gap-2">
          {(allFavs ? favOrder : favOrder.slice(0, 8)).map((p) => (
            <div key={p.id} className={`${card} shrink-0 px-3 py-2 relative`}>
              <button onClick={() => A.addMeal({ meal_name: p.meal_name, stars: p.stars, explanation: 'הזנה מהירה' })} className="text-right">
                <div className="text-xs font-medium pl-4">{p.meal_name}</div><Chips s={p.stars} /></button>
              <button aria-label="הסר מועדף" onClick={() => { const prev = presets; setPresets(presets.filter((x) => x.id !== p.id)); A.notify('הוסר מהמועדפים', () => setPresets(prev)); }} className="absolute top-1 left-1.5 text-mute text-xs">×</button>
            </div>
          ))}
        </div>
        {favOrder.length > 8 && <button onClick={() => setAllFavs(!allFavs)} className={`mt-2 ${link}`}>{allFavs ? 'הצג פחות' : `הצג את כל המועדפים (${favOrder.length})`}</button>}
      </section>
      {pending && <Confirm m={pending} set={setPending} onCancel={() => setPending(null)} onSave={(m) => { A.addMeal(m); setPending(null); }} label="עדכן" />}
      <section className="space-y-4">
        {Object.entries(MEALS).map(([k, l]) => (
          <div key={k} className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">{MEAL_ICON[k]} {l}</h3>
              <button className={link} onClick={() => A.openEntry(k)}>+ הוסף</button>
            </div>
            {meals.filter((m) => mealOf(m) === k).map((m) => (
              <div key={m.id} className={`${card} p-3 flex justify-between gap-2`}>
                <div className="space-y-1"><div className="text-sm font-semibold">{m.meal_name} <span className="text-[10px] text-mute">{m.time}</span></div><Chips s={m.stars} /></div>
                <div className="flex gap-1.5 items-start">
                  <button aria-label="ערוך" className={sbtn} onClick={() => { setPending({ ...m, date }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil className="w-4 h-4 text-mute" /></button>
                  <button aria-label="מחק" className={sbtn} onClick={() => A.delMeal(m.id)}><Trash2 className="w-4 h-4 text-mute" /></button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}
