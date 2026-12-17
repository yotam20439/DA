import { useState, useRef, useEffect } from 'react';
import { ScanLine, Loader2 } from 'lucide-react';
import { fetchProduct, starsFor } from '../lib/openfood';
import { Sheet, Stepper, StarEditor, inputCls, primary } from './ui';

// Scan (camera, lazy-loaded decoder) or type a barcode -> Open Food Facts -> stars for the grams eaten.
export default function BarcodeSheet({ slot, onAdd, onClose }) {
  const [code, setCode] = useState(''), [scan, setScan] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [prod, setProd] = useState(null), [grams, setGrams] = useState(100), [treat, setTreat] = useState(false), [stars, setStars] = useState(null);
  const vref = useRef(null), ctl = useRef(null);
  const stop = () => { try { ctl.current?.stop(); } catch {} ctl.current = null; setScan(false); };
  useEffect(() => () => { try { ctl.current?.stop(); } catch {} }, []);

  const recalc = (p, g, t) => setStars(starsFor(p.per100, g, t));
  const lookup = async (c) => {
    c = String(c).replace(/\D/g, '');
    if (c.length < 6) return setErr('מספר ברקוד קצר מדי');
    setBusy(true); setErr(''); setProd(null);
    try {
      const p = await fetchProduct(c);
      if (!p) setErr('המוצר לא נמצא במאגר. נסה לצלם את המוצר בצ׳אט או להזין ידנית.');
      else { const g = p.serving || 100; setProd(p); setGrams(g); setTreat(false); recalc(p, g, false); }
    } catch { setErr('שגיאת רשת, נסה שוב'); }
    setBusy(false);
  };
  const start = async () => {
    setErr(''); setScan(true);
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/browser');
      ctl.current = await new BrowserMultiFormatReader().decodeFromVideoDevice(undefined, vref.current, (res) => {
        if (res) { const t = res.getText(); stop(); setCode(t); lookup(t); }
      });
    } catch { setScan(false); setErr('לא ניתן לפתוח מצלמה. הקלד את מספר הברקוד.'); }
  };
  const setG = (g) => { setGrams(g); prod && recalc(prod, g, treat); };
  const setT = (t) => { setTreat(t); recalc(prod, grams, t); };

  return (
    <Sheet title="סריקת ברקוד" onClose={() => { stop(); onClose(); }}>
      <video ref={vref} playsInline muted className={`w-full rounded-xl bg-black aspect-video object-cover ${scan ? '' : 'hidden'}`} />
      {scan ? <button onClick={stop} className="w-full py-2 text-sm rounded-xl border border-line">עצור סריקה</button> : (
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" dir="ltr" placeholder="מספר ברקוד" className={inputCls} />
          <button onClick={() => lookup(code)} disabled={busy} className={`px-4 ${primary} text-sm shrink-0`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'חפש'}</button>
          <button onClick={start} aria-label="סרוק במצלמה" className="w-12 shrink-0 rounded-xl bg-soft flex items-center justify-center"><ScanLine className="w-5 h-5" /></button>
        </div>
      )}
      {err && <p className="text-xs text-red-500">{err}</p>}
      {prod && stars && (
        <div className="space-y-3">
          <div><div className="font-bold text-sm">{prod.name}</div>
            <div className="text-[11px] text-mute">ל-100 גרם: {prod.per100.kcal} קק״ל · חלבון {prod.per100.protein} · פחמימה {prod.per100.carbs} · שומן {prod.per100.fat}</div></div>
          <div className="flex items-center justify-between"><span className="text-sm">כמות שאכלת (גרם)</span><Stepper value={grams} onChange={setG} step={10} min={10} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={treat} onChange={(e) => setT(e.target.checked)} className="w-4 h-4" />חשב כחטיף / מתוק (כוכב אדום)</label>
          <StarEditor stars={stars} onChange={setStars} />
          <button onClick={() => onAdd({ meal_name: `${prod.name} (${grams} גרם)`, stars, explanation: 'ברקוד · Open Food Facts', ...slot })} className={`w-full py-3 text-sm ${primary}`}>הוסף ליומן</button>
        </div>
      )}
    </Sheet>
  );
}
