import { useState } from 'react';
import { Scale, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { useApp } from '../app-context';
import { kg, sgn, fmtD, today } from '../lib/constants';
import { movingAvg } from '../lib/stats';
import { card, Sheet } from '../components/ui';

function WeightChart({ pts }) {
  const W = 340, H = 150, pad = 10;
  if (pts.length < 2) return <div className="h-24 flex items-center justify-center text-xs text-mute">צריך לפחות שתי שקילות כדי להציג גרף</div>;
  const avg = movingAvg(pts);
  const t0 = new Date(pts[0][0]).getTime(), t1 = new Date(pts[pts.length - 1][0]).getTime() || t0 + 1;
  const vs = pts.map((p) => p[1]), lo = Math.min(...vs) - 0.5, hi = Math.max(...vs) + 0.5;
  const X = (d) => pad + ((new Date(d).getTime() - t0) / (t1 - t0 || 1)) * (W - 2 * pad);
  const Y = (v) => H - pad - ((v - lo) / (hi - lo || 1)) * (H - 2 * pad);
  const line = pts.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }}>
      <polygon points={`${X(pts[0][0])},${H - pad} ${line} ${X(pts[pts.length - 1][0])},${H - pad}`} fill="#14b8a6" fillOpacity="0.15" />
      <polyline points={line} fill="none" stroke="#14b8a6" strokeWidth="2" strokeLinejoin="round" />
      <polyline points={avg.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" />
      {pts.map((p) => <circle key={p[0]} cx={X(p[0])} cy={Y(p[1])} r="3" fill="var(--card)" stroke="#14b8a6" strokeWidth="1.5" />)}
    </svg>
  );
}

const Box = ({ v, label, c }) => (
  <div className="rounded-2xl border-2 px-4 py-2 text-center bg-card" style={{ borderColor: c }}>
    <div className="text-xl font-bold" style={{ color: c }} dir="ltr">{v == null ? '—' : `${sgn(v)} ק"ג`}</div>
    <div className="text-[11px] text-mute">{label}</div>
  </div>
);

export default function Weight() {
  const { weights, setWeights, cfg, date, notify } = useApp();
  const [edit, setEdit] = useState(null);
  const rows = Object.entries(weights).filter(([, v]) => v > 0).sort((a, b) => a[0].localeCompare(b[0]));
  const first = rows[0], last = rows[rows.length - 1], prev = rows[rows.length - 2];
  const goal = parseFloat(cfg.goalWeight) || 0;
  const pct = first && last && goal && goal !== first[1] ? Math.max(0, Math.min(100, Math.round(((last[1] - first[1]) / (goal - first[1])) * 100))) : null;
  const avg = rows.length ? movingAvg(rows).pop()[1] : null;
  const R = 38, C = 2 * Math.PI * R;
  const save = () => {
    const v = parseFloat(edit.value);
    if (!(v > 20 && v < 400) || !edit.date) return;
    const w = { ...weights }; if (edit.orig && edit.orig !== edit.date) delete w[edit.orig];
    w[edit.date] = v; setWeights(w); setEdit(null); notify(`✓ נשמר: ${kg(v)} ק"ג`);
  };
  const del = () => { const w = { ...weights }; delete w[edit.orig]; setWeights(w); setEdit(null); notify('השקילה נמחקה'); };
  return (
    <div className="space-y-4 pb-16">
      <section className={`${card} p-4 flex items-center justify-between gap-3`}>
        <div className="flex flex-col items-center">
          <div className="relative w-24 h-24">
            <svg viewBox="0 0 96 96" className="-rotate-90"><circle cx="48" cy="48" r={R} strokeWidth="9" fill="none" style={{ stroke: 'var(--soft)' }} />
              <circle cx="48" cy="48" r={R} strokeWidth="9" fill="none" stroke="#14b8a6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - (pct || 0) / 100)} /></svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold">{last ? kg(last[1]) : '—'}</div>
          </div>
          <div className="text-xs mt-1"><span className="font-bold text-teal-600">{pct == null ? '—' : pct + '%'}</span> הדרך שעשית</div>
          {!goal && <div className="text-[10px] text-mute">הגדר משקל יעד באזור אישי</div>}
        </div>
        <div className="space-y-2 flex-1 max-w-[170px]">
          <Box v={first && last && rows.length > 1 ? last[1] - first[1] : null} label="מתחילת הדרך" c="#14b8a6" />
          <Box v={prev ? last[1] - prev[1] : null} label="מהשקילה האחרונה" c="#eab308" />
        </div>
      </section>
      <section className={`${card} p-4`}>
        <h2 className="font-bold text-sm flex items-center gap-1.5"><Scale className="w-4 h-4 text-teal-600" />מסלול המשקל שלי</h2>
        {last && <div className="text-xs text-teal-600">שקילה אחרונה: {fmtD(last[0])}</div>}
        <WeightChart pts={rows} />
        {rows.length > 1 && <div className="flex items-center gap-3 text-[11px] text-mute"><span className="flex items-center gap-1"><i className="w-3 h-0.5 bg-teal-500 inline-block" />שקילות</span><span className="flex items-center gap-1"><i className="w-3 border-t-2 border-dashed border-amber-500 inline-block" />ממוצע 7 ימים: <b className="text-ink">{kg(avg)}</b></span></div>}
        {first && <div className="flex justify-between text-[11px] text-mute mt-1"><span>משקל התחלתי<br /><b className="text-ink">{kg(first[1])}</b> · {fmtD(first[0])}</span><span className="text-left">משקל נוכחי<br /><b className="text-ink">{kg(last[1])}</b> · {fmtD(last[0])}</span></div>}
      </section>
      <section className={`${card} divide-y divide-line`}>
        {!rows.length && <p className="text-xs text-mute text-center py-6">עוד אין שקילות. לחץ על + להוספה.</p>}
        {[...rows].reverse().map(([d, v]) => {
          const i = rows.findIndex((r) => r[0] === d), delta = i > 0 ? v - rows[i - 1][1] : null;
          return (
            <button key={d} onClick={() => setEdit({ date: d, orig: d, value: String(v) })} className="w-full flex items-center justify-between px-4 py-3 text-right">
              <span className="text-xs text-mute w-20">{d.split('-').reverse().join('.')}</span>
              <span className="font-bold text-sm">{kg(v)} ק"ג</span>
              {delta == null || delta === 0 ? <span className="w-14 text-center text-xs text-mute">{delta == null ? 'התחלה' : '='}</span> :
                <span className="w-14 flex items-center justify-end gap-1 text-xs font-bold" dir="ltr" style={{ color: delta > 0 ? '#ef4444' : '#14b8a6' }}>
                  {delta > 0 ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}{sgn(delta)}</span>}
            </button>
          );
        })}
      </section>
      <button onClick={() => setEdit({ date: date > today() ? today() : date, orig: null, value: last ? String(last[1]) : String(cfg.weight || '') })} aria-label="הוסף שקילה"
        className="fixed bottom-24 left-5 w-14 h-14 rounded-full bg-teal-500 text-white shadow-lg flex items-center justify-center z-30"><Plus className="w-7 h-7" /></button>
      {edit && (
        <Sheet title={edit.orig ? 'עריכת שקילה' : 'שקילה חדשה'} onClose={() => setEdit(null)}>
          <div className="flex gap-2">
            <input type="date" value={edit.date} max={today()} onChange={(e) => setEdit({ ...edit, date: e.target.value })} className="flex-1 bg-app border border-line rounded-xl p-3" />
            <input type="number" inputMode="decimal" step="0.1" value={edit.value} onChange={(e) => setEdit({ ...edit, value: e.target.value })} placeholder='ק"ג' className="w-28 bg-app border border-line rounded-xl p-3 text-center font-bold" />
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="flex-1 bg-teal-500 text-white font-bold rounded-xl py-3">שמור</button>
            {edit.orig && <button onClick={del} aria-label="מחק" className="px-4 rounded-xl border border-line text-red-500"><Trash2 className="w-5 h-5" /></button>}
          </div>
        </Sheet>
      )}
    </div>
  );
}
