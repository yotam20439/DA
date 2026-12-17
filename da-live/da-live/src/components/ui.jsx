import { X, Minus, Plus } from 'lucide-react';
import { CATS, MEALS, MEAL_ICON, fmt, q } from '../lib/constants';

export const card = 'bg-card border border-line rounded-2xl';
export const sbtn = 'w-10 h-10 rounded-lg bg-soft flex items-center justify-center active:scale-95';
export const inputCls = 'bg-app border border-line rounded-xl p-3 text-sm w-full outline-none focus:border-cyan-500';
export const primary = 'bg-cyan-500 text-black font-bold rounded-xl';
export const link = 'text-xs font-bold text-cyan-600 dark:text-cyan-400';

export function Chips({ s }) {
  return <div className="flex gap-1.5 flex-wrap">{CATS.map(([k, l, c]) => s[k] > 0 && <span key={k} className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: c + '22', color: c }}>{l} {fmt(s[k])}</span>)}</div>;
}

export function Rings({ items }) {
  return (
    <svg width="132" height="132" viewBox="0 0 132 132" className="-rotate-90">
      {items.map(({ v, t, c }, i) => { const r = 58 - i * 13, C = 2 * Math.PI * r, p = t ? Math.min(v / t, 1) : 0; return (
        <g key={i}>
          <circle cx="66" cy="66" r={r} strokeWidth="9" fill="none" style={{ stroke: 'var(--soft)' }} />
          <circle cx="66" cy="66" r={r} stroke={c} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} style={{ transition: 'stroke-dashoffset .6s' }} />
        </g>); })}
    </svg>
  );
}

export function Ring({ label, v, t, c }) {
  const r = 30, C = 2 * Math.PI * r, p = t ? Math.min(v / t, 1) : 0, left = t - v, over = t > 0 && left < 0;
  return (
    <div className={`${card} p-3 flex flex-col items-center`}>
      <div className="relative w-[76px] h-[76px]">
        <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
          <circle cx="38" cy="38" r={r} strokeWidth="7" fill="none" style={{ stroke: 'var(--soft)' }} />
          <circle cx="38" cy="38" r={r} stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
          <span className="text-lg font-bold">{t ? fmt(Math.abs(left)) : fmt(v)}</span>
          <span className="text-[10px] text-mute">{!t ? 'אכלת' : over ? '⚠ חריגה' : 'נשארו'}</span>
        </div>
      </div>
      <div className="text-xs font-bold mt-1" style={{ color: c }}>{label}</div>
      <div className="text-[11px] text-mute">{t ? `אכלת ${fmt(v)} מתוך ${fmt(t)} ⭐` : 'נספר בתוך 12 הכוכבים'}</div>
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end" onClick={onClose}>
      <div className="w-full max-h-[92dvh] overflow-y-auto bg-card rounded-t-3xl p-5 space-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center"><h3 className="font-bold">{title}</h3><button onClick={onClose} aria-label="סגור"><X className="w-5 h-5 text-mute" /></button></div>
        {children}
      </div>
    </div>
  );
}

export function MealPicker({ value, onChange }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {Object.entries(MEALS).map(([k, l]) => <button key={k} onClick={() => onChange(k)} className={`px-3 py-1.5 rounded-full text-xs border ${value === k ? 'bg-cyan-500 text-black border-cyan-500 font-bold' : 'border-line text-mute'}`}>{MEAL_ICON[k]} {l}</button>)}
    </div>
  );
}

export function SubTabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-1 p-1 rounded-xl bg-soft">
      {tabs.map(([k, l]) => <button key={k} onClick={() => onChange(k)} className={`flex-1 py-2 rounded-lg text-sm ${value === k ? 'bg-card font-bold shadow-sm' : 'text-mute'}`}>{l}</button>)}
    </div>
  );
}

export function Stepper({ value, onChange, step = 0.5, min = 0 }) {
  return (
    <div className="flex items-center gap-2">
      <button className={sbtn} onClick={() => onChange(Math.max(min, q((value || 0) - step)))} aria-label="הפחת"><Minus className="w-4 h-4" /></button>
      <span className="w-10 text-center font-bold">{fmt(value || 0)}</span>
      <button className={sbtn} onClick={() => onChange(q((value || 0) + step))} aria-label="הוסף"><Plus className="w-4 h-4" /></button>
    </div>
  );
}

export function StarEditor({ stars, onChange }) {
  return CATS.map(([k, l, c]) => (
    <div key={k} className="flex items-center justify-between">
      <span className="text-sm font-medium" style={{ color: c }}>{l}</span>
      <Stepper value={stars[k]} onChange={(v) => onChange({ ...stars, [k]: v })} />
    </div>
  ));
}
