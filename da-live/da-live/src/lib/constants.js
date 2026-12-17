// Shared constants + small pure helpers.
// Yellow group: protein, fat, fruit/starchy veg. Red group: carbs / sweets / snacks.
export const CATS = [['protein', 'חלבון', '#eab308'], ['carbs', 'פחמימה / מתוק (אדום)', '#ef4444'], ['fat', 'שומן', '#06b6d4'], ['fruit', 'פרי / עמילני', '#84cc16']];
export const MAIN = ['protein', 'carbs', 'fat', 'fruit'];
export const MEALS = { breakfast: 'בוקר', lunch: 'צהריים', dinner: 'ערב', snack: 'ביניים' };
export const MEAL_ICON = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '☕' };
export const MEAL_DEF = { breakfast: '08:00', lunch: '13:00', dinner: '19:00', snack: '16:30' };
export const DAY_LETTER = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

export const PRESETS = [
  { id: 'p1', meal_name: '☕ הפוך קטן', stars: { protein: 0.5, carbs: 0.5, fat: 0, fruit: 0 } },
  { id: 'p2', meal_name: '🥤 שייק חלבון', stars: { protein: 1, carbs: 0, fat: 0, fruit: 0 } },
  { id: 'p3', meal_name: '🍳 2 ביצים', stars: { protein: 1.5, carbs: 0, fat: 0, fruit: 0 } },
  { id: 'p4', meal_name: '🍎 פרי בינוני', stars: { protein: 0, carbs: 0, fat: 0, fruit: 1 } },
  { id: 'p5', meal_name: '🍗 חזה עוף / הודו (100 גרם)', stars: { protein: 1, carbs: 0, fat: 0, fruit: 0 } },
  { id: 'p6', meal_name: '🐟 דג לבן / טונה (100 גרם)', stars: { protein: 1, carbs: 0, fat: 0, fruit: 0 } },
  { id: 'p7', meal_name: '🍣 סלמון (100 גרם)', stars: { protein: 1, carbs: 0, fat: 1, fruit: 0 } },
  { id: 'p8', meal_name: '🥩 בשר בקר רזה (100 גרם)', stars: { protein: 1, carbs: 0, fat: 0.5, fruit: 0 } },
  { id: 'p9', meal_name: '🍗 שניצל אפוי', stars: { protein: 1, carbs: 0.5, fat: 0.5, fruit: 0 } },
  { id: 'p10', meal_name: '🧀 קוטג\' 5% (גביע)', stars: { protein: 1, carbs: 0, fat: 0, fruit: 0 } },
  { id: 'p11', meal_name: '🥛 יוגורט חלבון', stars: { protein: 1, carbs: 0.5, fat: 0, fruit: 0 } },
  { id: 'p12', meal_name: '🥛 כוס חלב 1%', stars: { protein: 0.5, carbs: 0.5, fat: 0.5, fruit: 0 } },
  { id: 'p13', meal_name: '🧀 פרוסת גבינה צהובה', stars: { protein: 0.5, carbs: 0, fat: 0.5, fruit: 0 } },
  { id: 'p14', meal_name: '🍳 חביתה מביצה אחת', stars: { protein: 1, carbs: 0, fat: 0, fruit: 0 } },
  { id: 'p15', meal_name: '🍞 פרוסת לחם מלא', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
  { id: 'p16', meal_name: '🫓 חצי פיתה מחיטה מלאה', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
  { id: 'p17', meal_name: '🍚 אורז מבושל (100 גרם)', stars: { protein: 0, carbs: 1.5, fat: 0, fruit: 0 } },
  { id: 'p18', meal_name: '🍝 פסטה מבושלת (100 גרם)', stars: { protein: 0, carbs: 1.5, fat: 0, fruit: 0 } },
  { id: 'p19', meal_name: '🥔 תפוח אדמה / בטטה אפויים', stars: { protein: 0, carbs: 0, fat: 0, fruit: 1.5 } },
  { id: 'p20', meal_name: '🥣 שיבולת שועל (30 גרם)', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
  { id: 'p21', meal_name: '🍌 בננה', stars: { protein: 0, carbs: 0, fat: 0, fruit: 1 } },
  { id: 'p22', meal_name: '🍘 2 פריכיות אורז', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
  { id: 'p23', meal_name: '🫒 כף שמן זית', stars: { protein: 0, carbs: 0, fat: 1, fruit: 0 } },
  { id: 'p24', meal_name: '🥑 רבע אבוקדו', stars: { protein: 0, carbs: 0, fat: 1, fruit: 0 } },
  { id: 'p25', meal_name: '🌰 חופן אגוזים (15 גרם)', stars: { protein: 0, carbs: 0, fat: 1, fruit: 0 } },
  { id: 'p26', meal_name: '🥜 כף טחינה / חמאת בוטנים', stars: { protein: 0, carbs: 0, fat: 1, fruit: 0 } },
  { id: 'p27', meal_name: '🧈 כף חמאה', stars: { protein: 0, carbs: 0, fat: 1, fruit: 0 } },
  { id: 'p28', meal_name: '🍫 ריבוע שוקולד מריר', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
  { id: 'p29', meal_name: '🍪 עוגייה', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
  { id: 'p30', meal_name: '🍷 כוס יין', stars: { protein: 0, carbs: 1, fat: 0, fruit: 0 } },
];

// Legacy data: the old 'treat' bucket is red in the star model -> fold it into carbs.
export const foldTreat = (o) => {
  if (Array.isArray(o)) return o.map(foldTreat);
  if (!o || typeof o !== 'object') return o;
  const r = {};
  for (const k in o) r[k] = k === 'stars' && o[k] && typeof o[k] === 'object' && 'treat' in o[k]
    ? (({ treat, ...rest }) => ({ fruit: 0, ...rest, carbs: (rest.carbs || 0) + (treat || 0) }))(o[k]) : foldTreat(o[k]);
  return r;
};
export const isBuiltIn = (p) => /^p\d+$/.test(p.id);
// Star granularity: half a star (matches the star model's rounding).
export const q = (n) => Math.round(n * 2) / 2;
export const fmt = (n) => String(Math.round(n * 100) / 100);
export const kg = (n) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
export const sgn = (n) => (n > 0 ? '+' : n < 0 ? '-' : '') + kg(Math.abs(n));

export const today = () => new Date().toLocaleDateString('sv');
export const nowHM = () => new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', hour12: false });
export const addDays = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv'); };
export const wkStart = (d) => addDays(d, -new Date(d + 'T12:00').getDay());
export const weekDays = (d) => Array.from({ length: 7 }, (_, i) => addDays(wkStart(d), i));
export const fmtD = (d) => { const [y, m, dd] = d.split('-'); return `${dd}.${m}.${y.slice(2)}`; };
export const dayNum = (d) => +d.slice(8);
export const dayLetter = (d) => DAY_LETTER[new Date(d + 'T12:00').getDay()];

export const mealByHour = (h) => (h >= 5 && h < 11 ? 'breakfast' : h >= 11 && h < 16 ? 'lunch' : h >= 16 && h < 21 ? 'dinner' : 'snack');
export const mealOf = (m) => m.meal || mealByHour(+(m.time || '12:00').slice(0, 2));
