import { MEALS, mealOf } from './constants';

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const exportJSON = (data) => download(`da-live-backup-${new Date().toLocaleDateString('sv')}.json`, JSON.stringify({ app: 'da-live', v: 1, data }), 'application/json');
export function exportCSV(logs) {
  const rows = [['תאריך', 'שעה', 'ארוחה', 'מנה', 'חלבון', 'פחמימה', 'שומן', 'פרי/עמילני']];
  for (const d of Object.keys(logs).sort()) for (const m of logs[d] || [])
    rows.push([d, m.time || '', MEALS[mealOf(m)], `"${String(m.meal_name).replace(/"/g, '""')}"`, m.stars.protein || 0, m.stars.carbs || 0, m.stars.fat || 0, m.stars.fruit || 0]);
  download('da-live-log.csv', '﻿' + rows.map((r) => r.join(',')).join('\n'), 'text/csv;charset=utf-8');
}
export const readJSONFile = (file) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => { try { const j = JSON.parse(r.result); j.app === 'da-live' && j.data ? res(j.data) : rej(new Error('קובץ לא תקין')); } catch { rej(new Error('קובץ לא תקין')); } };
  r.onerror = () => rej(new Error('לא ניתן לקרוא את הקובץ')); r.readAsText(file);
});
