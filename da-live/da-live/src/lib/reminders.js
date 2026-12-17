import { useEffect } from 'react';
import { MEALS, today, mealOf } from './constants';

export const DEFAULT_TIMES = { breakfast: '10:00', lunch: '14:30', dinner: '20:00' };
export const canNotify = () => typeof Notification !== 'undefined';
export const askPermission = async () => (canNotify() ? Notification.requestPermission() : 'denied');

async function show(title, body) {
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg) return reg.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: title });
  } catch {}
  try { new Notification(title, { body, icon: '/icon-192.png' }); } catch {}
}

// Local reminders: fire while the app is open / alive in the background (no push server).
export function useReminders(cfg, logs) {
  useEffect(() => {
    const r = cfg.remind;
    if (!r?.on || !canNotify() || Notification.permission !== 'granted') return;
    const tick = () => {
      const now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), d = today();
      for (const [k, hm] of Object.entries({ ...DEFAULT_TIMES, ...(r.times || {}) })) {
        const [h, m] = hm.split(':').map(Number), at = h * 60 + m, key = `dalive:notified:${d}:${k}`;
        if (mins < at || mins > at + 90 || localStorage.getItem(key)) continue;
        if ((logs[d] || []).some((x) => mealOf(x) === k)) continue;
        try { localStorage.setItem(key, '1'); } catch {}
        show('DA Live', `עדיין לא הזנת ארוחת ${MEALS[k]} 🌟`);
      }
    };
    tick();
    const iv = setInterval(tick, 60000);
    return () => clearInterval(iv);
  }, [cfg.remind, logs]);
}
