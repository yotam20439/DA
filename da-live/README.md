# DA Live – Personal Edition

## מבנה הקוד
    api/            parse.js (AI, מפתח Gemini בצד שרת) · keepalive.js (Cron יומי נגד השהיית Supabase)
    public/         manifest + service worker (PWA), לוגו ואייקונים
    src/App.jsx     כניסה, סשן, איפוס סיסמה, ניתוק אחרי 5 שעות חוסר פעילות
    src/Tracker.jsx המעטפת: מצב, ניווט, הוספה/מחיקה של מנות, למידה מתיקונים
    src/screens/    Home · Progress (+Weight) · Plan (+Recipes, קניות) · ChatScreen · Settings
    src/components/ EntrySheet · BarcodeSheet · Confirm · DayStrip · ui
    src/lib/        constants · targets · stats · reminders · openfood · export · pwa · aiParser · storage · supabase

## הגדרה חד-פעמית ב-Supabase
1. SQL Editor – הטבלה (אם עוד לא הרצת):

        create table kv (
          user_id uuid not null default auth.uid() references auth.users on delete cascade,
          key text not null, value jsonb not null, updated_at timestamptz default now(),
          primary key (user_id, key));
        alter table kv enable row level security;
        create policy "own rows" on kv for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

2. Authentication ← Sign In / Providers ← Email: כבה Confirm email.
3. **איפוס סיסמה:** Authentication ← URL Configuration: הגדר Site URL לכתובת האתר ב-Vercel,
   והוסף אותה גם ל-Redirect URLs.

## Vercel – משתני סביבה
    VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, GEMINI_API_KEY   (אופציונלי: GEMINI_MODEL)
פריסה: `npx vercel --prod --yes`. ה-Cron (`vercel.json`) פונה פעם ביום ל-Supabase כדי שלא יושהה.

## פיתוח מקומי
`npm install && npm run dev` (בלי /api). להרצה עם ה-AI: `npx vercel dev`.

## הערות
- יעדי הכוכבים הם הערכה לפי נוסחאות כלליות, לא נוסחאות DA ולא ייעוץ תזונתי.
- תזכורות: מקומיות (כשהאפליקציה פתוחה/ברקע). התראות כשהאפליקציה סגורה דורשות שרת Push.
- ברקוד: Open Food Facts (חינמי). סריקה במצלמה טוענת ספריית פענוח רק בעת הצורך.


## מודל הכוכבים (v3)
האומדן נמצא ב-`shared/starModel.js` (פורט של `star_food` / `daily_budget`), ומשמש גם את `api/parse.js` וגם את סריקת הברקוד.
- צהוב: חלבון, שומן, פרי / ירק עמילני. אדום: פחמימה, מתוקים, חטיפים. ירקות, חלבון ביצה ותבלינים = 0.
- ה-AI מחזיר מרכיבים וערכים תזונתיים בלבד, והכוכבים מחושבים בקוד. מועדף תואם (`known_name`) גובר על החישוב.
- תקציב יומי: 12 כוכבים, חלבון 7, שומן 3-4, אדום עד 2 (שבוע 1) ועד 3 (אחר כך). אפשר לשנות ידנית בהגדרות.
- נתונים ישנים: מדור 'פינוק' מומר לאדום בטעינה הראשונה.
