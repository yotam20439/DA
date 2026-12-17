// Daily star budget from the star model: ~12 stars/day, red max 2 (week 1) / 3 (later), protein 7, fat 3-4.
import { dailyBudget } from '../../shared/starModel.js';

export const weekNo = (startDate, todayStr) => {
  if (!startDate) return 1;
  const days = Math.floor((new Date(todayStr + 'T12:00') - new Date(startDate + 'T12:00')) / 86400000);
  return Math.max(1, Math.floor(days / 7) + 1);
};
export const defaultTargets = (week = 1) => {
  const b = dailyBudget(week);
  return { total: b.total, protein: b.protein_target, fat: (b.fat_range_min + b.fat_range_max) / 2, carbs: b.red_max, fruit: 0 };
};
