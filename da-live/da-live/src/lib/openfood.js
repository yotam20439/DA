// Barcode lookup via Open Food Facts (free, no key). Values are per 100 g.
import { starFood, bucketsOf } from '../../shared/starModel.js';
import { q } from './constants';

export async function fetchProduct(code) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_he,brands,nutriments,serving_quantity`);
  if (!r.ok) throw new Error('שגיאת רשת');
  const j = await r.json();
  if (j.status !== 1 || !j.product) return null;
  const n = j.product.nutriments || {};
  const name = [j.product.product_name_he || j.product.product_name, j.product.brands].filter(Boolean).join(' · ');
  return {
    name: name || `מוצר ${code}`,
    serving: +j.product.serving_quantity || 0,
    per100: { kcal: +n['energy-kcal_100g'] || 0, protein: +n.proteins_100g || 0, carbs: +n.carbohydrates_100g || 0, fiber: +n.fiber_100g || 0, sugar: +n.sugars_100g || 0, fat: +n.fat_100g || 0 },
  };
}
// Stars for `grams` of a product via the star model (asSweet forces the red snack/sweet category).
export function starsFor(p, grams, asSweet) {
  const f = grams / 100;
  const r = starFood({ calories: p.kcal * f, protein_g: p.protein * f, carbs_g: p.carbs * f, sugar_g: (p.sugar || 0) * f, fat_g: p.fat * f, fiber_g: p.fiber * f, grams, category: asSweet ? 'snack' : 'auto' });
  const b = bucketsOf(r);
  return { protein: b.protein, carbs: b.carbs, fat: b.fat, fruit: b.fruit };
}
