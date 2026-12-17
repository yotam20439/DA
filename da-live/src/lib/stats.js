import { MAIN, weekDays, addDays, today } from './constants';

export const totals = (meals = []) => {
  const t = { protein: 0, carbs: 0, fat: 0, fruit: 0 };
  for (const m of meals) { for (const k in t) t[k] += m.stars?.[k] || 0; t.carbs += m.stars?.treat || 0; }
  return t;
};
// Works for both eaten totals and targets (targets carry an explicit daily `total`).
export const mainSum = (t) => t.total ?? MAIN.reduce((a, k) => a + (t[k] || 0), 0);

// A "good day": something was logged and main stars landed between 70% and 105% of the target.
export const isSuccess = (meals, T) => {
  if (!meals || !meals.length) return false;
  const r = mainSum(totals(meals)) / (mainSum(T) || 1);
  return r >= 0.7 && r <= 1.05;
};
export const streak = (logs, T) => {
  let d = today(), n = 0;
  if (!(logs[d] || []).length) d = addDays(d, -1); // today not logged yet: don't break the streak
  for (let i = 0; i < 400; i++, d = addDays(d, -1)) { if (isSuccess(logs[d], T)) n++; else break; }
  return n;
};
export const weekStats = (logs, date, T) => weekDays(date).map((d) => {
  const t = totals(logs[d]);
  return { date: d, eaten: mainSum(t), logged: (logs[d] || []).length > 0, ok: isSuccess(logs[d], T), future: d > today() };
});
export const weekRed = (logs, date) => weekDays(date).reduce((a, d) => a + totals(logs[d]).carbs, 0);

export const movingAvg = (rows, win = 7) => rows.map(([d, v], i) => {
  const from = addDays(d, -(win - 1)), pts = rows.slice(0, i + 1).filter(([x]) => x >= from);
  return [d, pts.reduce((a, [, y]) => a + y, 0) / pts.length];
});

export function badges({ logs, weights, cfg, water, veg, streakN }) {
  const days = Object.keys(logs).filter((d) => (logs[d] || []).length).length;
  const wr = Object.entries(weights).filter(([, v]) => v > 0).sort((a, b) => a[0].localeCompare(b[0]));
  const goal = parseFloat(cfg.goalWeight) || 0, first = wr[0]?.[1], last = wr[wr.length - 1]?.[1];
  const reached = goal && first && last && (goal < first ? last <= goal : last >= goal);
  return [
    { id: 'first', icon: '🌟', title: 'ארוחה ראשונה', done: days >= 1 },
    { id: 's3', icon: '🔥', title: '3 ימים ברצף', done: streakN >= 3 },
    { id: 's7', icon: '🏅', title: 'שבוע ברצף', done: streakN >= 7 },
    { id: 'd30', icon: '📅', title: '30 ימי תיעוד', done: days >= 30 },
    { id: 'w1', icon: '⚖️', title: 'שקילה ראשונה', done: wr.length >= 1 },
    { id: 'water', icon: '💧', title: '8 כוסות מים', done: Object.values(water).some((v) => v >= 8) },
    { id: 'veg', icon: '🥦', title: '4 מנות ירק', done: Object.values(veg).some((v) => v >= 4) },
    { id: 'goal', icon: '🏆', title: 'הגעת ליעד', done: !!reached },
  ];
}
