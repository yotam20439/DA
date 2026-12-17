// Vercel serverless function: the Gemini key lives only in the GEMINI_API_KEY env var (never sent to browsers).
import { GoogleGenAI, Type } from '@google/genai';

import { starFood, bucketsOf, addBuckets, CATEGORIES } from '../shared/starModel.js';

const N = { type: Type.NUMBER };
const item = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    category: { type: Type.STRING, enum: CATEGORIES },
    grams: N, calories: N, protein_g: N, carbs_g: N, sugar_g: N, fat_g: N, fiber_g: N,
    known_name: { type: Type.STRING },
    portion: N,
  },
  required: ['name', 'category', 'grams', 'calories', 'protein_g', 'carbs_g', 'sugar_g', 'fat_g', 'fiber_g'],
};
const schema = {
  type: Type.OBJECT,
  properties: {
    meal_name: { type: Type.STRING },
    items: { type: Type.ARRAY, items: item },
    explanation: { type: Type.STRING },
    confidence: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
  },
  required: ['meal_name', 'items', 'explanation', 'confidence'],
};

const SYS = `אתה מנתח ארוחות עבור "שיטת הכוכבים". אתה לא מחשב כוכבים בעצמך: אתה מפרק את הארוחה למרכיבים ומחזיר לכל מרכיב קטגוריה וערכים תזונתיים לכמות שנאכלה בפועל. הקוד בשרת מחשב את הכוכבים.
קטגוריות (category):
- protein: בשר, עוף, דגים, ביצים (שלמות), מוצרי חלב, טופו, שייק/אבקת חלבון.
- fat: שמן, טחינה, אגוזים, אבוקדו, זיתים, חמאה.
- fruit: פירות טריים או מיובשים.
- starchy_vegetable: תפוח אדמה, בטטה, תירס, דלעת.
- carb: לחם, דגנים, אורז, פסטה, קינואה, פתיתים.
- sweet: ממתקים, עוגות, גלידה, משקאות ממותקים, אלכוהול.
- snack: חטיפים מלוחים ומעובדים.
- legume: קטניות (עדשים, חומוס, שעועית). הקוד יחליט אם הן החלבון או הפחמימה לפי שאר הארוחה.
- vegetable: ירקות לא עמילניים. egg_white: חלבון ביצה. spice: תבלינים. כולם בלי כוכבים.
- auto/mixed: רק למנה מורכבת שאי אפשר לפרק (למשל משולש פיצה). עדיף לפרק למרכיבים.
לכל מרכיב מלא grams (משקל האכילה), calories, protein_g, carbs_g, sugar_g, fat_g, fiber_g בהתאם לכמות בפועל ולא ל-100 גרם. אל תשאיר grams ריק בבשר, דגים, טופו וגבינות, כי הצפיפות החלבונית משפיעה על החישוב.
לשם הערכה ללא חישוב (הצעות בצ'אט): בערך 85 גרם בשר/דג מבושל, ביצה אחת, 100 גרם טופו או כף שמן = כוכב אחד; פרוסת לחם = כוכב אחד; 100 גרם אורז מבושל כ-1.5; פרי בינוני כוכב אחד.
החזר JSON בלבד לפי הסכמה. הסבר קצר בעברית.`;

const chatSchema = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    has_meal: { type: Type.BOOLEAN },
    meal: { type: Type.OBJECT, properties: { meal_name: { type: Type.STRING }, items: { type: Type.ARRAY, items: item } }, required: ['meal_name', 'items'] },
  },
  required: ['reply', 'has_meal', 'meal'],
};
const CHAT_SYS = SYS + `
אתה גם צ'אט ידידותי ותמציתי בעברית שעוזר לככב ארוחות (טקסט ותמונות). אם חסר מידע חשוב (כמות/סוג) שאל שאלה קצרה אחת והחזר has_meal=false עם meal ריק (items=[]). כשיש מספיק מידע החזר has_meal=true עם meal (שם קצר ופירוט מרכיבים ב-items), ובתשובה סכם בקצרה איך חושב בלי להמציא מספרי כוכבים סופיים (הם יחושבו ויוצגו בנפרד). על שאלות כלליות (מה נשאר לי, מה לאכול) ענה לפי ההקשר, עם has_meal=false. כשמבקשים הצעה מה לאכול: הצע 2-3 אפשרויות קצרות, מועדפות מהרשימה של המשתמש או מנות פשוטות, עם הכוכבים המשוערים של כל אחת, כך שיתאימו למה שנשאר לו להיום ולא יחרגו.`;

// Per-item stars: a matching favorite (known_name x portion) wins; otherwise the star model decides.
function starsOfItems(items, known) {
  const byName = new Map((known || []).map((k) => [String(k.n), k]));
  const hasProtein = items.some((i) => i.category === 'protein');
  const total = { protein: 0, carbs: 0, fat: 0, fruit: 0 };
  for (const i of items || []) {
    const k = i.known_name && byName.get(i.known_name);
    if (k) {
      const m = Number(i.portion) > 0 ? Number(i.portion) : 1;
      addBuckets(total, { protein: (k.protein || 0) * m, fat: (k.fat || 0) * m, fruit: (k.fruit || 0) * m, carbs: ((k.carbs || 0) + (k.treat || 0)) * m });
    } else {
      addBuckets(total, bucketsOf(starFood({ ...i, has_other_protein: hasProtein })));
    }
  }
  for (const k of Object.keys(total)) total[k] = q(total[k]);
  return total;
}

const q = (n) => Math.max(0, Math.round((Number(n) || 0) * 2) / 2);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'השרת לא מוגדר: חסר GEMINI_API_KEY' });

  // Only signed-in users (valid Supabase session) may use the shared key.
  const tok = (req.headers.authorization || '').replace('Bearer ', '');
  const who = tok && (await fetch(`${process.env.VITE_SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: `Bearer ${tok}`, apikey: process.env.VITE_SUPABASE_ANON_KEY } }));
  if (!who || !who.ok) return res.status(401).json({ error: 'נדרשת התחברות' });

  const { text = '', img = null, messages = null, context = '', known = [] } = req.body || {};
  const refs = (Array.isArray(known) ? known : []).slice(0, 40).map((k) => `${String(k.n).slice(0, 60)}: ח${k.protein ?? 0} פ${(k.carbs ?? 0) + (k.treat ?? 0)} ש${k.fat ?? 0} פרי${k.fruit ?? 0}`).join('\n');
  const KNOWN = refs ? `\nמועדפים של המשתמש בפורמט: שם: כוכבי חלבון (ח), אדום/פחמימה (פ), שומן (ש), פרי. כשמרכיב זהה או דומה מאוד למועדף (כולל הגודל), החזר ב-known_name את השם המדויק מהרשימה וב-portion את המכפיל (1 לכמות זהה, 2 לכפולה); אחרת השאר known_name ריק ומלא ערכים תזונתיים:\n${refs}` : '';
  const chat = Array.isArray(messages) && messages.length > 0;
  if (!chat && !text.trim() && !img) return res.status(400).json({ error: 'אין קלט' });
  try {
    const ai = new GoogleGenAI({ apiKey: key });
    let contents;
    if (chat) {
      contents = messages.slice(-10).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.text || '(תמונה)').slice(0, 2000) }] }));
      while (contents.length && contents[0].role === 'model') contents.shift();
      if (img && contents.length) contents[contents.length - 1].parts.unshift({ inlineData: { data: img.base64, mimeType: img.mimeType || 'image/jpeg' } });
    } else {
      const parts = [];
      if (img) parts.push({ inlineData: { data: img.base64, mimeType: img.mimeType || 'image/jpeg' } });
      parts.push({ text: text ? `נתח את הארוחה: ${text}` : 'נתח את המנה שבתמונה.' });
      contents = [{ role: 'user', parts }];
    }
    const r = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      contents,
      config: { systemInstruction: (chat ? CHAT_SYS + `\nהקשר להיום: ${String(context).slice(0, 1800)}` : SYS) + KNOWN, responseMimeType: 'application/json', responseSchema: chat ? chatSchema : schema, temperature: 0.2, thinkingConfig: { thinkingLevel: 'low' } },
    });
    const d = JSON.parse(r.text);
    if (chat) {
      const mm = d.has_meal && d.meal?.items?.length ? { meal_name: d.meal.meal_name, stars: starsOfItems(d.meal.items, known) } : null;
      return res.status(200).json({ data: { reply: d.reply, meal: mm } });
    }
    const stars = starsOfItems(d.items || [], known);
    return res.status(200).json({ data: { meal_name: d.meal_name, stars, explanation: d.explanation, confidence: d.confidence, items: (d.items || []).map((i) => i.name) } });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'שגיאה בעיבוד מול ה-AI' });
  }
}
