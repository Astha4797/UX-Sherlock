import { useState } from 'react'
import { ChevronLeft, ChevronDown, Smartphone, CreditCard, Landmark, Wallet, Clock, CalendarRange, Gift, UtensilsCrossed, Banknote, CheckCircle2, Timer } from 'lucide-react'
import { StatusBar } from '../components/Phone'
import type { SceneProps } from './types'

const OPTIONS = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'credit', label: 'Credit card', icon: CreditCard },
  { id: 'debit', label: 'Debit card', icon: CreditCard },
  { id: 'netbanking', label: 'Net banking', icon: Landmark },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'paylater', label: 'Pay later', icon: Clock },
  { id: 'emi', label: 'EMI', icon: CalendarRange },
  { id: 'gift', label: 'Gift card', icon: Gift },
  { id: 'meal', label: 'Meal card', icon: UtensilsCrossed },
  { id: 'cod', label: 'Cash on delivery', icon: Banknote },
]
const TOP = ['upi', 'debit', 'cod']

export function CheckoutScene({ fixes, onEvent }: SceneProps) {
  const has = (f: string) => fixes.includes(f)
  const [sel, setSel] = useState<string | null>(has('default-upi') ? 'upi' : null)
  const [more, setMore] = useState(false)
  const [done, setDone] = useState(false)

  const shown = has('top3') && !more ? OPTIONS.filter((o) => TOP.includes(o.id)) : OPTIONS

  return (
    <div className="app">
      <StatusBar />
      <div className="app-head" data-el="header">
        <ChevronLeft size={22} aria-hidden />
        <span className="app-title" style={{ flex: 1, marginLeft: 6 }}>Checkout</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#ef4f4c' }}>Tiffinly</span>
      </div>
      <div className="app-body">
        {has('timer') && (
          <div style={{ background: '#ef4f4c', color: '#fff', borderRadius: 12, padding: '8px 12px', fontSize: 12.5, fontWeight: 700, display: 'flex', gap: 6, alignItems: 'center' }}>
            <Timer size={15} /> Hurry! Offer ends in 02:59
          </div>
        )}
        <div className="app-card" data-el="order" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Paneer tikka bowl</span>
          <b>₹349</b>
        </div>
        <div data-el="coupon" style={{ border: '1.5px dashed #f5b42a', borderRadius: 12, padding: '8px 12px', fontSize: 12.5, color: '#8a5a00', background: '#fffaf0' }}>
          Code <b>TASTY50</b> applied · ₹50 off on your next order
        </div>
        <div data-el="payments">
          <div className="app-label" style={{ margin: '4px 0 2px' }}>Choose payment</div>
          {shown.map((o) => {
            const Icon = o.icon
            return (
              <button key={o.id} type="button" className={`radio-row ${sel === o.id ? 'on' : ''}`} onClick={() => setSel(o.id)} aria-pressed={sel === o.id}>
                <span className="radio" />
                {has('icons') && <Icon size={16} color="#6b7280" aria-hidden />}
                <span style={{ flex: 1 }}>{o.label}</span>
                {has('default-upi') && o.id === 'upi' && <span style={{ fontSize: 10.5, fontWeight: 700, color: '#1faf68', background: '#e3f6ec', padding: '2px 6px', borderRadius: 6 }}>Most used</span>}
              </button>
            )
          })}
          {has('top3') && !more && (
            <button type="button" className="radio-row" onClick={() => setMore(true)} style={{ color: '#3d7bff', fontWeight: 600 }}>
              <ChevronDown size={17} /> More ways to pay (7)
            </button>
          )}
        </div>
        <div style={{ marginTop: 'auto', borderRadius: 14 }} data-el="pay">
          <button
            type="button"
            className="app-btn"
            disabled={!sel}
            style={has('bigger-pay') ? { padding: 20, fontSize: 17 } : undefined}
            onClick={() => {
              setDone(true)
              onEvent?.('done')
            }}
          >
            Pay ₹349
          </button>
        </div>
      </div>
      {done && (
        <div className="app-toast" role="status">
          <CheckCircle2 size={18} color="#1faf68" /> Order placed! Your bowl is on its way.
        </div>
      )}
    </div>
  )
}
