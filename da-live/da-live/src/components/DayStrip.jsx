import { ChevronRight, ChevronLeft } from 'lucide-react';
import { weekDays, wkStart, addDays, today, dayNum, dayLetter } from '../lib/constants';
import { isSuccess } from '../lib/stats';

// Week strip like the original app: tap a day to switch the diary to it.
export default function DayStrip({ date, setDate, logs, T }) {
  const t = today(), days = weekDays(date);
  const shift = (n) => { const nd = addDays(date, n * 7); setDate(nd > t ? t : nd); };
  const canNext = addDays(wkStart(date), 7) <= t;
  return (
    <div className="flex items-center gap-1">
      <button onClick={() => shift(-1)} aria-label="שבוע קודם" className="p-1 text-mute"><ChevronRight className="w-5 h-5" /></button>
      <div className="flex-1 grid grid-cols-7 gap-1">
        {days.map((d) => {
          const sel = d === date, fut = d > t, has = (logs[d] || []).length > 0, ok = isSuccess(logs[d], T);
          return (
            <button key={d} disabled={fut} onClick={() => setDate(d)}
              className={`flex flex-col items-center py-1.5 rounded-xl border ${sel ? 'bg-cyan-500 border-cyan-500 text-black' : 'bg-card border-line'} ${fut ? 'opacity-40' : ''}`}>
              <span className={`text-[10px] ${sel ? '' : 'text-mute'}`}>{dayLetter(d)}</span>
              <span className="text-sm font-bold">{dayNum(d)}</span>
              <span className="w-1.5 h-1.5 rounded-full mt-0.5" style={{ background: ok ? '#10b981' : has ? '#f59e0b' : 'transparent' }} />
            </button>
          );
        })}
      </div>
      <button onClick={() => shift(1)} disabled={!canNext} aria-label="שבוע הבא" className="p-1 text-mute disabled:opacity-30"><ChevronLeft className="w-5 h-5" /></button>
    </div>
  );
}
