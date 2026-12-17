import { useState, useEffect, useRef } from 'react';
import { Camera, Loader2, Send } from 'lucide-react';
import { useApp } from '../app-context';
import { chatTurn, shrink } from '../lib/aiParser';
import { card, sbtn } from '../components/ui';
import Confirm from '../components/Confirm';

const QUICK = ['מה כדאי לי לאכול עכשיו?', 'מה נשאר לי להיום?', 'הצע לי ארוחת ערב'];

export default function ChatScreen() {
  const A = useApp();
  const { msgs, setMsgs } = A;
  const [text, setText] = useState(''), [img, setImg] = useState(null), [busy, setBusy] = useState(false), end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);
  const pick = async (e) => { const f = e.target.files[0]; if (f) { try { setImg(await shrink(f)); } catch {} } e.target.value = ''; };
  const upd = (i, p) => setMsgs((a) => a.map((x, j) => (j === i ? { ...x, ...p } : x)));

  const send = async (override) => {
    const t = (typeof override === 'string' ? override : text).trim();
    if ((!t && !img) || busy) return;
    const next = [...msgs, { role: 'user', text: t, img: img?.preview }], im = img;
    setMsgs(next); setText(''); setImg(null); setBusy(true);
    const r = await chatTurn(next.filter((m) => !m.welcome).map(({ role, text }) => ({ role, text })), im, A.ctx, A.known);
    setBusy(false);
    setMsgs((a) => [...a, r.success ? { role: 'assistant', text: r.data.reply, meal: r.data.meal ? A.draft(r.data.meal) : null } : { role: 'assistant', text: '⚠ ' + r.error }]);
  };
  useEffect(() => { if (A.seed) { const s = A.seed; A.setSeed(null); send(s); } }, [A.seed]);

  return (
    <div className="flex flex-col gap-3">
      {msgs.map((m, i) => (
        <div key={i} className={`max-w-[90%] space-y-2 ${m.role === 'user' ? 'self-end' : 'self-start'}`}>
          <div className={`rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${m.role === 'user' ? 'bg-cyan-500 text-black' : card}`}>
            {m.img && <img src={m.img} className="rounded-xl mb-2 max-h-40" />}{m.text}
          </div>
          {m.meal && (m.saved
            ? <div className="text-xs text-emerald-600">✓ נוסף ליומן · <button className="underline" onClick={() => A.setTab('log')}>לצפייה</button></div>
            : <Confirm m={m.meal} set={(nm) => upd(i, { meal: nm })} onCancel={() => upd(i, { meal: null })} onSave={(mm) => { A.addMeal(mm); upd(i, { saved: true }); }} />)}
        </div>
      ))}
      {busy && <div className="self-start text-xs text-mute">חושב…</div>}
      <div ref={end} />
      <div className="sticky bottom-[4.75rem] bg-app pt-2 pb-1 space-y-2">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK.map((s) => <button key={s} onClick={() => send(s)} disabled={busy} className="shrink-0 px-3 py-1.5 rounded-full border border-line bg-card text-xs">{s}</button>)}
        </div>
        {img && <img src={img.preview} className="h-16 rounded-lg" />}
        <div className="flex gap-2 items-end">
          <label className={`${sbtn} !w-11 !h-11 cursor-pointer shrink-0`} aria-label="צלם"><Camera className="w-5 h-5" /><input type="file" accept="image/*" capture="environment" hidden onChange={pick} /></label>
          <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} placeholder="מה אכלת? או שאל אותי…" className="flex-1 bg-card border border-line rounded-2xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500 resize-none" />
          <button onClick={() => send()} disabled={busy} aria-label="שלח" className="w-11 h-11 rounded-full bg-cyan-500 text-black flex items-center justify-center shrink-0">{busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 -scale-x-100" />}</button>
        </div>
      </div>
    </div>
  );
}
