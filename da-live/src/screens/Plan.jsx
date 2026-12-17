import { useState } from 'react';
import { Plus, Trash2, Check, Copy } from 'lucide-react';
import { useApp } from '../app-context';
import { MEALS, MEAL_ICON, MEAL_DEF, MAIN, fmt, today, weekDays, wkStart, addDays, dayNum, isBuiltIn } from '../lib/constants';
import { mainSum, totals } from '../lib/stats';
import { card, sbtn, Chips, Sheet, SubTabs, inputCls, link } from '../components/ui';
import Recipes, { perServing } from './Recipes';

const DAY_FULL = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

function PlanAdd({ target, onPick, onClose }) {
  const A = useApp();
  const [src, setSrc] = useState('fav'), [term, setTerm] = useState('');
  const match = (n) => !term.trim() || n.toLowerCase().includes(term.trim().toLowerCase());
  const favs = [...A.presets.filter((p) => !isBuiltIn(p)), ...A.presets.filter(isBuiltIn)].filter((p) => match(p.meal_name));
  const recs = A.recipes.filter((r) => match(r.meal_name));
  return (
    <Sheet title={`הוספה לתפריט · ${MEALS[target.meal]}`} onClose={onClose}>
      <SubTabs tabs={[['fav', 'מועדפים'], ['rec', 'מתכונים']]} value={src} onChange={setSrc} />
      <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="חיפוש" className={inputCls} />
      <div className="space-y-2 max-h-72 overflow-y-auto">
        {src === 'fav' && favs.map((f) => (
          <button key={f.id} onClick={() => onPick({ name: f.meal_name, stars: f.stars })} className="w-full bg-app border border-line rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-right">
            <div className="space-y-1"><div className="text-sm font-medium">{f.meal_name}</div><Chips s={f.stars} /></div><Plus className="w-5 h-5 text-cyan-600 shrink-0" /></button>
        ))}
        {src === 'rec' && recs.map((r) => (
          <button key={r.id} onClick={() => onPick({ name: r.meal_name, stars: perServing(r), recipeId: r.id })} className="w-full bg-app border border-line rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-right">
            <div className="space-y-1"><div className="text-sm font-medium">{r.meal_name}</div><Chips s={perServing(r)} /></div><Plus className="w-5 h-5 text-cyan-600 shrink-0" /></button>
        ))}
        {src === 'rec' && !recs.length && <p className="text-xs text-mute text-center py-3">אין מתכונים. הוסף בלשונית "מתכונים".</p>}
      </div>
    </Sheet>
  );
}

function Planner({ wk, setWk }) {
  const A = useApp();
  const [add, setAdd] = useState(null);
  const days = weekDays(wk), T = mainSum(A.T), isCur = wk === wkStart(today());
  const items = (d) => A.plan[d] || [];
  const setDay = (d, fn) => A.setPlan((p) => ({ ...p, [d]: fn(p[d] || []) }));
  const put = (it) => { setDay(add.date, (l) => [...l, { id: String(Date.now() + Math.random()), meal: add.meal, ...it }]); setAdd(null); A.notify(`נוסף לתפריט: ${it.name}`); };
  const eat = (d, it) => { A.addMeal({ meal_name: it.name, stars: it.stars, date: d, meal: it.meal, time: MEAL_DEF[it.meal], explanation: 'מהתפריט' }, { stay: true }); setDay(d, (l) => l.map((x) => (x.id === it.id ? { ...x, done: true } : x))); };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button onClick={() => setWk(addDays(wk, -7))} className="px-3 py-1 text-mute" aria-label="שבוע קודם">‹</button>
        <div className="text-sm font-bold">{isCur ? 'השבוע' : `שבוע ${dayNum(wk)}.${wk.slice(5, 7)}`}{!isCur && <button className={`mr-2 ${link}`} onClick={() => setWk(wkStart(today()))}>להיום</button>}</div>
        <button onClick={() => setWk(addDays(wk, 7))} className="px-3 py-1 text-mute" aria-label="שבוע הבא">›</button>
      </div>
      {days.map((d, i) => {
        const plan = items(d), planned = mainSum(totals(plan.map((x) => ({ stars: x.stars })))), over = planned > T * 1.05;
        return (
          <section key={d} className={`${card} p-3 space-y-2 ${d === today() ? 'border-cyan-500/60' : ''}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">יום {DAY_FULL[i]} <span className="text-xs font-normal text-mute">{dayNum(d)}.{d.slice(5, 7)}</span></h3>
              <span className="text-[11px]" style={{ color: over ? '#ef4444' : 'var(--mute)' }}>{fmt(planned)} / {fmt(T)} ⭐</span>
            </div>
            {Object.entries(MEALS).map(([mk, ml]) => {
              const rows = plan.filter((x) => x.meal === mk);
              return (
                <div key={mk}>
                  <div className="flex items-center justify-between"><span className="text-xs text-mute">{MEAL_ICON[mk]} {ml}</span><button className={link} onClick={() => setAdd({ date: d, meal: mk })}>+ הוסף</button></div>
                  {rows.map((it) => (
                    <div key={it.id} className={`flex items-center justify-between gap-2 py-1.5 ${it.done ? 'opacity-50' : ''}`}>
                      <div className="space-y-1"><div className="text-sm">{it.name}</div><Chips s={it.stars} /></div>
                      <div className="flex gap-1.5 shrink-0">
                        {d <= today() && !it.done && <button aria-label="אכלתי" onClick={() => eat(d, it)} className={`${sbtn} !w-9 !h-9 text-emerald-600`}><Check className="w-4 h-4" /></button>}
                        {it.done && <span className="text-[11px] text-emerald-600 self-center">✓ נרשם</span>}
                        <button aria-label="הסר" onClick={() => setDay(d, (l) => l.filter((x) => x.id !== it.id))} className={`${sbtn} !w-9 !h-9`}><Trash2 className="w-4 h-4 text-mute" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </section>
        );
      })}
      {add && <PlanAdd target={add} onPick={put} onClose={() => setAdd(null)} />}
    </div>
  );
}

function Shopping({ wk }) {
  const A = useApp();
  const map = new Map();
  const bump = (k, n = 1) => map.set(k, (map.get(k) || 0) + n);
  for (const d of weekDays(wk)) for (const it of A.plan[d] || []) {
    const r = it.recipeId && A.recipes.find((x) => x.id === it.recipeId);
    if (r?.text) r.text.split('\n').map((s) => s.trim()).filter(Boolean).forEach((s) => bump(s)); else bump(it.name);
  }
  const list = [...map.entries()];
  const done = (k) => !!A.shop[`${wk}|${k}`];
  const toggle = (k) => A.setShop({ ...A.shop, [`${wk}|${k}`]: !done(k) });
  const copy = async () => { try { await navigator.clipboard.writeText(list.filter(([k]) => !done(k)).map(([k, n]) => `• ${k}${n > 1 ? ` ×${n}` : ''}`).join('\n')); A.notify('✓ הרשימה הועתקה'); } catch { A.notify('לא ניתן להעתיק'); } };
  return (
    <div className="space-y-3">
      <p className="text-xs text-mute">הרשימה נבנית מהתפריט של {wk === wkStart(today()) ? 'השבוע' : `השבוע שמתחיל ב-${dayNum(wk)}.${wk.slice(5, 7)}`}: רכיבי מתכונים ומנות שתכננת.</p>
      {!list.length && <p className="text-sm text-mute text-center py-8">אין מה לקנות עדיין. הוסף מנות ומתכונים בלשונית "שבועי".</p>}
      {!!list.length && <>
        <section className={`${card} divide-y divide-line`}>
          {list.map(([k, n]) => (
            <button key={k} onClick={() => toggle(k)} className="w-full flex items-center gap-3 px-4 py-3 text-right">
              <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${done(k) ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-line'}`}>{done(k) && <Check className="w-3.5 h-3.5" />}</span>
              <span className={`text-sm flex-1 ${done(k) ? 'line-through text-mute' : ''}`}>{k}</span>{n > 1 && <span className="text-xs text-mute">×{n}</span>}
            </button>
          ))}
        </section>
        <button onClick={copy} className={`${card} w-full py-3 text-sm flex items-center justify-center gap-2`}><Copy className="w-4 h-4" />העתק את מה שנשאר (לוואטסאפ)</button>
      </>}
    </div>
  );
}

export default function Plan() {
  const A = useApp();
  const [wk, setWk] = useState(wkStart(today()));
  return (
    <div className="space-y-4">
      <SubTabs tabs={[['plan', 'שבועי'], ['recipes', 'מתכונים'], ['shop', 'קניות']]} value={A.planSub} onChange={A.setPlanSub} />
      {A.planSub === 'plan' && <Planner wk={wk} setWk={setWk} />}
      {A.planSub === 'recipes' && <Recipes />}
      {A.planSub === 'shop' && <Shopping wk={wk} />}
    </div>
  );
}
