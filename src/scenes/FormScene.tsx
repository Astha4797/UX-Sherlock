import { useState } from 'react'
import { ChevronLeft, CheckCircle2 } from 'lucide-react'
import { StatusBar } from '../components/Phone'
import type { SceneProps } from './types'

const FIELDS = [
  { id: 'name', label: 'Full name', mode: 'text' as const, max: 40 },
  { id: 'mobile', label: 'Mobile number', mode: 'numeric' as const, max: 10 },
  { id: 'pin', label: 'PIN code', mode: 'numeric' as const, max: 6 },
  { id: 'city', label: 'City', mode: 'text' as const, max: 30 },
]

export function FormScene({ fixes, onEvent }: SceneProps) {
  const has = (f: string) => fixes.includes(f)
  const [vals, setVals] = useState<Record<string, string>>({ name: 'Priya Sharma', city: '' })
  const [err, setErr] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const tight = has('tight')
  const space = has('space')
  const cards = has('cards')
  const ph = has('placeholders')

  const submit = () => {
    const m = (vals.mobile ?? '').replace(/\D/g, '')
    const p = (vals.pin ?? '').replace(/\D/g, '')
    if (m.length !== 10) return setErr('Mobile number must be 10 digits.')
    if (p.length !== 6) return setErr('PIN code must be 6 digits.')
    setErr(null)
    setDone(true)
    onEvent?.('done')
  }

  // The broken layout: label sits halfway between the field above and the field below.
  const labelGapTop = tight ? 4 : 16
  const labelGapBottom = tight ? 6 : 16
  const pairGap = space ? 22 : 0

  return (
    <div className="app">
      <StatusBar />
      <div className="app-head" data-el="header" style={{ gap: 8 }}>
        <ChevronLeft size={22} aria-hidden />
        <div style={{ flex: 1 }}>
          <div className="app-title" style={{ fontSize: 17 }}>Quick loan</div>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>LoanSetu · Step 1 of 2</div>
        </div>
      </div>
      <div className="app-body">
        <div data-el="fields" style={{ display: 'flex', flexDirection: 'column', gap: pairGap }}>
          {FIELDS.map((f) => {
            const inner = (
              <>
                {!ph && (
                  <label htmlFor={`f-${f.id}`} style={{ display: 'block', fontSize: 12.5, fontWeight: has('bold') ? 800 : 500, color: '#4b5262', marginTop: labelGapTop, marginBottom: labelGapBottom }}>
                    {f.label}
                  </label>
                )}
                <input
                  id={`f-${f.id}`}
                  inputMode={f.mode}
                  maxLength={f.max + 2}
                  aria-label={ph ? f.label : undefined}
                  placeholder={ph ? f.label : ''}
                  value={vals[f.id] ?? ''}
                  onChange={(e) => setVals((v) => ({ ...v, [f.id]: e.target.value }))}
                  style={{ width: '100%', border: '1.5px solid #dfe3ea', borderRadius: 10, padding: '10px 12px', fontSize: 14, fontFamily: 'inherit', marginTop: ph ? 12 : 0, background: '#fff' }}
                />
              </>
            )
            return cards ? (
              <div key={f.id} style={{ background: '#f5f6f9', borderRadius: 12, padding: '2px 10px 10px', marginTop: 8 }}>{inner}</div>
            ) : (
              <div key={f.id}>{inner}</div>
            )
          })}
        </div>
        {err && <div role="alert" style={{ fontSize: 12.5, color: '#ef4f4c', fontWeight: 600 }}>{err}</div>}
        <div style={{ marginTop: 'auto' }}>
          <button type="button" data-el="continue" className="app-btn" onClick={submit}>Continue</button>
        </div>
      </div>
      {done && (
        <div className="app-toast" role="status">
          <CheckCircle2 size={18} color="#1faf68" /> Details saved. On to step 2!
        </div>
      )}
    </div>
  )
}
