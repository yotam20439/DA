import { Sparkles } from 'lucide-react';
import { mealOf } from '../lib/constants';
import { MealPicker, StarEditor, primary } from './ui';

// Review card: edit stars (and optionally meal/date/time) before saving.
export default function Confirm({ m, set, onSave, onCancel, label = 'הוסף ליומן', slots = true }) {
  return (
    <section className="bg-card border border-cyan-500/40 rounded-2xl p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div><span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-bold flex items-center gap-1"><Sparkles className="w-3 h-3" />לאישור</span>
          <h3 className="text-sm font-bold">{m.meal_name}</h3></div>
        <button onClick={onCancel} className="text-xs text-mute">ביטול</button>
      </div>
      {m.explanation && <p className="text-xs text-mute">{m.explanation}</p>}
      {slots && (
        <div className="space-y-2">
          <MealPicker value={m.meal || mealOf(m)} onChange={(k) => set({ ...m, meal: k })} />
          <div className="flex gap-2">
            <input type="date" value={m.date || ''} onChange={(e) => set({ ...m, date: e.target.value })} className="flex-1 bg-app border border-line rounded-xl p-2 text-sm" />
            <input type="time" value={m.time || ''} onChange={(e) => set({ ...m, time: e.target.value })} className="w-28 bg-app border border-line rounded-xl p-2 text-sm" />
          </div>
        </div>
      )}
      <StarEditor stars={m.stars} onChange={(stars) => set({ ...m, stars })} />
      <button onClick={() => onSave(m)} className={`w-full py-2 text-sm ${primary}`}>{label}</button>
    </section>
  );
}
