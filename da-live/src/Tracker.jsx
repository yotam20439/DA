import { useState, useRef, useEffect } from 'react';
import { Home as HomeIcon, Sparkles, Settings as SettingsIcon, Flame, Scale, Sun, Moon, TrendingUp, CalendarDays } from 'lucide-react';
import { AppContext } from './app-context';
import { usePersist } from './hooks/usePersist';
import { PRESETS, MEALS, MEAL_DEF, fmt, today, nowHM, mealByHour, mealOf, wkStart, isBuiltIn, foldTreat } from './lib/constants';
import { defaultTargets, weekNo } from './lib/targets';
import { totals } from './lib/stats';
import { useReminders } from './lib/reminders';
import { sbtn } from './components/ui';
import EntrySheet from './components/EntrySheet';
import Home from './screens/Home';
import Progress from './screens/Progress';
import Plan from './screens/Plan';
import ChatScreen from './screens/ChatScreen';
import Settings from './screens/Settings';

const TABS = [['log', 'יומן', HomeIcon], ['progress', 'התקדמות', TrendingUp], ['plan', 'תפריט', CalendarDays], ['chat', 'צ׳אט AI', Sparkles], ['settings', 'אזור אישי', SettingsIcon]];
const WELCOME = { role: 'assistant', welcome: true, text: 'היי! ספר לי מה אכלת או צלם את המנה, ואעזור לך לככב ⭐\nאפשר גם לשאול "מה כדאי לי לאכול עכשיו?" או מה נשאר לך להיום.' };

export default function Tracker({ user, onLogout, dark, setDark }) {
  const [tab, setTab] = useState('log'), [date, setDate] = useState(today());
  const [logs, setLogs] = usePersist('logs', {}), [veg, setVeg] = usePersist('veg', {}), [weights, setWeights] = usePersist('weights', {});
  const [water, setWater] = usePersist('water', {}), [act, setAct] = usePersist('act', {});
  const [presets, setPresets] = usePersist('presets', PRESETS), [recipes, setRecipes] = usePersist('recipes', []);
  const [plan, setPlan] = usePersist('plan', {}), [shop, setShop] = usePersist('shop', {});
  const [seedV, setSeedV] = usePersist('seedV', 0);
  const [cfg, setCfg] = usePersist('cfg', { weight: 70, goal: 'cut' });
  const [toast, setToast] = useState(null), tt = useRef(0);
  const [entry, setEntry] = useState(null), [msgs, setMsgs] = useState([WELCOME]), [seed, setSeed] = useState(null);
  const [progressSub, setProgressSub] = useState('week'), [planSub, setPlanSub] = useState('plan');

  useEffect(() => { // one-time: add the built-in favorites to existing accounts
    if (seedV >= 4) return;
    // v3: star model update. Built-in favorites take the new values (user-edited ones have 'u' ids and stay);
    // the old 'treat' bucket is folded into red (carbs); targets come from the daily budget.
    const fresh = new Map(PRESETS.map((p) => [p.id, p])), have = new Set(presets.map((p) => p.meal_name));
    const merged = foldTreat(presets).map((p) => fresh.get(p.id) || p);
    setPresets([...merged, ...PRESETS.filter((p) => !have.has(p.meal_name) && !merged.some((x) => x.id === p.id))]);
    setLogs(foldTreat(logs)); setRecipes(foldTreat(recipes)); setPlan(foldTreat(plan));
    if (!cfg.startDate) setCfg({ ...cfg, startDate: Object.keys(logs).filter((d) => (logs[d] || []).length).sort()[0] || today() });
    setSeedV(4);
  }, []);
  useReminders(cfg, logs);

  const notify = (msg, undo) => {
    setToast({ msg, undo, k: Date.now() }); clearTimeout(tt.current);
    tt.current = setTimeout(() => setToast(null), undo ? 5000 : 2500);
    try { navigator.vibrate?.(12); } catch {}
  };

  const week = weekNo(cfg.startDate, today());
  const T = cfg.custom && cfg.targets?.total ? cfg.targets : defaultTargets(week), meals = logs[date] || [];
  const wk = Object.entries(logs).filter(([d]) => d >= wkStart(date) && d <= date).flatMap(([, m]) => m);
  const used = totals(meals);
  // Favorites the AI should treat as ground truth (user-corrected first).
  const known = [...presets.filter((p) => !isBuiltIn(p)), ...presets.filter(isBuiltIn)].slice(0, 40).map((p) => ({ n: p.meal_name, ...p.stars }));
  const rem = (k) => fmt(Math.max(0, T[k] - used[k]));
  const ctx = `היום (${date}) מתוך ${T.total} כוכבים: אכלתי ${fmt(Object.values(used).reduce((a, b) => a + b, 0))}. נשארו: חלבון ${rem('protein')}, שומן ${rem('fat')}, כוכבים אדומים (פחמימה/מתוק, מקסימום) ${rem('carbs')}; פרי/עמילני נספר בתוך הסך הכללי. ארוחות שנרשמו היום: ${meals.map((m) => m.meal_name).join(', ') || 'אין'}. מועדפים של המשתמש: ${known.slice(0, 20).map((k) => `${k.n} (ח${k.protein} פ${k.carbs} ש${k.fat} פרי${k.fruit || 0})`).join('; ')}`;
  const draft = (m) => ({ ...m, date, time: nowHM(), meal: mealByHour(new Date().getHours()) });

  const upsertFav = (name, stars, overwrite) => setPresets((ps) => {
    const i = ps.findIndex((p) => p.meal_name === name);
    if (i < 0) return [...ps, { id: 'u' + Date.now() + Math.random().toString(36).slice(2, 5), meal_name: name, stars }];
    if (!overwrite) return ps;
    return ps.map((p, j) => (j === i ? { ...p, stars, id: isBuiltIn(p) ? 'u' + p.id : p.id } : p)); // learning from corrections
  });

  const addMeal = (m, opts = {}) => {
    const d = m.date || date;
    const time = m.time || (d === today() ? nowHM() : MEAL_DEF[m.meal || 'lunch']);
    const e = { id: m.id || String(Date.now() + Math.random()), meal_name: m.meal_name, stars: m.stars, explanation: m.explanation, time, meal: m.meal || mealByHour(+time.slice(0, 2)) };
    setLogs((l) => {
      const n = { ...l };
      if (m.id) n[date] = (n[date] || []).filter((x) => x.id !== m.id);
      n[d] = [...(n[d] || []).filter((x) => x.id !== e.id), e].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
      return n;
    });
    upsertFav(e.meal_name, e.stars, !!m.id);
    if (!opts.stay) setDate(d);
    setEntry(null);
    notify(`${m.id ? '✓ עודכן (וזכרתי את הכוכבים למועדפים)' : '✓ נוסף'}: ${e.meal_name} · ${MEALS[e.meal]}`, m.id ? null : () => setLogs((l) => ({ ...l, [d]: (l[d] || []).filter((x) => x.id !== e.id) })));
  };
  const delMeal = (id) => {
    const m = meals.find((x) => x.id === id), d0 = date;
    setLogs((l) => ({ ...l, [d0]: l[d0].filter((x) => x.id !== id) }));
    if (m) notify(`נמחק: ${m.meal_name}`, () => setLogs((l) => ({ ...l, [d0]: [...(l[d0] || []), m].sort((a, b) => (a.time || '').localeCompare(b.time || '')) })));
  };
  const openEntry = (meal) => { const k = meal || mealByHour(new Date().getHours()); setEntry({ meal: k, date, time: date === today() ? nowHM() : MEAL_DEF[k] }); };
  const askChat = (text) => { setSeed(text); setTab('chat'); };
  const goWeight = () => { setProgressSub('weight'); setTab('progress'); };

  const ctxValue = {
    user, onLogout, dark, setDark, todayStr: today(), tab, setTab, date, setDate, logs, setLogs, veg, setVeg, weights, setWeights, water, setWater, act, setAct,
    presets, setPresets, recipes, setRecipes, plan, setPlan, shop, setShop, cfg, setCfg, T, used, meals, known, ctx, draft, notify, addMeal, delMeal, openEntry,
    msgs, setMsgs, seed, setSeed, askChat, progressSub, setProgressSub, planSub, setPlanSub,
  };
  const lastW = weights[date];

  return (
    <AppContext.Provider value={ctxValue}>
      <div dir="rtl" className="min-h-screen pb-24">
        <header className="sticky top-0 z-20 bg-app/90 backdrop-blur border-b border-line px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between">
          <div className="flex items-center gap-2"><img src="/logo.png" alt="DA Live" className="w-10 h-10 object-contain" />
            <span className="text-xs text-mute">{date === today() ? 'היום' : date.split('-').reverse().slice(0, 2).join('.')}</span></div>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark(!dark)} className={sbtn} aria-label="מצב כהה">{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
            <button onClick={goWeight} className="bg-card border border-line rounded-full px-3 py-1.5 text-xs flex items-center gap-1"><Scale className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />{lastW ? lastW + ' ק"ג' : 'שקילה'}</button>
            <div className="bg-card border border-red-500/30 rounded-full px-3 py-1.5 text-xs text-red-700 dark:text-red-200 flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-red-500" />{fmt(Math.max(0, T.carbs - used.carbs))} אדומים</div>
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
          {tab === 'log' && <Home />}
          {tab === 'progress' && <Progress />}
          {tab === 'plan' && <Plan />}
          {tab === 'chat' && <ChatScreen />}
          {tab === 'settings' && <Settings />}
        </main>

        {entry && <EntrySheet init={entry} favs={[...presets.filter((p) => !isBuiltIn(p)), ...presets.filter(isBuiltIn)]} known={known} onAdd={addMeal} onClose={() => setEntry(null)} />}
        {toast && (
          <div className="fixed inset-x-0 bottom-[5rem] z-50 flex justify-center px-4 pointer-events-none">
            <div key={toast.k} className="toast pointer-events-auto bg-ink text-app rounded-full pl-2 pr-4 py-2 text-sm shadow-xl flex items-center gap-3 max-w-full">
              <span className="truncate">{toast.msg}</span>
              {toast.undo && <button onClick={() => { toast.undo(); setToast(null); }} className="font-bold underline px-2 py-1 shrink-0">בטל</button>}
            </div>
          </div>
        )}
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-app/95 backdrop-blur border-t border-line flex justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {TABS.map(([k, l, I]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex flex-col items-center gap-0.5 text-[11px] ${tab === k ? 'text-cyan-600 dark:text-cyan-400' : 'text-mute'}`}><I className="w-5 h-5" />{l}</button>
          ))}
        </nav>
      </div>
    </AppContext.Provider>
  );
}
