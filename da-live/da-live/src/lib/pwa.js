import { useEffect, useState } from 'react';
let deferred = null;
if (typeof window !== 'undefined') window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });

export const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
export function usePWAInstall() {
  const [can, setCan] = useState(!!deferred);
  useEffect(() => { const h = () => setCan(true); window.addEventListener('beforeinstallprompt', h); return () => window.removeEventListener('beforeinstallprompt', h); }, []);
  const install = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; setCan(false); };
  return { can, install };
}
