import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, CheckCircle2, AlertTriangle, Loader2, ShieldCheck } from 'lucide-react'
import { StatusBar } from '../components/Phone'
import type { SceneProps } from './types'

export function UpiScene({ fixes, onEvent }: SceneProps) {
  const has = (f: string) => fixes.includes(f)
  const [phase, setPhase] = useState<'idle' | 'paying' | 'done'>('idle')
  const [extra, setExtra] = useState(0)
  const [prog, setProg] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const pay = () => {
    if (phase === 'done') return
    if (phase === 'paying') {
      if (has('disable')) return
      setExtra((n) => n + 1)
      onEvent?.('extra-tap')
      return
    }
    setPhase('paying')
    setProg(0)
    timers.current.push(window.setTimeout(() => setProg(1), 900))
    timers.current.push(window.setTimeout(() => setProg(2), 1900))
    timers.current.push(
      window.setTimeout(() => {
        setPhase('done')
        onEvent?.('done')
      }, 3000),
    )
  }

  const showSpinner = has('spinner') && phase === 'paying'
  const doubled = phase === 'done' && extra > 0 && !has('disable')

  if (phase === 'done') {
    return (
      <div className="app" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, gap: 10 }}>
        {doubled ? <AlertTriangle size={52} color="#ef4f4c" /> : <CheckCircle2 size={56} color="#1faf68" />}
        <div className="app-title" style={{ fontSize: 26 }}>{doubled ? `₹${120 * (extra + 1)} debited` : '₹120 paid'}</div>
        <div style={{ color: '#6b7280', fontSize: 13.5 }}>to Ramesh Tea Stall</div>
        {doubled && (
          <div style={{ background: '#fde9e8', color: '#8e1f1d', borderRadius: 12, padding: '10px 12px', fontSize: 13, fontWeight: 600 }}>
            You were charged {extra + 1} times. A refund takes 3–5 days.
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="app">
      <StatusBar />
      <div className="app-head" data-el="header" style={{ gap: 8 }}>
        <ChevronLeft size={22} aria-hidden />
        <span className="app-title" style={{ flex: 1, fontSize: 17 }}>ChaiPay</span>
        <ShieldCheck size={18} color="#1faf68" aria-hidden />
      </div>
      <div className="app-body" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div data-el="payee" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: 10 }}>
          <span style={{ width: 54, height: 54, borderRadius: 18, background: '#fff4d9', color: '#a86d00', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 22 }}>R</span>
          <b>Ramesh Tea Stall</b>
          <span style={{ fontSize: 12, color: '#6b7280' }}>ramesh.tea@okbank</span>
        </div>
        <div data-el="amount" style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 46, letterSpacing: '-0.04em', margin: '10px 0 0' }}>₹120</div>
        <div data-el="note" style={{ fontSize: 13, background: '#f3f5f9', padding: '6px 12px', borderRadius: 99 }}>Chai × 4</div>
        <div data-el="account" className="app-card" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 14 }}>
          <span>From</span>
          <b>SBI ••4821</b>
        </div>
        <div style={{ marginTop: 'auto', width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {has('steps') && phase === 'paying' && (
            <div style={{ display: 'flex', gap: 6, fontSize: 11, fontWeight: 600, justifyContent: 'center' }}>
              {['Bank', 'UPI', 'Done'].map((s, i) => (
                <span key={s} style={{ padding: '4px 8px', borderRadius: 99, background: prog >= i ? '#e3f6ec' : '#f3f5f9', color: prog >= i ? '#1faf68' : '#8a909c' }}>
                  {prog > i ? '✓ ' : ''}{s}
                </span>
              ))}
            </div>
          )}
          <button
            type="button"
            data-el="pay"
            className="app-btn"
            onClick={pay}
            aria-busy={phase === 'paying'}
            style={{
              padding: has('bigger') ? 20 : 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              opacity: has('disable') && phase === 'paying' ? 0.6 : 1,
            }}
          >
            {showSpinner ? (<><Loader2 size={18} className="spin" /> Paying…</>) : 'Pay ₹120'}
          </button>
          {has('warning') && <div style={{ fontSize: 11.5, color: '#6b7280' }}>Please don't tap twice. It can take a few seconds.</div>}
        </div>
      </div>
    </div>
  )
}
