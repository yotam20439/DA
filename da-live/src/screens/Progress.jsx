import { useState } from 'react';
import { Flame } from 'lucide-react';
import { useApp } from '../app-context';
import { fmt, wkStart, addDays, weekDays, dayLetter, today, MAIN } from '../lib/constants';
import { weekStats, weekRed, streak, badges, mainSum } from '../lib/stats';
import { card, SubTabs } from '../components/ui';
import Weight from './Weight';

function WeekBars({ data, target }) {
  const W = 340, H = 130, base = H - 22, top = 14, max = Math.max(target * 1.25, ...data.map((d) => d.eaten), 1);
  const y = (v) => base - (v / max) * (base - top), bw = 28, gap = (W - 7 * bw) / 8;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }}>
      <line x1="0" x2={W} y1={y(target)} y2={y(target)} stroke="var(--mute)" strokeDasharray="4 4" strokeWidth="1" />
      <text x={W - 2} y={y(target) - 3} fontSize="9" textAnchor="end" fill="var(--mute)">יעד {fmt(target)}</text>
      {data.map((d, i) => {
        const x = gap + i * (bw + gap), over = d.eaten > target * 1.05;
        return (
          <g key={d.date}>
            <rect x={x} y={y(d.eaten)} width={bw} height={Math.max(0, base - y(d.eaten))} rx="6" fill={d.future || !d.logged ? 'var(--soft)' : over ? '#ef4444' : d.ok ? '#10b981' : '#f59e0b'} />
            {d.logged && <text x={x + bw / 2} y={y(d.eaten) - 3} fontSize="9" textAnchor="middle" fill="var(--ink)">{fmt(d.eaten)}</text>}
            <text x={x + bw / 2} y={H - 6} fontSize="10" textAnchor="middle" fill="var(--mute)">{dayLetter(d.date)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Week() {
  const A = useApp();
  const [wk, setWk] = useState(wkStart(today()));
  const data = weekStats(A.logs, wk, A.T), target = mainSum(A.T);
  const logged = data.filter((d) => d.logged), avg = logged.length ? logged.reduce((a, d) => a + d.eaten, 0) / logged.length : 0;
  const st = streak(A.logs, A.T), tr = weekRed(A.logs, wk), bg = badges({ ...A, streakN: st });
  const isCur = wk === wkStart(today());
  return (
    <div className="space-y-4">
      <section className={`${card} p-4 flex items-center gap-4`}>
        <Flame className={`w-10 h-10 ${st ? 'text-orange-500' : 'text-mute'}`} />
        <div><div className="text-2xl font-bold">{st} {st === 1 ? 'יום' : 'ימים'} ברצף</div>
          <div className="text-[11px] text-mute">יום מוצלח = נרשמו ארוחות, ו-70%–105% מכוכבי החלבון, הפחמימה והשומן</div></div>
      </section>
      <section className={`${card} p-4`}>
        <div className="flex items-center justify-between mb-2">
          <button onClick={() => setWk(addDays(wk, -7))} className="px-2 text-mute" aria-label="שבוע קודם">‹</button>
          <h2 className="font-bold text-sm">{isCur ? 'השבוע' : `שבוע ${wk.slice(8)}.${wk.slice(5, 7)}`}</h2>
          <button onClick={() => setWk(addDays(wk, 7))} disabled={isCur} className="px-2 text-mute disabled:opacity-30" aria-label="שבוע הבא">›</button>
        </div>
        <WeekBars data={data} target={target} />
        <div className="grid grid-cols-3 gap-2 mt-3 text-center">
          <div><div className="font-bold">{fmt(avg)}</div><div className="text-[10px] text-mute">ממוצע ליום ⭐</div></div>
          <div><div className="font-bold">{logged.length}/7</div><div className="text-[10px] text-mute">ימי תיעוד</div></div>
          <div><div className="font-bold" style={{ color: tr > A.T.carbs * 7 ? '#ef4444' : '#a855f7' }}>{fmt(tr)}/{fmt(A.T.carbs * 7)}</div><div className="text-[10px] text-mute">כוכבים אדומים</div></div>
        </div>
        <div className="flex gap-3 text-[10px] text-mute mt-2 justify-center"><span>🟢 יעד</span><span>🟠 מתחת</span><span>🔴 חריגה</span></div>
      </section>
      <section className={`${card} p-4`}>
        <h2 className="font-bold text-sm mb-3">הישגים</h2>
        <div className="grid grid-cols-4 gap-2">
          {bg.map((b) => (
            <div key={b.id} className={`flex flex-col items-center text-center gap-1 ${b.done ? '' : 'opacity-35 grayscale'}`}>
              <div className="text-2xl">{b.icon}</div><div className="text-[10px] leading-tight">{b.title}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function Progress() {
  const A = useApp();
  return (
    <div className="space-y-4">
      <SubTabs tabs={[['week', 'שבוע'], ['weight', 'משקל']]} value={A.progressSub} onChange={A.setProgressSub} />
      {A.progressSub === 'weight' ? <Weight /> : <Week />}
    </div>
  );
}
