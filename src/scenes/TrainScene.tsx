import { useState } from 'react'
import { ChevronLeft, MoreVertical, TrainFront, CheckCircle2 } from 'lucide-react'
import { StatusBar } from '../components/Phone'
import type { SceneProps } from './types'

const CLASSES = [
  { id: '2S', name: 'Second sitting', price: 105, left: 'Waitlist 12' },
  { id: 'CC', name: 'AC chair car', price: 380, left: '46 seats left' },
  { id: '3A', name: 'AC 3 tier', price: 745, left: '8 seats left' },
]

export function TrainScene({ fixes, onEvent }: SceneProps) {
  const has = (f: string) => fixes.includes(f)
  const [sel, setSel] = useState<string | null>(null)
  const [warn, setWarn] = useState(false)
  const [done, setDone] = useState(false)
  const [menu, setMenu] = useState(false)
  const price = CLASSES.find((c) => c.id === sel)?.price

  const book = () => {
    if (!sel) {
      setWarn(true)
      return
    }
    setDone(true)
    onEvent?.('done')
  }

  const big = has('big')
  const bottom = has('bottom')
  const linkStyle: React.CSSProperties = {
    background: 'none', border: 0, padding: '2px 0', fontSize: 11, color: has('red') ? '#ef4f4c' : '#3d7bff', fontWeight: has('bold') ? 800 : 500,
  }
  const bookCtl = big ? (
    <button type="button" data-el="book" className="app-btn" onClick={book}>
      Book {price ? `· ₹${price}` : 'now'}
    </button>
  ) : (
    <button type="button" data-el="book" style={linkStyle} onClick={book}>
      Book ›
    </button>
  )

  return (
    <div className="app">
      <StatusBar />
      <div className="app-head" data-el="header" style={{ gap: 8 }}>
        <ChevronLeft size={22} aria-hidden />
        <div style={{ flex: 1 }}>
          <div className="app-title" style={{ fontSize: 17 }}>Pune → Mumbai</div>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Sat, 5 Dec · 1 adult</div>
        </div>
        {!bottom && !big && bookCtl}
        {has('menu') && (
          <button type="button" aria-label="Menu" onClick={() => setMenu((m) => !m)} style={{ background: 'none', border: 0, padding: 2 }}>
            <MoreVertical size={18} />
          </button>
        )}
      </div>
      {menu && (
        <div style={{ position: 'absolute', right: 16, top: 84, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', borderRadius: 12, zIndex: 5, padding: 6 }}>
          <button type="button" className="radio-row" onClick={book}>Book ticket</button>
          <button type="button" className="radio-row" onClick={() => setMenu(false)}>Share trip</button>
        </div>
      )}
      <div className="app-body">
        {big && !bottom && bookCtl}
        <div className="app-card" data-el="train" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <TrainFront size={22} color="#3d7bff" aria-hidden />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>Deccan Link · 12127</div>
            <div style={{ fontSize: 12.5, color: '#6b7280' }}>07:15 → 10:25 · 3h 10m</div>
          </div>
        </div>
        <div data-el="classes" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="app-label">Pick a class</div>
          {CLASSES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setSel(c.id); setWarn(false) }}
              aria-pressed={sel === c.id}
              style={{ textAlign: 'left', border: `1.5px solid ${sel === c.id ? '#3d7bff' : '#e5e8ef'}`, background: sel === c.id ? '#eef4ff' : '#fff', borderRadius: 12, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <b style={{ width: 28 }}>{c.id}</b>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontSize: 13 }}>{c.name}</span>
                <span style={{ fontSize: 11.5, color: c.left.startsWith('Wait') ? '#a86d00' : '#1faf68' }}>{c.left}</span>
              </span>
              <b>₹{c.price}</b>
            </button>
          ))}
        </div>
        <div className="app-card" data-el="fare" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Total fare</span>
          <b>{price ? `₹${price}` : '—'}</b>
        </div>
        {warn && <div style={{ fontSize: 12.5, color: '#ef4f4c', fontWeight: 600 }}>Pick a class first.</div>}
        <div data-el="empty" style={{ flex: 1, minHeight: 90, display: 'flex', alignItems: 'flex-end', justifyContent: big ? 'stretch' : 'flex-end' }}>
          {bottom && <div style={{ width: big ? '100%' : 'auto' }}>{bookCtl}</div>}
        </div>
      </div>
      {done && (
        <div className="app-toast" role="status">
          <CheckCircle2 size={18} color="#1faf68" /> Seat booked! {sel} · ₹{price}
        </div>
      )}
    </div>
  )
}
