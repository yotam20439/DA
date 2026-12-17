// Star estimator (port of the supplied star_food / daily_budget Python model).
// Yellow = protein / fat / fruit / starchy vegetable. Red = carbs / sweets / snacks. Vegetables, egg whites, spices = 0.
// Reverse-engineered estimate, not an official formula. Values must describe the serving actually eaten.

export const CATEGORIES = ['auto', 'protein', 'fat', 'fruit', 'starchy_vegetable', 'carb', 'sweet', 'snack', 'legume', 'vegetable', 'egg_white', 'spice', 'mixed'];

// One-portion floor: <0.35 -> 0, <1.25 -> 1, otherwise nearest 0.5.
const roundHalf = (v) => (v < 0.35 ? 0 : v < 1.25 ? 1 : Math.floor(v * 2 + 0.5) / 2);

function split(total, redFraction) {
  const f = Math.min(1, Math.max(0, redFraction));
  const red = Math.min(total ? roundHalf(total * f) : 0, total);
  return [total - red, red];
}

export function starFood({ calories = null, protein_g = 0, carbs_g = 0, sugar_g = 0, fat_g = 0, fiber_g = 0, grams = null, category = 'auto', has_other_protein = false } = {}) {
  category = CATEGORIES.includes(category) ? category : 'auto';
  const macroKcal = protein_g * 4 + carbs_g * 4 + fat_g * 9;
  const kcal = Number(calories ?? macroKcal) || 0;
  const out = (total, yellow, red, yellow_type, note) => ({ total, yellow, red, yellow_type, estimated_calories: kcal, note });

  if (['vegetable', 'egg_white', 'spice'].includes(category)) return out(0, 0, 0, null, 'Free food: 0 stars.');

  if (category === 'protein') {
    const density = grams ? (protein_g / grams) * 100 : 0;
    const raw = grams && density >= 18 ? grams / 85 : protein_g ? protein_g / 9 : kcal / 90;
    const t = roundHalf(raw);
    return out(t, t, 0, 'protein', 'Protein portion.');
  }
  if (category === 'fat') {
    const t = roundHalf(fat_g ? fat_g / 12 : kcal / 110);
    return out(t, t, 0, 'fat', 'Fat portion.');
  }
  if (category === 'fruit' || category === 'starchy_vegetable') {
    const t = roundHalf(kcal / 95);
    return out(t, t, 0, category, 'Fruit/starchy-vegetable portion.');
  }
  if (['carb', 'sweet', 'snack'].includes(category)) {
    const t = roundHalf(Math.max(carbs_g ? carbs_g / 18 : 0, kcal / 115));
    return out(t, 0, t, null, 'Carbohydrate portion.');
  }
  if (category === 'legume') {
    if (has_other_protein) {
      const t = roundHalf(carbs_g ? carbs_g / 20 : kcal / 115);
      return out(t, 0, t, null, 'Legumes count as the carbohydrate because another protein is present.');
    }
    const t = roundHalf(protein_g ? protein_g / 9 : kcal / 100);
    return out(t, t, 0, 'protein', 'Legumes count as the protein source.');
  }

  // auto / mixed: total from energy, colour split from the calorie sources.
  const total = roundHalf(kcal / 100);
  const pK = protein_g * 4, cK = carbs_g * 4, fK = fat_g * 9, macroTotal = pK + cK + fK || kcal || 1;
  let red = cK / macroTotal;
  if (sugar_g >= 10 && sugar_g >= carbs_g * 0.45) red = Math.max(red, 0.85);
  if (protein_g >= 15 && pK >= cK) red = Math.min(red, 0.25);
  const [yellow, redStars] = split(total, red);
  const yt = yellow === 0 ? null : fK > pK && fat_g >= 8 ? 'fat' : protein_g >= 5 ? 'protein' : 'fruit_or_starchy_vegetable';
  return out(total, yellow, redStars, yt, 'Mixed/auto estimate based on calories and macro distribution.');
}

// Published baseline: ~12 stars/day; red stars max rises after week 1.
export function dailyBudget(week = 1) {
  return { total: 12, red_max: week <= 1 ? 2 : 3, protein_target: 7, fat_range_min: 3, fat_range_max: 4 };
}

// StarResult -> the app's four buckets (protein/fat/fruit are yellow, carbs is red).
export function bucketsOf(r) {
  const s = { protein: 0, fat: 0, fruit: 0, carbs: 0 };
  s.carbs = r.red || 0;
  if (r.yellow > 0) s[r.yellow_type === 'protein' ? 'protein' : r.yellow_type === 'fat' ? 'fat' : 'fruit'] += r.yellow;
  return s;
}
export const addBuckets = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; };
